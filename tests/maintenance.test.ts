import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { cacheUntil, runPerformanceJob, toPublicPerf, PERF_KEEP_MAX_MS, PERF_STALE_MS } from "../src/lib/website-performance";
import { runMaintenance, isHttps } from "../src/lib/maintenance";
import { POST } from "../src/app/api/cron/maintenance/route";
import { PSI_OK, CRUX_OK } from "./fixtures/perf-test-data";

// ── In-memory websiteDiagnosis with the filters maintenance uses ──
type Row = Record<string, unknown>;
function matches(row: Row, where: Row): boolean {
  return Object.entries(where).every(([k, cond]) => {
    if (k === "OR") return (cond as Row[]).some((w) => matches(row, w));
    const v = row[k] as never;
    if (cond && typeof cond === "object" && !(cond instanceof Date)) {
      const c = cond as Row;
      if ("in" in c && !(c.in as unknown[]).includes(v)) return false;
      if ("not" in c && v === c.not) return false;
      if ("lt" in c && !(v != null && (v as number) < (c.lt as number))) return false;
      if ("gte" in c && !(v != null && (v as number) >= (c.gte as number))) return false;
      return true;
    }
    return v === cond;
  });
}
// Like Prisma's @updatedAt: every write refreshes updatedAt (the alert claim's staleness depends on it).
const apply = (row: Row, data: Row) => { row.updatedAt = new Date(); for (const [k, v] of Object.entries(data)) row[k] = v && typeof v === "object" && "increment" in (v as Row) ? (row[k] as number) + ((v as Row).increment as number) : v; };
function fakeDb(rows: Row[]) {
  const wd = {
    updateMany: async ({ where, data }: { where: Row; data: Row }) => { const hit = rows.filter((r) => matches(r, where)); hit.forEach((r) => apply(r, data)); return { count: hit.length }; },
    update: async ({ where, data }: { where: Row; data: Row }) => { const r = rows.find((x) => x.id === where.id)!; apply(r, data); return r; },
    findUnique: async ({ where }: { where: Row }) => rows.find((x) => x.id === where.id) ?? null,
    findMany: async ({ where, take }: { where: Row; take?: number }) => rows.filter((r) => matches(r, where)).slice(0, take ?? 99),
    count: async ({ where }: { where: Row }) => rows.filter((r) => matches(r, where)).length,
  };
  return { websiteDiagnosis: wd } as never;
}
const H = 3600_000;
const now = Date.now();
const row = (o: Row = {}): Row => ({
  id: "wd1", leadId: "lead1", siteUrl: "https://test-site.example/", locale: "fr", status: "ANALYSED", attempts: 1, claimedAt: null,
  createdAt: new Date(now - H), updatedAt: new Date(now - H), submittedAt: new Date(now - H),
  notifyStatus: "SENT", notifyAttempts: 1, perfStatus: "NONE", perfAttempts: 0, perfClaimedAt: null, perfData: null, perfError: null, ...o,
});
const json = (body: unknown, status = 200, cc: string | null = "private, max-age=3600") => new Response(JSON.stringify(body), { status, headers: cc ? { "Content-Type": "application/json", "Cache-Control": cc } : { "Content-Type": "application/json" } });

// Every network call goes through this stub: Telegram, PSI and CrUX. Nothing leaves the machine.
const realFetch = globalThis.fetch;
const ENV = ["DIAGNOSIS_PERF", "PAGESPEED_API_KEY", "PERF_DAILY_CAP", "TELEGRAM_BOT_TOKEN", "TELEGRAM_CHAT_ID", "CRON_SECRET", "DATABASE_URL"];
const saved = Object.fromEntries(ENV.map((k) => [k, process.env[k]]));
function stubFetch(opts: { psiDelayMs?: number; cc?: string | null } = {}) {
  const calls = { telegram: 0, psi: 0, crux: 0 };
  globalThis.fetch = (async (url: string) => {
    const u = String(url);
    if (u.includes("api.telegram.org")) { calls.telegram++; return json({ ok: true }); }
    if (u.includes("pagespeedonline")) { calls.psi++; if (opts.psiDelayMs) await new Promise((r) => setTimeout(r, opts.psiDelayMs)); return json(PSI_OK, 200, opts.cc === undefined ? "private, max-age=3600" : opts.cc); }
    if (u.includes("chromeuxreport")) { calls.crux++; return json(CRUX_OK, 200, opts.cc === undefined ? "private, max-age=3600" : opts.cc); }
    throw new Error(`unexpected network call: ${u.slice(0, 40)}`);
  }) as typeof fetch;
  return calls;
}
afterEach(() => {
  globalThis.fetch = realFetch;
  for (const [k, v] of Object.entries(saved)) { if (v === undefined) delete process.env[k]; else process.env[k] = v; }
});
const noRetention = async () => ({ ran: false, day: "x", reason: "done_today" }) as const;
const PERF_ON = () => Object.assign(process.env, { DIAGNOSIS_PERF: "on", PAGESPEED_API_KEY: "test-key" });

// ── Google cache window (APIs Terms §5(e)) ──
test("cache window: shortest max-age wins, capped at 30 days; no-store / no-cache / max-age=0 → must not store", () => {
  const t = Date.UTC(2026, 11, 24);
  assert.equal(cacheUntil(["private, max-age=3600", "public, max-age=600"], t)!.getTime(), t + 600_000);
  assert.equal(cacheUntil([null], t)!.getTime(), t + PERF_KEEP_MAX_MS, "no header: the 30-day cap");
  assert.equal(cacheUntil(["max-age=99999999"], t)!.getTime(), t + PERF_KEEP_MAX_MS);
  for (const h of ["no-store", "private, no-cache", "max-age=0", "Private, Max-Age=0"]) assert.equal(cacheUntil([h], t), null, h);
});

test("perf job: non-cacheable response is not stored (UNAVAILABLE); cacheable one records cacheUntil; expired data is hidden", async () => {
  PERF_ON();
  stubFetch({ cc: "no-store" });
  const a = [row({ perfStatus: "PENDING" })];
  await runPerformanceJob("wd1", fakeDb(a));
  assert.equal(a[0].perfStatus, "UNAVAILABLE"); assert.equal(a[0].perfError, "NOT_CACHEABLE"); assert.equal(a[0].perfData, null);
  stubFetch();
  const b = [row({ perfStatus: "PENDING" })];
  await runPerformanceJob("wd1", fakeDb(b));
  const d = b[0].perfData as { cacheUntil: string };
  assert.equal(b[0].perfStatus, "DONE"); assert.ok(Math.abs(Date.parse(d.cacheUntil) - (Date.now() + H)) < 5000);
  assert.equal(toPublicPerf({ perfStatus: "DONE", perfData: { ...d, cacheUntil: new Date(Date.now() - 1000).toISOString() } })!.status, "unavailable");
});

// ── Endpoint: HTTPS, secret ──
const req = (o: { proto?: string; auth?: string } = {}) =>
  new Request("http://internal/api/cron/maintenance", { method: "POST", headers: { ...(o.proto ? { "x-forwarded-proto": o.proto } : {}), ...(o.auth ? { authorization: o.auth } : {}) } });
test("endpoint: HTTP refused before auth; missing secret, wrong or absent token → 401; valid → passes auth", async () => {
  const secret = "s".repeat(40);
  assert.equal(isHttps(req({ proto: "https" })), true); assert.equal(isHttps(req()), false); assert.equal(isHttps(req({ proto: "http" })), false);
  process.env.CRON_SECRET = secret;
  assert.equal((await POST(req({ proto: "http", auth: `Bearer ${secret}` }))).status, 403, "never over HTTP, even with the right secret");
  delete process.env.CRON_SECRET;
  assert.equal((await POST(req({ proto: "https", auth: "Bearer " }))).status, 401, "secret not configured: closed");
  process.env.CRON_SECRET = secret;
  assert.equal((await POST(req({ proto: "https" }))).status, 401);
  assert.equal((await POST(req({ proto: "https", auth: `Bearer ${secret}x` }))).status, 401);
  const body = await (await POST(req({ proto: "https", auth: "Bearer wrong" }))).text();
  assert.ok(!body.includes(secret));
  delete process.env.DATABASE_URL;
  assert.equal((await POST(req({ proto: "https", auth: `Bearer ${secret}` }))).status, 503, "authorized; no database here");
});

// ── Recovery through maintenance ──
test("concurrent maintenance: one Telegram alert, one PSI run, retention attempted by both (its own lock decides)", async () => {
  PERF_ON(); Object.assign(process.env, { TELEGRAM_BOT_TOKEN: "t", TELEGRAM_CHAT_ID: "1" });
  const calls = stubFetch({ psiDelayMs: 50 });
  const rows = [
    row({ id: "a", notifyStatus: "PENDING", notifyAttempts: 0, createdAt: new Date(now - 60_000) }),
    row({ id: "b", perfStatus: "PENDING", updatedAt: new Date(now - 60_000) }),
    row({ id: "c", notifyStatus: "SENT", notifyAttempts: 1 }),
  ];
  const db = fakeDb(rows);
  let retentionCalls = 0;
  const ret = async () => { retentionCalls++; return noRetention(); };
  await Promise.all([runMaintenance(db, new Date(), ret), runMaintenance(db, new Date(), ret), runMaintenance(db, new Date(), ret)]);
  assert.equal(calls.telegram, 1, "alert sent once"); assert.equal(calls.psi, 1, "PSI called once");
  assert.equal(rows[0].notifyStatus, "SENT"); assert.equal(rows[1].perfStatus, "DONE"); assert.equal(rows[2].notifyAttempts, 1, "a SENT alert is never re-sent");
  assert.equal(retentionCalls, 3);
  await runMaintenance(db, new Date(), ret);
  assert.deepEqual(calls, { telegram: 1, psi: 1, crux: 1 }, "nothing re-run once done");
});

test("interrupted runs: stale perf claim resumed; exhausted one FAILED; >24 h pending closed; flag off touches nothing", async () => {
  PERF_ON();
  const calls = stubFetch();
  const rows = [
    row({ id: "resume", perfStatus: "RUNNING", perfAttempts: 1, perfClaimedAt: new Date(now - PERF_STALE_MS - 1000) }),
    row({ id: "old", perfStatus: "PENDING", submittedAt: new Date(now - 25 * H), updatedAt: new Date(now - 25 * H) }),
  ];
  await runMaintenance(fakeDb(rows), new Date(), noRetention);
  assert.equal(rows[0].perfStatus, "DONE"); assert.equal(rows[0].perfAttempts, 2);
  assert.equal(rows[1].perfStatus, "FAILED"); assert.equal(rows[1].perfError, "STALE"); assert.equal(calls.psi, 1);
  const spent = [row({ id: "spent", perfStatus: "RUNNING", perfAttempts: 2, perfClaimedAt: new Date(now - PERF_STALE_MS - 1000) })];
  await runMaintenance(fakeDb(spent), new Date(), noRetention);
  assert.equal(spent[0].perfStatus, "FAILED"); assert.equal(calls.psi, 1, "retry limit respected");
  delete process.env.DIAGNOSIS_PERF;
  const off = [row({ id: "off", perfStatus: "PENDING", updatedAt: new Date(now - 60_000) }), row({ id: "off2", perfStatus: "PENDING", submittedAt: new Date(now - 25 * H) })];
  await runMaintenance(fakeDb(off), new Date(), noRetention);
  assert.deepEqual(off.map((r) => r.perfStatus), ["PENDING", "PENDING"]); assert.equal(calls.psi, 1);
});

test("quota: daily cap reached → UNAVAILABLE without calling PSI; one perf run per maintenance call", async () => {
  PERF_ON(); process.env.PERF_DAILY_CAP = "1";
  const calls = stubFetch();
  const rows = [row({ id: "x", perfStatus: "PENDING", updatedAt: new Date(now - 60_000) }), row({ id: "used", perfStatus: "DONE", perfClaimedAt: new Date(now - H) })];
  await runMaintenance(fakeDb(rows), new Date(), noRetention);
  assert.equal(rows[0].perfStatus, "UNAVAILABLE"); assert.equal(rows[0].perfError, "DAILY_CAP"); assert.equal(calls.psi, 0);
  delete process.env.PERF_DAILY_CAP;
  const many = [1, 2, 3].map((i) => row({ id: `p${i}`, perfStatus: "PENDING", updatedAt: new Date(now - 60_000) }));
  await runMaintenance(fakeDb(many), new Date(), noRetention);
  assert.equal(calls.psi, 1, "one PSI run per call keeps the request inside the time limit");
});

test("a retention failure never blocks recovery", async () => {
  Object.assign(process.env, { TELEGRAM_BOT_TOKEN: "t", TELEGRAM_CHAT_ID: "1" });
  const calls = stubFetch();
  const rows = [row({ id: "a", notifyStatus: "FAILED", notifyAttempts: 1, createdAt: new Date(now - 60_000) })];
  const r = await runMaintenance(fakeDb(rows), new Date(), async () => ({ ran: false, day: "x", reason: "error" }) as const);
  assert.equal(r.retention.ran, false); assert.equal(calls.telegram, 1);
});

test("workflow: every 15 min off the peak minutes, HTTPS only, no redirects, secret never on the command line", () => {
  const y = readFileSync(new URL("../.github/workflows/maintenance.yml", import.meta.url), "utf8");
  assert.match(y, /cron: "7,22,37,52 \* \* \* \*"/);
  assert.match(y, /--proto '=https'/); assert.match(y, /--max-redirs 0/); assert.match(y, /-H @-/);
  assert.match(y, /permissions: \{\}/); assert.doesNotMatch(y, /echo "?\$CRON_SECRET/); assert.doesNotMatch(y, /set -x/);
});

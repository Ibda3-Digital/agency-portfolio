import { test } from "node:test";
import assert from "node:assert/strict";
import { fetchLab, fetchField, runPerformanceJob, perfRecovery, toPublicPerf, PERF_MAX_ATTEMPTS, PERF_STALE_MS } from "../src/lib/website-performance";
import { toPublicResult } from "../src/lib/website-diagnosis-job";
import { PSI_OK, CRUX_OK } from "./fixtures/perf-test-data";

type Row = Record<string, unknown>;
function matches(row: Row, where: Row): boolean {
  return Object.entries(where).every(([k, cond]) => {
    if (k === "OR") return (cond as Row[]).some((w) => matches(row, w));
    const v = row[k] as never;
    if (cond && typeof cond === "object" && !(cond instanceof Date)) {
      const c = cond as Row;
      if ("not" in c && v === c.not) return false;
      if ("lt" in c && !(v !== null && v !== undefined && (v as number) < (c.lt as number))) return false;
      if ("gte" in c && !(v !== null && v !== undefined && (v as number) >= (c.gte as number))) return false;
      return true;
    }
    return v === cond;
  });
}
const apply = (row: Row, data: Row) => { for (const [k, v] of Object.entries(data)) row[k] = v && typeof v === "object" && "increment" in (v as Row) ? (row[k] as number) + ((v as Row).increment as number) : v; };
function fakeDb(rows: Row[]) {
  return { websiteDiagnosis: {
    updateMany: async ({ where, data }: { where: Row; data: Row }) => { const hit = rows.filter((r) => matches(r, where)); hit.forEach((r) => apply(r, data)); return { count: hit.length }; },
    update: async ({ where, data }: { where: Row; data: Row }) => { const r = rows.find((x) => x.id === where.id)!; apply(r, data); return r; },
    findUnique: async ({ where }: { where: Row }) => rows.find((x) => x.id === where.id) ?? null,
    count: async ({ where }: { where: Row }) => rows.filter((r) => matches(r, where)).length,
  } } as never;
}
const row = (o: Row = {}): Row => ({ id: "wd1", siteUrl: "https://test-site.example/", perfStatus: "PENDING", perfAttempts: 0, perfClaimedAt: null, perfData: null, perfError: null, ...o });
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
type Call = { url: string; body?: string };
function mockFetch(handler: (c: Call) => Response | Promise<Response>) {
  const calls: Call[] = [];
  const f = (async (url: string, init?: RequestInit) => { const c = { url: String(url), body: init?.body as string | undefined }; calls.push(c); return handler(c); }) as unknown as typeof fetch;
  return { f, calls };
}
const env = (o: Record<string, string | undefined>) => { for (const [k, v] of Object.entries(o)) { if (v === undefined) delete process.env[k]; else process.env[k] = v; } };
const ON = { DIAGNOSIS_PERF: "on", PAGESPEED_API_KEY: "test-key", PERF_DAILY_CAP: undefined };

test("disabled by default: no claim, no fetch, status untouched", async () => {
  env({ DIAGNOSIS_PERF: undefined, PAGESPEED_API_KEY: "test-key" });
  const rows = [row()]; const m = mockFetch(() => json(PSI_OK));
  await runPerformanceJob("wd1", fakeDb(rows), m.f);
  assert.equal(m.calls.length, 0); assert.equal(rows[0].perfStatus, "PENDING");
  assert.equal(perfRecovery(rows[0] as never), null);
});

test("no key: no fetch, UNAVAILABLE without numbers", async () => {
  env({ ...ON, PAGESPEED_API_KEY: undefined });
  const rows = [row()]; const m = mockFetch(() => json(PSI_OK));
  await runPerformanceJob("wd1", fakeDb(rows), m.f);
  assert.equal(m.calls.length, 0);
  assert.equal(rows[0].perfStatus, "UNAVAILABLE"); assert.equal(rows[0].perfError, "NO_KEY"); assert.equal(rows[0].perfData, null);
});

test("PSI 200 + CrUX URL miss then origin hit: lab parsed 0–100, field labelled origin", async () => {
  env(ON);
  const rows = [row()];
  const m = mockFetch((c) => c.url.includes("pagespeedonline") ? json(PSI_OK) : JSON.parse(c.body!).url ? json({ error: { code: 404 } }, 404) : json(CRUX_OK));
  await runPerformanceJob("wd1", fakeDb(rows), m.f);
  assert.equal(rows[0].perfStatus, "DONE");
  const d = rows[0].perfData as { lab: Row; field: Row };
  assert.deepEqual(d.lab, { score: 62, fcpMs: 2100.4, lcpMs: 4820.7, tbtMs: 310, cls: 0.08, lighthouseVersion: "12.6.0", fetchedAt: "2026-12-23T10:00:00.000Z" });
  assert.equal(d.field.status, "ok"); assert.equal(d.field.scope, "origin"); assert.equal(d.field.period, "2026-12-21");
  assert.deepEqual(d.field.cls, { p75: 0.05, good: 0.88, ni: 0.08, poor: 0.04 }, "CLS p75 arrives as a string");
  const psi = new URL(m.calls[0].url);
  assert.equal(psi.searchParams.get("strategy"), "MOBILE"); assert.equal(psi.searchParams.get("category"), "PERFORMANCE");
  assert.equal(JSON.parse(m.calls[2].body!).origin, "https://test-site.example"); assert.equal(JSON.parse(m.calls[1].body!).formFactor, "PHONE");
});

test("CrUX: no record for URL or origin is 'insufficient'; CrUX error does not hide lab data", async () => {
  env(ON);
  const none = mockFetch(() => json({}, 404));
  assert.deepEqual(await fetchField("https://test-site.example/", "k", none.f), { status: "insufficient" });
  const err = mockFetch(() => json({}, 500));
  assert.deepEqual(await fetchField("https://test-site.example/", "k", err.f), { status: "unavailable" });
  const rows = [row()];
  await runPerformanceJob("wd1", fakeDb(rows), mockFetch((c) => (c.url.includes("pagespeedonline") ? json(PSI_OK) : json({}, 429))).f);
  assert.equal(rows[0].perfStatus, "DONE"); assert.deepEqual((rows[0].perfData as Row).field, { status: "unavailable" });
});

test("PSI errors give no numbers: 429 → UNAVAILABLE (no retry, CrUX not called), 403 → KEY_REJECTED, bad JSON → FAILED", async () => {
  env(ON);
  for (const [res, status, code] of [[json({}, 429), "UNAVAILABLE", "QUOTA"], [json({}, 403), "UNAVAILABLE", "KEY_REJECTED"], [new Response("<html>", { status: 200 }), "FAILED", "BAD_RESPONSE"], [json({ lighthouseResult: { categories: {} } }), "FAILED", "BAD_RESPONSE"]] as const) {
    const rows = [row()]; const m = mockFetch(() => res.clone());
    await runPerformanceJob("wd1", fakeDb(rows), m.f);
    assert.equal(rows[0].perfStatus, status, code); assert.equal(rows[0].perfError, code); assert.equal(rows[0].perfData, null); assert.equal(m.calls.length, 1);
  }
});

test("PSI timeout / 500: retried once (back to PENDING), then FAILED with no numbers", async () => {
  env(ON);
  const rows = [row()];
  const timeout = mockFetch(() => { throw Object.assign(new Error("t"), { name: "TimeoutError" }); });
  await runPerformanceJob("wd1", fakeDb(rows), timeout.f);
  assert.equal(rows[0].perfStatus, "PENDING"); assert.equal(rows[0].perfError, "TIMEOUT");
  await runPerformanceJob("wd1", fakeDb(rows), mockFetch(() => json({}, 500)).f);
  assert.equal(rows[0].perfStatus, "FAILED"); assert.equal(rows[0].perfAttempts, PERF_MAX_ATTEMPTS); assert.equal(rows[0].perfData, null);
  const m = mockFetch(() => json(PSI_OK));
  await runPerformanceJob("wd1", fakeDb(rows), m.f);
  assert.equal(m.calls.length, 0, "no third attempt");
});

test("the key is never in an error or stored field", async () => {
  env({ ...ON, PAGESPEED_API_KEY: "SECRET-KEY-123" });
  const rows = [row()];
  await runPerformanceJob("wd1", fakeDb(rows), mockFetch(() => { throw new Error("connect failed https://x?key=SECRET-KEY-123"); }).f);
  assert.ok(!JSON.stringify(rows).includes("SECRET-KEY-123"));
  await assert.rejects(fetchLab("https://test-site.example/", "SECRET-KEY-123", mockFetch(() => { throw new Error("key=SECRET-KEY-123"); }).f), (e: Error) => !e.message.includes("SECRET"));
});

test("claim is atomic: two concurrent runners make one PSI call", async () => {
  env(ON);
  const rows = [row()]; const db = fakeDb(rows);
  const m = mockFetch(() => json(PSI_OK));
  await Promise.all([runPerformanceJob("wd1", db, m.f), runPerformanceJob("wd1", db, m.f)]);
  assert.equal(m.calls.filter((c) => c.url.includes("pagespeedonline")).length, 1);
});

test("stale claim is recovered; exhausted stale claim fails; daily cap → UNAVAILABLE with no call", async () => {
  env(ON);
  const now = Date.now();
  const stale = row({ perfStatus: "RUNNING", perfAttempts: 1, perfClaimedAt: new Date(now - PERF_STALE_MS - 1000) });
  assert.equal(perfRecovery(stale as never, now), "run");
  assert.equal(perfRecovery({ ...stale, perfAttempts: 2 } as never, now), "fail");
  assert.equal(perfRecovery(row({ perfStatus: "RUNNING", perfAttempts: 1, perfClaimedAt: new Date(now) }) as never, now), null, "live claim left alone");
  assert.equal(perfRecovery(row({ perfStatus: "DONE" }) as never, now), null);
  const rows = [stale]; await runPerformanceJob("wd1", fakeDb(rows), mockFetch(() => json(PSI_OK)).f);
  assert.equal(rows[0].perfStatus, "DONE");
  env({ ...ON, PERF_DAILY_CAP: "2" });
  const capped = [row(), row({ id: "a", perfClaimedAt: new Date(now - 1000) }), row({ id: "b", perfClaimedAt: new Date(now - 2000) })];
  const m = mockFetch(() => json(PSI_OK));
  await runPerformanceJob("wd1", fakeDb(capped), m.f);
  assert.equal(m.calls.length, 0); assert.equal(capped[0].perfStatus, "UNAVAILABLE"); assert.equal(capped[0].perfError, "DAILY_CAP");
  env({ PERF_DAILY_CAP: undefined });
});

test("public result: perf separate from score, numbers only when DONE, never for unread sites", () => {
  const data = { lab: { score: 12 }, field: { status: "insufficient" } };
  const base = { status: "ANALYSED", siteHost: "test-site.example", locale: "fr", score: 88, coverageKnown: 17, coverageTotal: 17, findings: [], evidence: [], auditOutcome: null, analysedAt: new Date() };
  const done = toPublicResult({ ...base, perfStatus: "DONE", perfData: data });
  assert.equal(done.score, 88, "structure score unchanged by perf"); assert.deepEqual(done.perf, { status: "done", data });
  assert.deepEqual(toPublicResult({ ...base, perfStatus: "RUNNING", perfData: data }).perf, { status: "pending", data: null });
  assert.deepEqual(toPublicResult({ ...base, perfStatus: "FAILED", perfData: data }).perf, { status: "failed", data: null });
  assert.equal(toPublicResult({ ...base, perfStatus: "NONE" }).perf, null, "never requested: nothing shown (production default)");
  assert.equal(toPublicResult({ ...base, status: "UNREADABLE", perfStatus: "DONE", perfData: data }).perf, null);
  assert.deepEqual(toPublicPerf({ perfStatus: "DONE", perfData: null }), { status: "failed", data: null });
});

/**
 * Daily retention against a real Postgres (advisory lock, transaction rollback, JSON cache window).
 *
 * Skipped unless MAINT_TEST_DATABASE_URL points at a local database (127.0.0.1 / localhost) that is not the
 * DATABASE_URL of this process or of .env: it refuses anything else, so it can never run against production.
 * It empties leads, notifications, website_diagnoses and audit_logs there. The schema must be applied first.
 *
 *   MAINT_TEST_DATABASE_URL=postgresql://test:testonly@127.0.0.1:15448/wd npm test
 */
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const URL_ = process.env.MAINT_TEST_DATABASE_URL ?? "";
const hostOf = (u: string) => { try { return new URL(u).hostname; } catch { return ""; } };
const envFileHost = (() => {
  try {
    return hostOf(/^DATABASE_URL=["']?([^"'\r\n]+)/m.exec(readFileSync(new URL("../.env", import.meta.url), "utf8"))?.[1] ?? "");
  } catch {
    return "";
  }
})();
const host = hostOf(URL_);
const isolated = URL_ !== "" && ["127.0.0.1", "localhost"].includes(host) && URL_ !== process.env.DATABASE_URL && host !== envFileHost;
const skip = isolated ? false : "set MAINT_TEST_DATABASE_URL to an isolated local database to run";

/* eslint-disable @typescript-eslint/no-explicit-any */
let db: any;
let runDailyRetention: typeof import("../src/lib/maintenance").runDailyRetention;
const DAY = 86400_000;
const T0 = new Date("2027-03-10T05:00:00Z");
const ago = (ms: number) => new Date(T0.getTime() - ms);
const ev = [{ id: "E_TITLE", check: "Title", status: "pass", observed: "TEST", sourceUrl: "https://test.example/", fetchedAt: "" }];
const perf = (cacheUntil: Date) => ({ lab: { score: 50 }, field: { status: "insufficient" }, cacheUntil: cacheUntil.toISOString() });

async function seed() {
  for (const t of ["notifications", "website_diagnoses", "leads", "audit_logs"]) await db.$executeRawUnsafe(`DELETE FROM "${t}"`);
  const mk = async (k: string, submitted: Date, extra: Record<string, unknown> = {}) => {
    const lead = await db.lead.create({ data: { fullName: `TEST ${k}`, email: `${k}@test.example`, subject: "TEST", message: "TEST", status: "TEST", createdAt: submitted } });
    await db.notification.create({ data: { userId: "u1", type: "lead", title: `TEST ${k}`, link: `/admin/leads/${lead.id}` } });
    return db.websiteDiagnosis.create({ data: { leadId: lead.id, siteUrl: "https://test.example/", siteHost: "test.example", locale: "fr", status: "ANALYSED", score: 64, coverageKnown: 17, coverageTotal: 17, findings: [{ id: "E_H1", severity: "high" }], evidence: ev, ipHash: "h", repeatHistory: [{ at: "x" }], submittedAt: submitted, analysedAt: submitted, ...extra } });
  };
  await mk("expired", ago(100 * DAY), { perfStatus: "DONE", perfData: perf(ago(70 * DAY)) });
  await mk("recent", ago(2 * DAY), { perfStatus: "DONE", perfData: perf(new Date(T0.getTime() + 5 * DAY)) });
  await mk("cachegone", ago(3 * DAY), { perfStatus: "DONE", perfData: perf(ago(DAY)) });
  await db.auditLog.create({ data: { userId: "u1", userName: "Owner", action: "LOGIN", entity: "user" } });
}
const snapshot = async () => ({
  leads: await db.lead.count(), notifications: await db.notification.count(),
  diag: await db.websiteDiagnosis.findMany({ orderBy: { submittedAt: "asc" }, select: { score: true, findings: true, coverageKnown: true, status: true, evidence: true, ipHash: true, perfData: true, perfStatus: true } }),
  logins: await db.auditLog.count({ where: { action: "LOGIN" } }),
  markers: await db.auditLog.findMany({ where: { action: "RETENTION_RUN" }, select: { entityId: true } }),
});

before(async () => {
  if (skip) return;
  const { PrismaClient } = await import("@prisma/client");
  const { PrismaPg } = await import("@prisma/adapter-pg");
  db = new PrismaClient({ adapter: new PrismaPg({ connectionString: URL_ }) });
  ({ runDailyRetention } = await import("../src/lib/maintenance"));
  await seed();
});
after(async () => { await db?.$disconnect(); });

test("interrupted run rolls back everything and leaves no marker; the next call retries", { skip }, async () => {
  const before_ = await snapshot();
  // A crash right before the marker is written: every clearing in the same transaction must be undone.
  const crashing = { $transaction: (fn: any, o: any) => db.$transaction((tx: any) => fn(new Proxy(tx, { get: (t, p) => (p === "auditLog" ? { findFirst: t.auditLog.findFirst.bind(t.auditLog), create: async () => { throw new Error("interrupted"); } } : t[p]) })), o) };
  const r = await runDailyRetention(crashing as any, T0);
  assert.deepEqual(r, { ran: false, day: "2027-03-10", reason: "error" });
  assert.deepEqual(await snapshot(), before_, "nothing changed");
});

test("daily run: clears expired content only; leads, notifications, scores and audit history preserved", { skip }, async () => {
  const r = await runDailyRetention(db, T0);
  assert.equal(r.ran, true);
  if (r.ran) assert.deepEqual({ d: r.counts.diagnoses, p: r.counts.perfExpired }, { d: 1, p: 1 }, "1 past 90 days; 1 recent past its cache window");
  const s = await snapshot();
  assert.equal(s.leads, 3); assert.equal(s.notifications, 3); assert.equal(s.logins, 1);
  const [expired, cachegone, recent] = s.diag;
  for (const d of s.diag) { assert.equal(d.score, 64); assert.equal(d.coverageKnown, 17); assert.deepEqual(d.findings, [{ id: "E_H1", severity: "high" }]); assert.equal(d.status, "ANALYSED"); }
  assert.deepEqual([expired.evidence, expired.ipHash, expired.perfData], [null, null, null], "past 90 days: content cleared, row kept");
  assert.ok(cachegone.evidence && cachegone.ipHash, "recent content kept"); assert.equal(cachegone.perfData, null, "past Google's cache window");
  assert.ok(recent.evidence && recent.perfData, "recent, within its cache window: untouched");
  assert.equal(recent.perfStatus, "DONE");
  assert.deepEqual(s.markers, [{ entityId: "2027-03-10" }]);
});

test("repeated cleanup: same day skipped; next day runs and changes nothing more", { skip }, async () => {
  const s1 = await snapshot();
  assert.deepEqual(await runDailyRetention(db, new Date(T0.getTime() + 3600_000)), { ran: false, day: "2027-03-10", reason: "done_today" });
  const next = await runDailyRetention(db, new Date(T0.getTime() + DAY - 2 * 3600_000 + 3 * 3600_000)); // 2027-03-11 06:00
  assert.equal(next.ran, true);
  if (next.ran) assert.ok(Object.values(next.counts).every((n) => n === 0), JSON.stringify(next.counts));
  const s2 = await snapshot();
  assert.deepEqual({ ...s2, markers: undefined }, { ...s1, markers: undefined });
  assert.deepEqual(s2.markers.map((m: any) => m.entityId).sort(), ["2027-03-10", "2027-03-11"]);
});

test("concurrent calls on a new day: exactly one runs, one marker", { skip }, async () => {
  const t = new Date("2027-03-12T05:00:00Z");
  const rs = await Promise.all([1, 2, 3, 4].map(() => runDailyRetention(db, t)));
  assert.equal(rs.filter((r) => r.ran).length, 1, JSON.stringify(rs));
  assert.ok(rs.filter((r) => !r.ran).every((r) => !r.ran && (r.reason === "locked" || r.reason === "done_today")));
  assert.equal(await db.auditLog.count({ where: { action: "RETENTION_RUN", entityId: "2027-03-12" } }), 1);
});

test("lead alerts on a real database: one claim wins under concurrency; recovery picks only eligible leads", { skip }, async () => {
  const { sendLeadAlert, recoverLeadAlerts } = await import("../src/lib/lead-alert");
  const now = Date.now();
  const mk = (k: string, extra: Record<string, unknown> = {}) => db.lead.create({ data: { fullName: `TEST ${k}`, email: `${k}@test.example`, subject: "TEST", message: "TEST", status: "TEST", createdAt: new Date(now - 60_000), notifyStatus: "PENDING", ...extra } });
  const a = await mk("alert-a");
  await mk("alert-history", { notifyStatus: "NONE" });
  await mk("alert-old", { createdAt: new Date(now - 2 * DAY) });
  const calls: string[] = [];
  const ok = (async (_u: string, i: { body: string }) => { calls.push(i.body); return { ok: true } as Response; }) as unknown as typeof fetch;
  process.env.TELEGRAM_BOT_TOKEN = "TEST_TOKEN"; process.env.TELEGRAM_CHAT_ID = "TEST_CHAT";
  try {
    const ids: string[] = [];
    await recoverLeadAlerts(db, now, () => void ids.push("x"), 10);
    assert.equal(ids.length, 1, "only the recent PENDING lead");
    await Promise.all([1, 2, 3, 4].map(() => sendLeadAlert(a.id, db, ok, 0)));
    assert.equal(calls.length, 1);
    const row = await db.lead.findUnique({ where: { id: a.id } });
    assert.equal(row.notifyStatus, "SENT"); assert.equal(row.notifyAttempts, 1);
  } finally {
    delete process.env.TELEGRAM_BOT_TOKEN; delete process.env.TELEGRAM_CHAT_ID;
  }
});

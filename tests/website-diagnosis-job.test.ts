import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { resultToken, verifyResultToken, hashIp, telegramText, toPublicResult, recoveryFor, runDiagnosisJob, sendDiagnosisAlert, initialJobState, findRepeat, MAX_ATTEMPTS, STALE_MS, NOTIFY_STALE_MS } from "../src/lib/website-diagnosis-job";

process.env.DIAGNOSIS_TOKEN_SECRET = "test-secret-for-diagnosis-tokens-0123456789"; // read at call time

// ── A tiny in-memory websiteDiagnosis supporting the filters the job uses ──
type Row = Record<string, unknown>;
function matches(row: Row, where: Row): boolean {
  return Object.entries(where).every(([k, cond]) => {
    if (k === "OR") return (cond as Row[]).some((w) => matches(row, w));
    const v = row[k] as never;
    if (cond && typeof cond === "object" && !(cond instanceof Date)) {
      const c = cond as Row;
      if ("in" in c && !(c.in as unknown[]).includes(v)) return false;
      if ("lt" in c && !(v !== null && v !== undefined && (v as number) < (c.lt as number))) return false;
      if ("gte" in c && !(v !== null && v !== undefined && (v as number) >= (c.gte as number))) return false;
      if ("gt" in c && !((v as number) > (c.gt as number))) return false;
      return true;
    }
    return v === cond;
  });
}
function apply(row: Row, data: Row) {
  for (const [k, v] of Object.entries(data)) row[k] = v && typeof v === "object" && "increment" in (v as Row) ? (row[k] as number) + ((v as Row).increment as number) : v;
}
function fakeDb(rows: Row[], reuse: Row | null = null) {
  const wd = {
    updateMany: async ({ where, data }: { where: Row; data: Row }) => {
      const hit = rows.filter((r) => matches(r, where));
      hit.forEach((r) => apply(r, data));
      return { count: hit.length };
    },
    update: async ({ where, data }: { where: Row; data: Row }) => {
      const r = rows.find((x) => x.id === where.id)!;
      apply(r, data);
      return r;
    },
    findUnique: async ({ where }: { where: Row }) => rows.find((x) => x.id === where.id) ?? null,
    findFirst: async () => reuse,
    count: async ({ where }: { where: Row }) => rows.filter((r) => matches(r, where)).length,
  };
  return { websiteDiagnosis: wd } as never;
}
const row = (o: Row = {}): Row => ({ id: "wd1abcdefghij", leadId: "lead1", siteUrl: "https://riad.ma", siteHost: "riad.ma", locale: "fr", status: "QUEUED", attempts: 0, claimedAt: null, createdAt: new Date(), updatedAt: new Date(), notifyStatus: "PENDING", notifyAttempts: 0, ...o });
const pass = (id: string) => ({ id, check: id, status: "pass", observed: "x", sourceUrl: "https://riad.ma", fetchedAt: "" });

test("result token: verifies, rejects tampering and other ids, null without a secret", () => {
  const t = resultToken("wd1abcdefghij")!;
  assert.equal(verifyResultToken(t), "wd1abcdefghij");
  assert.equal(verifyResultToken(t.slice(0, -1) + (t.endsWith("A") ? "B" : "A")), null);
  assert.equal(verifyResultToken(t.replace("wd1abcdefghij", "wd2abcdefghij")), null);
  assert.equal(verifyResultToken("garbage"), null);
  const saved = process.env.DIAGNOSIS_TOKEN_SECRET;
  const jwt = process.env.JWT_SECRET;
  delete process.env.DIAGNOSIS_TOKEN_SECRET;
  delete process.env.JWT_SECRET;
  assert.equal(resultToken("wd1abcdefghij"), null);
  assert.equal(verifyResultToken(t), null);
  process.env.DIAGNOSIS_TOKEN_SECRET = saved;
  if (jwt) process.env.JWT_SECRET = jwt;
});

test("IP hash: stable, keyed, never the address", () => {
  const h = hashIp("196.74.1.2")!;
  assert.equal(h, hashIp("196.74.1.2"));
  assert.notEqual(h, hashIp("196.74.1.3"));
  assert.ok(!h.includes("196"));
  assert.equal(hashIp("unknown"), null);
});

test("Telegram text: site + admin link only, never contact data", () => {
  const txt = telegramText({ siteUrl: "https://riad.ma", locale: "ar", leadId: "lead1" });
  assert.match(txt, /https:\/\/riad\.ma/);
  assert.match(txt, /\/admin\/leads\/lead1/);
  const src = readFileSync("src/lib/website-diagnosis-job.ts", "utf8");
  const body = src.slice(src.indexOf("export function telegramText"), src.indexOf("export async function sendDiagnosisAlert"));
  assert.doesNotMatch(body, /email|phone|fullName|message/);
});

test("public result: score only when analysed, no contact data, checks only when measured", () => {
  const base = { siteHost: "riad.ma", locale: "fr", score: 72, coverageKnown: 17, coverageTotal: 18, findings: [{ id: "E_HSTS", severity: "medium" }], evidence: [pass("E_HTTPS")], auditOutcome: "COMPLETE", analysedAt: new Date() };
  const a = toPublicResult({ ...base, status: "ANALYSED" });
  assert.equal(a.state, "analysed");
  assert.equal(a.score, 72);
  assert.deepEqual(a.checks, [{ id: "E_HTTPS", status: "pass", kind: "verified", scored: true, na: false }]);
  for (const [status, state] of [["NOT_ANALYSED", "manual"], ["QUEUED", "pending"], ["RUNNING", "pending"], ["FAILED", "failed"], ["UNREADABLE", "unreadable"], ["INSUFFICIENT", "insufficient"], ["WHATEVER", "manual"]]) {
    const p = toPublicResult({ ...base, status });
    assert.equal(p.state, state, status);
    assert.equal(p.score, null, `${status} must never show a score`);
    assert.deepEqual(p.findings, []);
  }
  assert.deepEqual(toPublicResult({ ...base, status: "NOT_ANALYSED" }).checks, []);
  assert.deepEqual(Object.keys(a).sort(), ["analysedAt", "auditOutcome", "checks", "coverage", "findings", "locale", "perf", "quality", "redirectHost", "score", "scoringVersion", "siteHost", "state"]);
});

test("job: one runner wins the claim; the audit runs once and stores the result", async () => {
  const rows = [row()];
  const db = fakeDb(rows);
  let audits = 0;
  const audit = async () => {
    audits++;
    return { outcome: "COMPLETE", evidence: ["E_TITLE", "E_DESCRIPTION", "E_VIEWPORT", "E_LANG", "E_CANONICAL", "E_H1"].map(pass), code: null } as never;
  };
  await Promise.all([runDiagnosisJob("wd1abcdefghij", db, audit), runDiagnosisJob("wd1abcdefghij", db, audit)]);
  assert.equal(audits, 1);
  assert.equal(rows[0].status, "ANALYSED");
  assert.equal(rows[0].score, 100);
  assert.equal(rows[0].attempts, 1);
  await runDiagnosisJob("wd1abcdefghij", db, audit); // finished: never re-run
  assert.equal(audits, 1);
});

test("job: performance is queued only when DIAGNOSIS_PERF=on and the site was measured", async () => {
  const audit = async () => ({ outcome: "COMPLETE", evidence: ["E_TITLE", "E_H1"].map(pass), code: null }) as never;
  const offsite = async () => ({ outcome: "OFFSITE_REDIRECT", evidence: [], code: "OFFSITE_REDIRECT" }) as never;
  const prev = process.env.DIAGNOSIS_PERF;
  try {
    delete process.env.DIAGNOSIS_PERF;
    const off = [row()]; await runDiagnosisJob("wd1abcdefghij", fakeDb(off), audit);
    assert.equal(off[0].perfStatus, undefined, "default: column left at NONE");
    process.env.DIAGNOSIS_PERF = "on";
    const on = [row()]; await runDiagnosisJob("wd1abcdefghij", fakeDb(on), audit);
    assert.equal(on[0].status, "INSUFFICIENT"); assert.equal(on[0].perfStatus, "PENDING", "measured (insufficient too)");
    const away = [row()]; await runDiagnosisJob("wd1abcdefghij", fakeDb(away), offsite);
    assert.equal(away[0].status, "UNREADABLE"); assert.equal(away[0].perfStatus, undefined, "another website is never measured");
  } finally {
    if (prev === undefined) delete process.env.DIAGNOSIS_PERF; else process.env.DIAGNOSIS_PERF = prev;
  }
});

test("job: a recent result for the same site is reused without fetching", async () => {
  const rows = [row()];
  const recent = { status: "ANALYSED", auditOutcome: "COMPLETE", score: 64, coverageKnown: 18, coverageTotal: 18, findings: [], evidence: [pass("E_HTTPS")], analysedAt: new Date() };
  let audits = 0;
  await runDiagnosisJob("wd1abcdefghij", fakeDb(rows, recent), async () => { audits++; return null as never; });
  assert.equal(audits, 0);
  assert.equal(rows[0].score, 64);
  assert.equal(rows[0].lastError, "REUSED");
});

test("job: errors retry up to MAX_ATTEMPTS, then FAILED; disabled jobs never run", async () => {
  const rows = [row()];
  const db = fakeDb(rows);
  const boom = async () => { throw new Error("x"); };
  await runDiagnosisJob("wd1abcdefghij", db, boom);
  assert.equal(rows[0].status, "QUEUED");
  await runDiagnosisJob("wd1abcdefghij", db, boom);
  assert.equal(rows[0].status, "FAILED");
  assert.equal(rows[0].attempts, MAX_ATTEMPTS);
  const off = [row({ status: "NOT_ANALYSED" })];
  let audits = 0;
  await runDiagnosisJob("wd1abcdefghij", fakeDb(off), async () => { audits++; return null as never; });
  assert.equal(audits, 0);
});

test("recovery: late queued and stale running jobs re-run; exhausted stale ones fail; alerts retried", () => {
  const now = Date.now();
  const old = new Date(now - 60_000);
  assert.deepEqual(recoveryFor(row({ createdAt: old, notifyStatus: "SENT" }) as never, now), { run: true, alert: false, fail: false });
  assert.deepEqual(recoveryFor(row({ status: "RUNNING", attempts: 1, claimedAt: new Date(now - STALE_MS - 1), createdAt: old, notifyStatus: "SENT" }) as never, now), { run: true, alert: false, fail: false });
  assert.deepEqual(recoveryFor(row({ status: "RUNNING", attempts: MAX_ATTEMPTS, claimedAt: new Date(now - STALE_MS - 1), createdAt: old, notifyStatus: "SENT" }) as never, now), { run: false, alert: false, fail: true });
  assert.deepEqual(recoveryFor(row({ status: "RUNNING", attempts: 1, claimedAt: new Date(now - 1000), createdAt: old, notifyStatus: "SENT" }) as never, now), { run: false, alert: false, fail: false });
  assert.equal(recoveryFor(row({ status: "ANALYSED", createdAt: old, notifyStatus: "FAILED", notifyAttempts: 1 }) as never, now).alert, true);
  assert.equal(recoveryFor(row({ status: "ANALYSED", createdAt: old, notifyStatus: "SENDING" }) as never, now).alert, false);
});

test("Telegram alert: sent once, never duplicated; bounded retries; disabled without config", async () => {
  process.env.TELEGRAM_BOT_TOKEN = "123:abc";
  process.env.TELEGRAM_CHAT_ID = "-100";
  const rows = [row()];
  const db = fakeDb(rows);
  const sent: string[] = [];
  const ok = (async (_u: string, init: RequestInit) => { sent.push(String(init.body)); return new Response("{}", { status: 200 }); }) as typeof fetch;
  await Promise.all([sendDiagnosisAlert("wd1abcdefghij", db, ok, 0), sendDiagnosisAlert("wd1abcdefghij", db, ok, 0)]);
  await sendDiagnosisAlert("wd1abcdefghij", db, ok, 0);
  assert.equal(sent.length, 1);
  assert.equal(rows[0].notifyStatus, "SENT");
  assert.doesNotMatch(sent[0], /@|lead@/);

  const rows2 = [row()];
  let calls = 0;
  const bad = (async () => { calls++; return new Response("", { status: 500 }); }) as typeof fetch;
  await sendDiagnosisAlert("wd1abcdefghij", fakeDb(rows2), bad, 0);
  await sendDiagnosisAlert("wd1abcdefghij", fakeDb(rows2), bad, 0);
  assert.equal(calls, 3);
  assert.equal(rows2[0].notifyStatus, "FAILED");

  delete process.env.TELEGRAM_BOT_TOKEN;
  const rows3 = [row()];
  await sendDiagnosisAlert("wd1abcdefghij", fakeDb(rows3), ok, 0);
  assert.equal(rows3[0].notifyStatus, "DISABLED");
  assert.equal(sent.length, 1);
  delete process.env.TELEGRAM_CHAT_ID;
});

test("autorun is off by default; on, it respects the per-IP and hourly caps", async () => {
  delete process.env.DIAGNOSIS_AUTORUN;
  assert.deepEqual(await initialJobState("h1", fakeDb([])), { status: "NOT_ANALYSED", lastError: null });
  process.env.DIAGNOSIS_AUTORUN = "on";
  assert.deepEqual(await initialJobState("h1", fakeDb([])), { status: "QUEUED", lastError: null });
  const mine = Array.from({ length: 5 }, (_, i) => row({ id: `r${i}`, ipHash: "h1", attempts: 1, createdAt: new Date() }));
  assert.equal((await initialJobState("h1", fakeDb(mine))).lastError, "IP_LIMIT");
  process.env.DIAGNOSIS_HOURLY_CAP = "2";
  const busy = Array.from({ length: 2 }, (_, i) => row({ id: `b${i}`, ipHash: "other", claimedAt: new Date() }));
  assert.equal((await initialJobState("h1", fakeDb(busy))).lastError, "HOURLY_CAP");
  delete process.env.DIAGNOSIS_HOURLY_CAP;
  delete process.env.DIAGNOSIS_AUTORUN;
});

test("repeat: same normalized site + email within 30 days returns the first request and records history", async () => {
  const rows = [row({ repeatCount: 0, repeatHistory: null })];
  let where: Row = {};
  const db = { websiteDiagnosis: { ...(fakeDb(rows) as { websiteDiagnosis: Row }).websiteDiagnosis, findFirst: async (q: { where: Row }) => { where = q.where; return { id: rows[0].id, leadId: "lead1", repeatHistory: null }; } } } as never;
  const msg = "Demande de diagnostic gratuit du site (vérification par l'équipe).\nSite : https://WWW.Riad.ma/\nLangue : EN\nProblème décrit : non précisé";
  assert.deepEqual(await findRepeat(" Ali@Example.com ", msg, db), { id: rows[0].id, leadId: "lead1" });
  assert.equal(where.siteHost, "riad.ma");
  assert.deepEqual((where.lead as Row).email, { equals: "Ali@Example.com", mode: "insensitive" });
  assert.equal(rows[0].repeatCount, 1);
  assert.equal((rows[0].repeatHistory as Row[]).length, 1);
  assert.equal(await findRepeat("a@b.co", "not a diagnosis", db), null);
});

test("intake wiring: repeats and IP limit are checked before a lead is created; alert/job only for new leads", () => {
  const src = readFileSync("src/lib/lead-intake.ts", "utf8");
  assert.ok(src.indexOf("findRepeat(") < src.indexOf("createLead("));
  assert.ok(src.indexOf("ipOverDailyLimit(") < src.indexOf("createLead("));
  for (const f of ["src/app/api/contact/route.ts", "src/app/api/internal/leads/route.ts"]) {
    const r = readFileSync(f, "utf8");
    assert.match(r, /saved\.diagnosisId && !saved\.duplicate/);
    assert.match(r, /export const maxDuration = 60/);
  }
  const pub = readFileSync("src/app/api/diagnosis/[token]/route.ts", "utf8");
  assert.match(pub, /no-store/);
  assert.doesNotMatch(readFileSync("src/lib/website-diagnosis-job.ts", "utf8"), /groq|openai|anthropic|runInboundDiagnosis/i);
});

test("missed alert: a SENDING claim left by a crash is retried after NOTIFY_STALE_MS, never while fresh, bounded", async () => {
  process.env.TELEGRAM_BOT_TOKEN = "123:abc";
  process.env.TELEGRAM_CHAT_ID = "-100";
  const now = Date.now();
  const old = new Date(now - 60_000);
  assert.equal(recoveryFor(row({ status: "ANALYSED", createdAt: old, notifyStatus: "SENDING", notifyAttempts: 1, updatedAt: new Date(now - 1000) }) as never, now).alert, false);
  assert.equal(recoveryFor(row({ status: "ANALYSED", createdAt: old, notifyStatus: "SENDING", notifyAttempts: 1, updatedAt: new Date(now - NOTIFY_STALE_MS - 1) }) as never, now).alert, true);
  assert.equal(recoveryFor(row({ status: "ANALYSED", createdAt: old, notifyStatus: "SENDING", notifyAttempts: 3, updatedAt: new Date(now - NOTIFY_STALE_MS - 1) }) as never, now).alert, false);
  let sent = 0;
  const ok = (async () => { sent++; return new Response("{}", { status: 200 }); }) as typeof fetch;
  const fresh = [row({ notifyStatus: "SENDING", notifyAttempts: 1, updatedAt: new Date() })];
  await sendDiagnosisAlert("wd1abcdefghij", fakeDb(fresh), ok, 0);
  assert.equal(sent, 0, "a fresh SENDING claim is another runner's: never sent twice");
  const stale = [row({ notifyStatus: "SENDING", notifyAttempts: 1, updatedAt: new Date(now - NOTIFY_STALE_MS - 1) })];
  await sendDiagnosisAlert("wd1abcdefghij", fakeDb(stale), ok, 0);
  await sendDiagnosisAlert("wd1abcdefghij", fakeDb(stale), ok, 0);
  assert.equal(sent, 1);
  assert.equal(stale[0].notifyStatus, "SENT");
  delete process.env.TELEGRAM_BOT_TOKEN;
  delete process.env.TELEGRAM_CHAT_ID;
});

test("new submissions also run recovery (no cron needed)", () => {
  const src = readFileSync("src/lib/website-diagnosis-job.ts", "utf8");
  assert.match(src, /processNewDiagnosis[\s\S]{0,200}recoverStale\(\)/);
});

test("retention: diagnosis evidence/IP hash/repeat history cleared after 90 days; missing table never breaks AiRun retention", async () => {
  const { applyRetention, diagnosisRetentionWhere } = await import("../src/lib/ai-workforce/retention");
  const now = new Date("2027-04-01T00:00:00Z");
  const w = diagnosisRetentionWhere(now) as { submittedAt: { lt: Date } };
  assert.equal(w.submittedAt.lt.toISOString(), new Date(now.getTime() - 90 * 86400_000).toISOString());
  let data: Record<string, unknown> | null = null;
  const aiRun = { count: async () => 0, updateMany: async () => ({ count: 0 }) };
  const base = { aiRun, $transaction: async (ops: Promise<unknown>[]) => Promise.all(ops) };
  const ok = await applyRetention({ ...base, websiteDiagnosis: { updateMany: async (q: { data: Record<string, unknown> }) => { data = q.data; return { count: 2 }; }, count: async () => 2 } } as never, { now, apply: true });
  assert.equal(ok.diagnoses, 2);
  assert.deepEqual(Object.keys(data!).sort(), ["evidence", "ipHash", "perfData", "repeatHistory"], "score/coverage/finding ids are kept");
  const missing = await applyRetention({ ...base, websiteDiagnosis: { count: async () => { throw new Error("relation does not exist"); }, updateMany: async () => { throw new Error("x"); } } } as never, { now });
  assert.equal(missing.diagnoses, null);
  assert.deepEqual(missing.counts, { expired: 0, contentCleared: 0, unsentWordingCleared: 0, sentWordingCleared: 0 });
});

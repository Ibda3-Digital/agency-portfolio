import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { enquiryType, leadAlertText, recoverLeadAlerts, sendLeadAlert, LEAD_NOTIFY_STALE_MS, LEAD_ALERT_WINDOW_MS } from "../src/lib/lead-alert";

// TEST DATA only. A tiny in-memory lead table supporting the filters lead-alert uses.
type Row = Record<string, unknown>;
const num = (v: unknown) => (v instanceof Date ? v.getTime() : (v as number));
function matches(row: Row, where: Row): boolean {
  return Object.entries(where).every(([k, cond]) => {
    if (k === "OR") return (cond as Row[]).some((w) => matches(row, w));
    const v = row[k];
    if (cond && typeof cond === "object" && !(cond instanceof Date)) {
      const c = cond as Row;
      if ("in" in c && !(c.in as unknown[]).includes(v)) return false;
      if ("lt" in c && !(v != null && num(v) < num(c.lt))) return false;
      if ("gte" in c && !(v != null && num(v) >= num(c.gte))) return false;
      return true;
    }
    return cond instanceof Date ? num(v) === cond.getTime() : v === cond;
  });
}
function fakeDb(rows: Row[]) {
  const lead = {
    updateMany: async ({ where, data }: { where: Row; data: Row }) => {
      const hit = rows.filter((r) => matches(r, where));
      for (const r of hit) for (const [k, v] of Object.entries(data)) r[k] = v && typeof v === "object" && "increment" in (v as Row) ? (r[k] as number) + ((v as Row).increment as number) : v;
      return { count: hit.length };
    },
    findUnique: async ({ where }: { where: Row }) => rows.find((r) => r.id === where.id) ?? null,
    findMany: async ({ where, take }: { where: Row; take: number }) => rows.filter((r) => matches(r, where)).slice(0, take),
  };
  return { lead } as never;
}
const lead = (o: Row = {}): Row => ({ id: "lead_test_1", subject: "Site vitrine", createdAt: new Date(Date.now() - 60_000), notifyStatus: "PENDING", notifyAttempts: 0, notifyClaimedAt: null, notifiedAt: null, ...o });
const withBot = async (fn: () => Promise<void>) => {
  process.env.TELEGRAM_BOT_TOKEN = "TEST_TOKEN"; process.env.TELEGRAM_CHAT_ID = "TEST_CHAT";
  try { await fn(); } finally { delete process.env.TELEGRAM_BOT_TOKEN; delete process.env.TELEGRAM_CHAT_ID; }
};
const counter = (ok: boolean | "throw") => {
  const calls: string[] = [];
  const f = (async (_u: string, init: { body: string }) => { calls.push(init.body); if (ok === "throw") throw new Error("network"); return { ok } as Response; }) as unknown as typeof fetch;
  return { f, calls };
};

test("text: enquiry type and admin link only; personal data in the subject is masked", () => {
  const t = leadAlertText({ id: "lead_test_1", subject: "Projet e-commerce" });
  assert.match(t, /Type : Projet e-commerce/);
  assert.match(t, /\/admin\/leads\/lead_test_1$/);
  assert.equal(enquiryType("call me test@test.example or +212 600 00 00 00\nnow"), "call me … or … now");
  assert.equal(enquiryType("x".repeat(80)).length, 60);
  assert.equal(enquiryType("   "), "—");
  const src = readFileSync("src/lib/lead-alert.ts", "utf8");
  const body = src.slice(src.indexOf("export function leadAlertText"), src.indexOf("export async function sendLeadAlert"));
  assert.doesNotMatch(body, /fullName|email|phone|message/);
});

test("concurrent sends: exactly one Telegram message, then never again", async () => withBot(async () => {
  const rows = [lead()]; const db = fakeDb(rows); const { f, calls } = counter(true);
  await Promise.all([sendLeadAlert("lead_test_1", db, f, 0), sendLeadAlert("lead_test_1", db, f, 0), sendLeadAlert("lead_test_1", db, f, 0)]);
  await sendLeadAlert("lead_test_1", db, f, 0);
  assert.equal(calls.length, 1);
  assert.equal(rows[0].notifyStatus, "SENT");
  assert.ok(rows[0].notifiedAt instanceof Date);
}));

test("Telegram failures: bounded to 3 attempts in all, then FAILED for good", async () => withBot(async () => {
  for (const mode of [false, "throw"] as const) {
    const rows = [lead()]; const db = fakeDb(rows); const { f, calls } = counter(mode);
    await sendLeadAlert("lead_test_1", db, f, 0);
    await sendLeadAlert("lead_test_1", db, f, 0);
    assert.equal(calls.length, 3);
    assert.equal(rows[0].notifyStatus, "FAILED");
    assert.equal(rows[0].notifyAttempts, 3);
  }
  const rows = [lead({ notifyStatus: "FAILED", notifyAttempts: 1 })]; const { f, calls } = counter(true);
  await sendLeadAlert("lead_test_1", fakeDb(rows), f, 0); // a later retry succeeds
  assert.equal(calls.length, 1); assert.equal(rows[0].notifyStatus, "SENT");
}));

test("no alert for NONE leads (history, diagnosis, admin-created) or without bot config", async () => {
  await withBot(async () => {
    const rows = [lead({ notifyStatus: "NONE" })]; const { f, calls } = counter(true);
    await sendLeadAlert("lead_test_1", fakeDb(rows), f, 0);
    assert.equal(calls.length, 0); assert.equal(rows[0].notifyStatus, "NONE");
  });
  const rows = [lead()]; const { f, calls } = counter(true);
  await sendLeadAlert("lead_test_1", fakeDb(rows), f, 0);
  assert.equal(calls.length, 0); assert.equal(rows[0].notifyStatus, "DISABLED");
});

test("recovery: retries failed/missed alerts and crashed claims, never fresh ones or older than 24 h", async () => withBot(async () => {
  const now = Date.now();
  const rows = [
    lead({ id: "missed" }),
    lead({ id: "failed", notifyStatus: "FAILED", notifyAttempts: 1 }),
    lead({ id: "crashed", notifyStatus: "SENDING", notifyAttempts: 1, notifyClaimedAt: new Date(now - LEAD_NOTIFY_STALE_MS - 1000) }),
    lead({ id: "inflight", notifyStatus: "SENDING", notifyAttempts: 1, notifyClaimedAt: new Date(now - 1000) }),
    lead({ id: "justnow", createdAt: new Date(now - 1000) }),
    lead({ id: "old", createdAt: new Date(now - LEAD_ALERT_WINDOW_MS - 1000) }),
    lead({ id: "exhausted", notifyStatus: "FAILED", notifyAttempts: 3 }),
    lead({ id: "sent", notifyStatus: "SENT", notifyAttempts: 1 }),
    lead({ id: "history", notifyStatus: "NONE" }),
  ];
  const db = fakeDb(rows); const { f, calls } = counter(true);
  const tasks: (() => Promise<unknown>)[] = [];
  await recoverLeadAlerts(db, now, (t) => void tasks.push(t), 10);
  assert.equal(tasks.length, 3);
  // The scheduled tasks use the real fetch; re-run them with the fake to prove each sends once.
  for (const id of ["missed", "failed", "crashed"]) await sendLeadAlert(id, db, f, 0);
  await Promise.all(tasks.map(() => sendLeadAlert("crashed", db, f, 0))); // repeats after SENT: no-op
  assert.equal(calls.length, 3);
  assert.deepEqual(rows.filter((r) => r.notifyStatus === "SENT").map((r) => r.id).sort(), ["crashed", "failed", "missed", "sent"]);
  await recoverLeadAlerts(fakeDb([]), now, () => { throw new Error("never"); });
  await recoverLeadAlerts({ lead: { findMany: async () => { throw new Error("relation does not exist"); } } } as never, now, () => {}); // never throws
}));

test("intake wiring: alert only for new non-diagnosis leads; spam and duplicates rejected before any lead", () => {
  const src = readFileSync("src/lib/lead-intake.ts", "utf8");
  const create = src.indexOf("createLead(");
  for (const guard of ["findRepeat(", "ipOverDailyLimit(", "findRecentDuplicateLead(", "inFlight.get("]) assert.ok(src.indexOf(guard) < create, guard);
  assert.match(src, /isDiagnosis \? \{\} : \{ notifyStatus: "PENDING"/);
  assert.match(src, /if \(!isDiagnosis\) runLater\(\(\) => sendLeadAlert\(lead\.id\)\)/);
  const contact = readFileSync("src/app/api/contact/route.ts", "utf8");
  assert.ok(contact.indexOf("parsed.data.website") < contact.indexOf("intakeLead("), "honeypot before intake");
  // ADMIN_API_URL: the storefront only forwards; the admin's internal route runs intakeLead, so exactly one side alerts.
  assert.match(contact, /process\.env\.ADMIN_API_URL \? await forwardLead\(parsed\.data, ipHash\) : await intakeLead/);
  assert.doesNotMatch(readFileSync("src/lib/lead-forward.ts", "utf8"), /sendLeadAlert|postTelegram|intakeLead\(/);
  assert.match(readFileSync("src/app/api/internal/leads/route.ts", "utf8"), /await intakeLead\(parsed\.data/);
  assert.doesNotMatch(readFileSync("src/app/api/admin/prospecting/convert/route.ts", "utf8"), /notifyStatus/);
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gapScore, type Evidence, type EvidenceStatus } from "../src/lib/website-audit/checks";
import { CHECK_ACTION, CHECK_SEVERITY, priorityFindings, severityScore } from "../src/lib/website-audit/severity";
import { backfillRow, backfillWebsiteDiagnoses, recordDiagnosisSubmission, resultFields, toListItem } from "../src/lib/website-diagnosis";
import { buildDiagnosisInquiry, DIAGNOSIS_SUBJECT } from "../src/lib/diagnosis";

const ev = (id: string, status: EvidenceStatus): Evidence => ({ id, check: id, status, observed: "", sourceUrl: "https://x.ma/", fetchedAt: "2026-12-01T00:00:00Z" });
const CONTENT = ["E_TITLE", "E_DESCRIPTION", "E_VIEWPORT", "E_LANG", "E_CANONICAL", "E_OPEN_GRAPH", "E_STRUCTURED_DATA", "E_H1", "E_IMAGE_ALT", "E_CONTACT"];
const allPass = () => ["E_REACHABLE", "E_HTTPS", "E_HTTP_REDIRECT", "E_RESPONSE_TIME", "E_PAGE_SIZE", "E_HSTS", ...CONTENT, "E_ROBOTS", "E_SITEMAP"].map((id) => ev(id, "pass"));
const withStatus = (list: Evidence[], id: string, status: EvidenceStatus) => list.map((e) => (e.id === id ? { ...e, status } : e));

test("every check buildEvidence emits has a severity and an action", () => {
  const ids = [...readFileSync("src/lib/website-audit/checks.ts", "utf8").matchAll(/add\(out, "(E_[A-Z_]+)"/g)].map((m) => m[1]);
  assert.ok(ids.length >= 18);
  for (const id of new Set(ids)) {
    assert.ok(CHECK_SEVERITY[id], `severity for ${id}`);
    assert.ok(CHECK_ACTION[id], `action for ${id}`);
  }
});

test("viewport wording never claims verified mobile usability; score is labelled Technical Health Score", () => {
  assert.match(CHECK_ACTION.E_VIEWPORT, /not tested/);
  assert.doesNotMatch(CHECK_ACTION.E_VIEWPORT, /fits|mobile-friendly|responsive/i);
  assert.match(readFileSync("src/lib/admin-i18n.ts", "utf8"), /"wd\.score": \["Technical Health Score", "Score de santé technique"\]/);
});

test("severityScore: 100 when all pass, weighted by severity, unknown excluded and reported as coverage", () => {
  assert.equal(severityScore(allPass()).score, 100);
  const critical = severityScore(withStatus(allPass(), "E_HTTPS", "fail")).score!;
  const low = severityScore(withStatus(allPass(), "E_OPEN_GRAPH", "fail")).score!;
  assert.ok(critical < low, `${critical} < ${low}`);
  const unknown = severityScore(withStatus(allPass(), "E_SITEMAP", "unknown"));
  assert.equal(unknown.score, 100, "an unmeasured check is not a failure");
  // E_ROBOTS is information only (scoring v2): it counts on neither side of the coverage.
  assert.deepEqual(unknown.coverage, { known: 16, total: 17 });
});

test("severityScore: no score (null, never 0) when the page gave too little evidence", () => {
  let list = allPass();
  for (const id of CONTENT.slice(0, 6)) list = withStatus(list, id, "unknown");
  assert.equal(severityScore(list).score, null);
  assert.equal(severityScore([ev("E_REACHABLE", "fail")]).score, null);
  assert.equal(severityScore([]).score, null);
});

test("gapScore (prospects) is unchanged", () => {
  const list = withStatus(withStatus(allPass(), "E_HTTPS", "fail"), "E_SITEMAP", "unknown");
  assert.equal(gapScore(list), Math.round((100 * 1) / 17));
  assert.equal(gapScore(list.slice(0, 4)), null);
});

test("priorityFindings: only failed checks, most severe first, at most 3", () => {
  let list = allPass();
  for (const id of ["E_OPEN_GRAPH", "E_LANG", "E_TITLE", "E_VIEWPORT", "E_SITEMAP"]) list = withStatus(list, id, "fail");
  list = withStatus(list, "E_HTTPS", "unknown");
  assert.deepEqual(priorityFindings(list).map((f) => f.id), ["E_VIEWPORT", "E_TITLE", "E_SITEMAP"]);
  assert.deepEqual(priorityFindings(allPass()), []);
});

test("resultFields: only a complete, sufficient audit gets a score", () => {
  const at = new Date("2026-12-01T00:00:00Z");
  assert.equal(resultFields({ outcome: "COMPLETE", evidence: allPass() }, "r1", at).status, "ANALYSED");
  const blocked = resultFields({ outcome: "BLOCKED", evidence: allPass() }, "r1", at);
  assert.deepEqual([blocked.status, blocked.score], ["UNREADABLE", null]);
  const thin = resultFields({ outcome: "COMPLETE", evidence: [ev("E_REACHABLE", "pass")] }, null, at);
  assert.deepEqual([thin.status, thin.score], ["INSUFFICIENT", null]);
});

const inquiry = buildDiagnosisInquiry({ fullName: "Test", email: "t@x.ma", siteUrl: "https://www.Example.ma/page", locale: "en", problem: "slow" });
const lead = (over = {}) => ({ id: "L1", subject: DIAGNOSIS_SUBJECT, message: inquiry.message, createdAt: new Date("2026-11-01T10:00:00Z"), ...over });
const run = (over = {}) => ({ id: "R1", status: "AUDIT_ONLY", evidence: allPass() as unknown, errorCode: "KILL_SWITCH", createdAt: new Date("2026-11-02T10:00:00Z"), ...over });

test("backfillRow: parses the stored message; no audited run or redacted evidence = NOT_ANALYSED without a score", () => {
  assert.equal(backfillRow(lead({ subject: "Contact" }), null), null);
  assert.equal(backfillRow(lead({ message: "free text" }), null), null);
  const none = backfillRow(lead(), null)!;
  assert.deepEqual([none.status, none.siteHost, none.locale, none.source, "score" in none], ["NOT_ANALYSED", "example.ma", "en", "BACKFILL", false]);
  assert.equal(none.submittedAt.toISOString(), "2026-11-01T10:00:00.000Z");
  assert.equal(backfillRow(lead(), run({ evidence: [] }))!.status, "NOT_ANALYSED");
  assert.equal(backfillRow(lead(), run({ status: "RUNNING" }))!.status, "NOT_ANALYSED");
});

test("backfillRow: re-scores stored evidence; BLOCKED runs are UNREADABLE", () => {
  const done = backfillRow(lead(), run())!;
  assert.deepEqual([done.status, (done as { score: number }).score, (done as { aiRunId: string }).aiRunId], ["ANALYSED", 100, "R1"]);
  assert.equal((done as { auditOutcome: unknown }).auditOutcome, null, "the run row does not record the outcome");
  assert.equal(backfillRow(lead(), run({ status: "BLOCKED", evidence: [ev("E_REACHABLE", "fail")] }))!.status, "UNREADABLE");
});

test("backfillWebsiteDiagnoses: dry run writes nothing; apply uses createMany skipDuplicates; idempotent", async () => {
  const calls: unknown[] = [];
  let pending = [{ ...lead(), aiRuns: [run()] }, { ...lead({ id: "L2" }), aiRuns: [] }, { ...lead({ id: "L3", message: "x" }), aiRuns: [] }];
  const db = {
    lead: { findMany: async () => pending },
    websiteDiagnosis: { createMany: async (a: { data: unknown[]; skipDuplicates: boolean }) => { calls.push(a); pending = []; return { count: a.data.length }; } },
  } as never;
  const dry = await backfillWebsiteDiagnoses(db, { apply: false });
  assert.deepEqual([dry.candidates, dry.rows, dry.unparsable, dry.created, calls.length], [3, 2, 1, 0, 0]);
  assert.deepEqual(dry.byStatus, { NOT_ANALYSED: 1, QUEUED: 0, RUNNING: 0, ANALYSED: 1, INSUFFICIENT: 0, UNREADABLE: 0, FAILED: 0 });
  const applied = await backfillWebsiteDiagnoses(db, { apply: true });
  assert.equal(applied.created, 2);
  assert.equal((calls[0] as { skipDuplicates: boolean }).skipDuplicates, true);
  const again = await backfillWebsiteDiagnoses(db, { apply: true });
  assert.deepEqual([again.candidates, again.created, calls.length], [0, 0, 1]);
});

test("admin list item: a score is shown only for ANALYSED rows", () => {
  const base = { id: "D", leadId: "L", siteUrl: "https://x.ma/", siteHost: "x.ma", findings: null, submittedAt: new Date(), analysedAt: null, coverageKnown: null, coverageTotal: null, lead: { fullName: "A", email: "a@x.ma", phone: null, status: "NEW" } };
  assert.equal(toListItem({ ...base, status: "NOT_ANALYSED", score: 0 }).score, null);
  assert.equal(toListItem({ ...base, status: "INSUFFICIENT", score: 40 }).score, null);
  assert.equal(toListItem({ ...base, status: "ANALYSED", score: 72 }).score, 72);
  assert.equal(toListItem({ ...base, status: "WEIRD", score: 72 }).status, "NOT_ANALYSED");
});

test("admin section renders 'Not analysed' for a missing score, never 0/100", () => {
  const src = readFileSync("src/components/admin/website-diagnostics.tsx", "utf8");
  assert.match(src, /x\.score === null \?[\s\S]{0,160}NO_RESULT\.has\(x\.status\) \? "wd\.NOT_ANALYSED" : "wd\.noScore"/);
  assert.match(src, /const NO_RESULT = new Set\(\["NOT_ANALYSED", "QUEUED", "RUNNING", "FAILED"\]\)/);
  assert.doesNotMatch(src, /\?\? 0\}\/100|score \|\| 0/);
  assert.match(src, /href=\{`\/admin\/leads\/\$\{x\.leadId\}`\}/);
});

test("recording never throws (e.g. table or database missing)", async () => {
  await recordDiagnosisSubmission(lead());
});

test("migration SQL is additive: one new table, no drop or change to existing tables", () => {
  const sql = readFileSync("prisma/sql/20261222_website_diagnoses.sql", "utf8").replace(/^--.*$/gm, "");
  assert.match(sql, /CREATE TABLE "website_diagnoses"/);
  assert.doesNotMatch(sql, /\bDROP\b|ALTER TABLE "(?!website_diagnoses")/i);
  assert.match(sql, /BEGIN;[\s\S]*COMMIT;/);
});

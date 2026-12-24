import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { LeadDiagnosisView } from "../src/components/admin/lead-diagnosis-card";
import { cardKind, notifyKey } from "../src/lib/lead-diagnosis-view";
import { toListItem, type DiagnosisListItem } from "../src/lib/website-diagnosis";
import { translate, missingFrench } from "../src/lib/admin-i18n";

// TEST DATA only (fictional site, no real contact).
const base = {
  id: "wd_test", leadId: "lead_test", siteUrl: "https://test.example/", siteHost: "test.example", findings: [{ id: "E_STRUCTURED_DATA", severity: "medium" }],
  submittedAt: new Date("2026-12-24T00:00:00Z"), analysedAt: new Date("2026-12-24T00:00:10Z"),
  lead: { fullName: "TEST", email: "t@test.example", phone: null, status: "TEST" }, notifyStatus: "SENT", scoringVersion: 2, evidence: [],
};
const item = (o: Record<string, unknown>): DiagnosisListItem => toListItem({ ...base, status: "ANALYSED", score: 97, coverageKnown: 16, coverageTotal: 17, resultQuality: "partial", ...o } as never);
const STATES: Record<string, DiagnosisListItem | null> = {
  complete: item({ score: 88, coverageKnown: 17, resultQuality: "complete" }),
  partial: item({}),
  unverifiable: item({ status: "INSUFFICIENT", score: null, coverageKnown: 3, resultQuality: "unverifiable", findings: [] }),
  historical: item({ status: "NOT_ANALYSED", score: null, coverageKnown: null, coverageTotal: null, resultQuality: null, scoringVersion: 1, findings: [], analysedAt: null, notifyStatus: "NONE" }),
  missing: null,
};
const html = (d: DiagnosisListItem | null, lang: "en" | "fr") => renderToStaticMarkup(createElement(LeadDiagnosisView, { d, failed: false, t: (k: string) => translate(lang, k), lang }));

test("card kind for every stored state (display only)", () => {
  for (const [k, d] of Object.entries(STATES)) assert.equal(cardKind(d), k);
  assert.equal(cardKind(item({ status: "UNREADABLE", score: null, resultQuality: null })), "unverifiable");
  assert.equal(cardKind(item({ status: "RUNNING", score: null })), "pending");
  assert.equal(cardKind(item({ status: "FAILED", score: null })), "failed");
  assert.equal(cardKind(item({ status: "ANALYSED", score: 70, resultQuality: null, scoringVersion: 1 })), "complete"); // v1 history: shown as v1
  assert.equal(notifyKey("SENT"), "lv.notify_SENT");
  assert.equal(notifyKey("weird"), "lv.notify_NONE");
});

test("renders every state in EN and FR: score only when measured, partial/unverifiable explained, never 0/100", () => {
  for (const lang of ["en", "fr"] as const) {
    const tr = (k: string) => translate(lang, k);
    const c = html(STATES.complete, lang);
    assert.match(c, /88\/100/); assert.match(c, new RegExp(tr("lv.complete"))); assert.match(c, /17\/17/); assert.match(c, />v2</);
    assert.match(c, new RegExp(tr("lv.notify_SENT")));
    const p = html(STATES.partial, lang);
    assert.match(p, /97\/100/); assert.match(p, /16\/17/); assert.ok(p.includes(tr("lv.partialNote").replace(/'/g, "&#x27;")), "partial note");
    assert.ok(p.includes(lang === "fr" ? "Données structurées" : "Structured data"), "finding label localised");
    const u = html(STATES.unverifiable, lang);
    assert.doesNotMatch(u, /\d\/100/); assert.ok(u.includes(tr("wd.noScore"))); assert.ok(u.includes(tr("lv.unverifiable")));
    const h = html(STATES.historical, lang);
    assert.doesNotMatch(h, /\d\/100/); assert.ok(h.includes(tr("lv.historical").replace(/'/g, "&#x27;")));
    assert.ok(h.includes(tr("lv.notify_NONE")));
    assert.ok(html(null, lang).includes(tr("lv.missing").replace(/'/g, "&#x27;")));
    for (const s of Object.values(STATES)) assert.doesNotMatch(html(s, lang), /t@test\.example/, "no contact data in the card");
  }
  assert.deepEqual(missingFrench().filter((k) => /^(lv|ai)\./.test(k)), []);
});

test("wiring: read-only route; card above the renamed AI panel; raw evidence labelled as not the V3 score", () => {
  const route = readFileSync("src/app/api/admin/leads/[id]/website-diagnosis/route.ts", "utf8");
  assert.match(route, /requireTeam\(\)/);
  assert.doesNotMatch(route, /recoverStale|runDiagnosisJob|processNewDiagnosis|runInboundDiagnosis|auditWebsite|POST/);
  const page = readFileSync("src/app/admin/leads/[id]/page.tsx", "utf8");
  assert.ok(page.indexOf("<LeadDiagnosisCard") < page.indexOf("<DiagnosisPanel"));
  const panel = readFileSync("src/components/admin/diagnosis-panel.tsx", "utf8");
  assert.doesNotMatch(panel, /title="Website diagnosis"|Evidence: \{run/);
  assert.match(panel, /t\("ai\.title"\)/); assert.match(panel, /t\("ai\.rawEvidence"\)/);
  assert.equal(translate("en", "ai.title"), "AI-assisted reply");
});

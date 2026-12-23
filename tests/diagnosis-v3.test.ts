// Diagnosis V3 Phase 1 (scoring version 2): redirects to another site, result quality, scoring rules,
// and the guarantee that prospecting keeps the raw evidence it had before.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registrableDomain, sameSite } from "../src/lib/registrable-domain";
import { auditWebsite } from "../src/lib/website-audit";
import { buildEvidence, gapScore, parsePage, type Evidence, type EvidenceStatus } from "../src/lib/website-audit/checks";
import type { SafeFetch, SafeResponse } from "../src/lib/website-audit/safe-fetch";
import { diagnosisEvidence, HEAVY_HTML_BYTES, priorityFindings, resultQuality, SCORING_VERSION, severityScore } from "../src/lib/website-audit/severity";
import { resultFields } from "../src/lib/website-diagnosis";
import { toPublicResult } from "../src/lib/website-diagnosis-job";
import { RX } from "../src/components/diagnostic-v2/result-copy";

const res = (body: string, over: Partial<SafeResponse> = {}): SafeResponse => ({
  requestedUrl: "https://site.ma/", finalUrl: "https://site.ma/", status: 200,
  headers: { "strict-transport-security": "max-age=1" }, body, bytes: body.length, truncated: false, ms: 200, hops: [], ...over,
});
const text = "<p>" + "Riad traditionnel à Marrakech avec une cour intérieure et une terrasse. ".repeat(10) + "</p>";
const html = (body: string) => `<!doctype html><html lang="fr"><head><title>Riad</title><meta name="description" content="Riad à Marrakech">
<meta name="viewport" content="width=device-width, initial-scale=1"><link rel="canonical" href="https://site.ma/"><meta property="og:title" content="Riad">
<script type="application/ld+json">{}</script></head><body>${body}${text}</body></html>`;
const GOOD = html(`<h1>Riad</h1><img src="a.jpg" alt="Cour"><a href="tel:+212600000000">Appeler</a>`);
const evidenceOf = (p: SafeResponse, httpsProbe = true): Evidence[] => buildEvidence({
  page: p,
  httpProbe: httpsProbe ? res("", { status: 301, finalUrl: "http://site.ma/", headers: { location: "https://site.ma/" } }) : null,
  robotsFound: true, robotsUrl: "https://site.ma/robots.txt", sitemap: { state: "found", url: "https://site.ma/sitemap.xml" },
  fetchedAt: "2026-12-23T00:00:00.000Z",
});
const get = (list: Evidence[], id: string) => list.find((e) => e.id === id)!;
const set = (list: Evidence[], id: string, status: EvidenceStatus) => list.map((e) => (e.id === id ? { ...e, status } : e));

/** A network where "/" ends on `finalUrl` (a redirect) and robots.txt is allow-all. */
const net = (finalUrl: string, body = GOOD): SafeFetch => async (url) =>
  new URL(url).pathname === "/robots.txt" ? res("User-agent: *\nDisallow:", { finalUrl: url })
  : new URL(url).pathname === "/" && url.startsWith("https://") ? res(body, { finalUrl })
  : res("nope", { status: 404, finalUrl: url });

/* ───────────── registrable domains ───────────── */

test("registrable domain: www, subdomains and paths are the same site; another eTLD+1 is not", () => {
  assert.ok(sameSite("https://monsite.ma/", "https://www.monsite.ma/fr"));
  assert.ok(sameSite("https://example.com", "https://shop.example.com/x"));
  assert.ok(sameSite("https://brand.co.uk", "https://www.brand.co.uk"));
  assert.equal(registrableDomain("www.brand.co.ma"), "brand.co.ma");
  assert.ok(!sameSite("https://a.co.uk", "https://b.co.uk"), "public suffix co.uk");
  assert.ok(!sameSite("https://brand.ma", "https://brand.co.ma"));
  assert.ok(!sameSite("https://monsite.com", "https://xoilac-bongdatructiep.io/"), "the measured monsite.com case");
  assert.ok(!sameSite("https://alice.vercel.app", "https://bob.vercel.app"), "private suffixes: separate apps");
  assert.ok(sameSite("http://1.2.3.4/", "https://1.2.3.4/x"));
  assert.ok(!sameSite("http://1.2.3.4/", "http://1.2.3.5/"));
  assert.ok(sameSite("https://xn--mller-kva.de", "https://www.xn--mller-kva.de"), "IDN (punycode)");
  assert.ok(!sameSite("not a url", "https://site.ma"));
});

/* ───────────── redirects to another website ───────────── */

test("a redirect to another website is never scored as the submitted site", async () => {
  let pageSeen = false;
  const a = await auditWebsite("https://monsite.com/", { fetcher: net("https://xoilac-bongdatructiep.io/"), onPage: () => { pageSeen = true; } });
  assert.equal(a.outcome, "OFFSITE_REDIRECT");
  assert.equal(a.gapScore, null);
  assert.equal(a.fitLabel, null);
  assert.equal(pageSeen, false, "the other site's page is not handed to the AI or prospecting");
  assert.deepEqual(a.evidence.map((e) => [e.id, e.status]), [["E_REACHABLE", "unknown"]]);
  assert.match(a.evidence[0].observed, /another website: https:\/\/xoilac-bongdatructiep\.io/);

  const f = resultFields(a, null, new Date());
  assert.equal(f.status, "UNREADABLE");
  assert.equal(f.score, null);
  assert.equal(f.resultQuality, "unverifiable");
  const pub = toPublicResult({ ...f, siteHost: "monsite.com", locale: "fr", evidence: a.evidence });
  assert.equal(pub.score, null);
  assert.equal(pub.redirectHost, "xoilac-bongdatructiep.io");
  assert.deepEqual(pub.checks, [], "none of the other site's checks are shown");
});

test("a same-site redirect (apex to www/fr) is still audited and scored", async () => {
  const a = await auditWebsite("https://site.ma/", { fetcher: net("https://www.site.ma/fr") });
  assert.equal(a.outcome, "COMPLETE");
  assert.ok(resultFields(a, null, new Date()).score! > 0);
});

/* ───────────── prospecting keeps the raw evidence ───────────── */

test("shared engine: H1, HTML size and contact statuses are unchanged for prospecting", () => {
  const two = evidenceOf(res(html(`<h1>A</h1><h1>B</h1><a href="/contact">Contact</a>`) + " ".repeat(600_000)));
  assert.equal(get(two, "E_H1").status, "fail", "raw rule: exactly one H1");
  assert.equal(get(two, "E_H1").value, 2);
  assert.equal(get(two, "E_PAGE_SIZE").status, "pass", "raw rule: only truncation fails");
  assert.ok(get(two, "E_PAGE_SIZE").value! > HEAVY_HTML_BYTES);
  assert.equal(get(two, "E_CONTACT").status, "fail", "a contact-page link is not a contact option for prospecting");
  assert.equal(get(two, "E_CONTACT").linksContactPage, true);
  const bare = two.map((e) => ({ id: e.id, check: e.check, status: e.status, observed: e.observed, sourceUrl: e.sourceUrl, fetchedAt: e.fetchedAt }));
  assert.equal(gapScore(two), gapScore(bare), "the extra fields don't change gapScore");
});

test("a problem-report or feedback form is not a contact form; a real contact form still is", () => {
  const report = `<form action="/contact/govuk/problem_reports" method="post"><textarea name="what"></textarea></form>`;
  assert.ok(!parsePage(report).contactKinds.includes("form"));
  const contact = `<form action="/contact" method="post"><input type="email" name="email"><textarea name="message"></textarea></form>`;
  assert.ok(parsePage(contact).contactKinds.includes("form"));
});

/* ───────────── diagnosis rules (scoring v2) ───────────── */

test("diagnosis view: one or more H1 pass, heavy HTML is an estimated failure, a contact link alone is not measured", () => {
  const d = diagnosisEvidence(evidenceOf(res(html(`<h1>A</h1><h1>B</h1><a href="/contact">Contact</a>`) + " ".repeat(600_000))));
  assert.equal(get(d, "E_H1").status, "pass");
  assert.equal(get(d, "E_PAGE_SIZE").status, "fail");
  assert.match(get(d, "E_PAGE_SIZE").observed, /over 500 KB/);
  assert.equal(get(d, "E_CONTACT").status, "unknown");
  assert.deepEqual(diagnosisEvidence(d), d, "idempotent (reused results are already converted)");
  assert.equal(get(diagnosisEvidence(evidenceOf(res(html("<p>no heading</p>")))), "E_H1").status, "fail");
});

test("HTTPS failure is not counted twice; robots.txt is information only", () => {
  const all = diagnosisEvidence(evidenceOf(res(GOOD)));
  const noHttps = set(set(all, "E_HTTPS", "fail"), "E_HTTP_REDIRECT", "fail");
  const onlyHttps = set(all, "E_HTTPS", "fail");
  assert.equal(severityScore(noHttps).score, severityScore(onlyHttps).score, "the redirect adds no second penalty");
  assert.ok(!priorityFindings(noHttps).some((f) => f.id === "E_HTTP_REDIRECT"));
  const noRobots = set(all, "E_ROBOTS", "fail");
  assert.equal(severityScore(noRobots).score, 100);
  assert.ok(!priorityFindings(noRobots).some((f) => f.id === "E_ROBOTS"));
});

test("result quality: complete, partial (conditional on measured checks) and unverifiable", () => {
  const all = diagnosisEvidence(evidenceOf(res(GOOD)));
  assert.equal(resultQuality(all, severityScore(all).score), "complete");
  const noImages = diagnosisEvidence(evidenceOf(res(html(`<h1>Riad</h1><a href="tel:+212600000000">x</a>`))));
  assert.equal(get(noImages, "E_IMAGE_ALT").na, true);
  assert.equal(resultQuality(noImages, severityScore(noImages).score), "complete", "a check that doesn't apply is not missing");
  const unknown = set(all, "E_SITEMAP", "unknown");
  const s = severityScore(unknown);
  assert.equal(resultQuality(unknown, s.score), "partial");
  assert.equal(s.coverage.known, s.coverage.total - 1);
  assert.equal(resultQuality(all, null), "unverifiable");
  const f = resultFields({ outcome: "COMPLETE", evidence: evidenceOf(res(GOOD)) }, null, new Date());
  assert.equal(f.scoringVersion, SCORING_VERSION);
  assert.equal(f.resultQuality, "complete");
});

test("historical rows keep their score and read as scoring version 1", () => {
  const base = { siteHost: "site.ma", locale: "fr", score: 88, coverageKnown: 18, coverageTotal: 18, findings: [], evidence: [], auditOutcome: "COMPLETE", analysedAt: new Date() };
  const old = toPublicResult({ ...base, status: "ANALYSED" });
  assert.equal(old.score, 88);
  assert.equal(old.scoringVersion, 1);
  assert.equal(old.quality, null);
  const job = readFileSync("src/lib/website-diagnosis-job.ts", "utf8");
  assert.match(job, /scoringVersion: SCORING_VERSION, analysedAt: \{ gte/, "only results scored with the current rules are reused");
  assert.match(readFileSync("prisma/sql/20261224_website_diagnoses_scoring_v2.sql", "utf8"), /ADD COLUMN "scoring_version" INTEGER NOT NULL DEFAULT 1/);
});

/* ───────────── copy ───────────── */

test("copy: priority heading follows the count; partial score is explicit; heuristics are worded as estimates", () => {
  assert.equal(RX.fr.topTitle(1), "Le point prioritaire");
  assert.equal(RX.fr.topTitle(2), "Les 2 points prioritaires");
  assert.equal(RX.en.topTitle(1), "Top priority");
  assert.equal(RX.en.topTitle(3), "Top 3 priorities");
  assert.equal(RX.ar.topTitle(2), "أهم أولويتين");
  for (const l of ["fr", "en", "ar"] as const) {
    const c = RX[l];
    assert.match(c.quality.partial(15, 17), /15/);
    assert.match(c.quality.partial(15, 17), /17/);
    assert.match(c.quality.partial(15, 17), /2/, "states how many criteria are not included");
    assert.match(c.offsiteText("other.io"), /other\.io/);
    assert.ok(c.tags.heuristic && c.tags.info && c.tags.na);
  }
  assert.match(RX.fr.quality.partial(16, 17), /Le critère non mesuré n'est pas inclus/, "singular in French");
  assert.match(RX.en.quality.partial(16, 17), /The unmeasured criterion is not included/, "singular in English");
  assert.equal(RX.en.checks.E_RESPONSE_TIME.label, "Server response (one sample)");
  assert.equal(RX.fr.checks.E_RESPONSE_TIME.label, "Réponse du serveur (une mesure)");
  assert.match(RX.fr.checks.E_PAGE_SIZE.impact, /pas une preuve/);
  assert.match(RX.en.checks.E_PAGE_SIZE.impact, /not proof/);
});

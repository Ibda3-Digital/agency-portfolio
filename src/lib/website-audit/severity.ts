/**
 * Severity-weighted website score, built only from measured evidence (see buildEvidence).
 * Higher is better (100 = every check with a known answer passed). Checks that could not be measured
 * ("unknown") are left out of both sides and reported as coverage, never counted as a failure.
 * gapScore in checks.ts is unchanged: it still drives prospect qualification.
 */
import { hasEnoughContentEvidence, type Evidence } from "./checks";

/**
 * Version of the rules below, stored with every diagnosis. Scores are never recomputed: a row keeps the
 * version it was scored with. 1 = launch rules (2026-12-23). 2 = V3 accuracy: robots.txt not scored,
 * http redirect not scored when HTTPS fails, lighter structured data / HTML size / server response, H1 >= 1.
 */
export const SCORING_VERSION = 2;

export type Severity = "critical" | "high" | "medium" | "low";

const WEIGHT: Record<Severity, number> = { critical: 5, high: 3, medium: 2, low: 1 };

/** Every check buildEvidence can emit. An id missing here counts as "low". */
export const CHECK_SEVERITY: Record<string, Severity> = {
  E_REACHABLE: "critical",
  E_HTTPS: "critical",
  E_VIEWPORT: "critical",
  E_CONTACT: "high",
  E_TITLE: "high",
  E_DESCRIPTION: "high",
  E_HTTP_REDIRECT: "high",
  E_RESPONSE_TIME: "medium",
  E_H1: "medium",
  E_PAGE_SIZE: "low",
  E_HSTS: "medium",
  E_CANONICAL: "medium",
  E_SITEMAP: "medium",
  E_STRUCTURED_DATA: "low",
  E_LANG: "low",
  E_IMAGE_ALT: "low",
  E_ROBOTS: "low",
  E_OPEN_GRAPH: "low",
};

export const severityOf = (id: string): Severity => CHECK_SEVERITY[id] ?? "low";

/** Shown for information, never scored nor a priority: a missing robots.txt means "allow everything". */
export const NOT_SCORED = new Set(["E_ROBOTS"]);

/** Pattern-based or single-sample checks: an estimate, not a verified fact. All others are verified. */
export const HEURISTIC_CHECKS = new Set(["E_CONTACT", "E_IMAGE_ALT", "E_RESPONSE_TIME", "E_PAGE_SIZE"]);
export const checkKind = (id: string): "verified" | "heuristic" => (HEURISTIC_CHECKS.has(id) ? "heuristic" : "verified");

/** Is this check part of the score for this page? The http redirect is the same issue as HTTPS when HTTPS fails. */
export function scored(e: Evidence, all: Evidence[]): boolean {
  if (NOT_SCORED.has(e.id)) return false;
  if (e.id === "E_HTTP_REDIRECT" && all.some((x) => x.id === "E_HTTPS" && x.status === "fail")) return false;
  return true;
}

/** Heuristic only: HTML (not images or scripts) above this is heavy, which is not proof of a slow page. */
export const HEAVY_HTML_BYTES = 500_000;

/**
 * The diagnosis view of the shared evidence (scoring version 2). Prospecting keeps the raw evidence:
 * these rules live here so its gapScore, findings and outreach drafts don't change.
 *  - E_H1: one or more H1 passes (several H1s are valid HTML).
 *  - E_PAGE_SIZE: over 500 KB of HTML fails, as an estimate.
 *  - E_CONTACT: nothing on the page but a link to the contact page is "not measured", not "missing".
 */
export function diagnosisEvidence(evidence: Evidence[]): Evidence[] {
  return evidence.map((e) => {
    if (e.id === "E_H1" && typeof e.value === "number" && e.value >= 1) return { ...e, status: "pass" };
    if (e.id === "E_PAGE_SIZE" && e.status === "pass" && typeof e.value === "number" && e.value > HEAVY_HTML_BYTES) {
      return { ...e, status: "fail", observed: `${e.observed} (over ${HEAVY_HTML_BYTES / 1000} KB)` };
    }
    if (e.id === "E_CONTACT" && e.status === "fail" && e.linksContactPage) {
      return { ...e, status: "unknown", observed: "None on this page; it links to a contact page, which was not read" };
    }
    return e;
  });
}

export type ResultQuality = "complete" | "partial" | "unverifiable";

/**
 * complete: every scored check was measured (or doesn't apply). partial: a score exists but rests only on the
 * checks that were measured. unverifiable: no score at all.
 */
export function resultQuality(evidence: Evidence[], score: number | null): ResultQuality {
  if (score === null) return "unverifiable";
  return evidence.some((e) => scored(e, evidence) && e.status === "unknown" && !e.na) ? "partial" : "complete";
}

/** What to do about a failed check. Fixed wording: no measurement is implied beyond the check itself. */
export const CHECK_ACTION: Record<string, string> = {
  E_REACHABLE: "Make the home page answer with a normal page (HTTP 200).",
  E_HTTPS: "Serve the site over HTTPS with a valid certificate.",
  E_VIEWPORT: "Add a mobile viewport meta tag (width=device-width). Only the tag is checked; mobile usability is not tested.",
  E_CONTACT: "Add a visible contact link, phone, WhatsApp or form on the home page.",
  E_TITLE: "Give the page a descriptive <title>.",
  E_DESCRIPTION: "Add a meta description that summarises the business.",
  E_HTTP_REDIRECT: "Redirect plain http:// to https:// permanently.",
  E_RESPONSE_TIME: "Investigate the slow server response (one sample above 3 s).",
  E_H1: "Add a main heading (H1) to the page.",
  E_PAGE_SIZE: "Check whether the home page HTML can be lighter (over 500 KB; an estimate, not a speed measurement).",
  E_HSTS: "Send the Strict-Transport-Security header.",
  E_CANONICAL: "Add a canonical link to the page.",
  E_SITEMAP: "Publish a sitemap.xml and reference it in robots.txt.",
  E_STRUCTURED_DATA: "Add structured data (schema.org) describing the business.",
  E_LANG: "Declare the page language with the lang attribute.",
  E_IMAGE_ALT: "Add alt text to the images that lack it.",
  E_ROBOTS: "Publish a robots.txt file.",
  E_OPEN_GRAPH: "Add Open Graph tags for link previews on social networks.",
};

export type Coverage = { known: number; total: number };
export type ScoreResult = { score: number | null; coverage: Coverage };
export type PriorityFinding = { id: string; severity: Severity };

export function coverageOf(evidence: Evidence[]): Coverage {
  // Only checks that count toward the score: information-only and not-applicable checks are left out of both sides.
  const counted = evidence.filter((e) => scored(e, evidence) && !e.na);
  return { known: counted.filter((e) => e.status !== "unknown").length, total: counted.length };
}

/** null when the page itself gave too little evidence (same gate as the AI draft): never a fake 0/100. */
export function severityScore(evidence: Evidence[]): ScoreResult {
  const coverage = coverageOf(evidence);
  if (!hasEnoughContentEvidence(evidence)) return { score: null, coverage };
  let max = 0;
  let got = 0;
  for (const e of evidence) {
    if (e.status === "unknown" || !scored(e, evidence)) continue;
    const w = WEIGHT[severityOf(e.id)];
    max += w;
    if (e.status === "pass") got += w;
  }
  return { score: max === 0 ? null : Math.round((100 * got) / max), coverage };
}

/** The n most severe failed checks, in buildEvidence order within a severity. Only failures, never guesses. */
export function priorityFindings(evidence: Evidence[], n = 3): PriorityFinding[] {
  return evidence
    .map((e, i) => ({ e, i }))
    .filter(({ e }) => e.status === "fail" && scored(e, evidence))
    .sort((a, b) => WEIGHT[severityOf(b.e.id)] - WEIGHT[severityOf(a.e.id)] || a.i - b.i)
    .slice(0, n)
    .map(({ e }) => ({ id: e.id, severity: severityOf(e.id) }));
}

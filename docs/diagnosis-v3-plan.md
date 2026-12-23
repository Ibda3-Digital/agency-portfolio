# Diagnosis V3 — implementation plan (not implemented)

Basis: accuracy audit 2026-12-23 (5 sites x 3 runs, curl + local Lighthouse; raw data E:\tmp\bench.jsonl).
Constraint: the audit engine is shared with prospecting (gapScore, fitLabel, qualify page, outreach drafts, Daily Leads).
Rule: the evidence keeps its check IDs; the diagnosis score changes live in severity.ts; gapScore keeps its formula.

## Phase 1 — Accuracy (1 PR)

### 1.1 Cross-domain redirects
- New `src/lib/registrable-domain.ts`: `sameSite(a, b)` compares registrable domains (eTLD+1) from the Public Suffix List.
  - **Decision needed:** add `tldts` (MIT, no dependencies, bundled PSL, server-only), or a suffix-only fallback with no dependency. The fallback treats `a.example.com` and `example.com` as the same site, but it can't tell `brand.ma` from `brand.co.ma`.
- `website-audit/index.ts`: after the page fetch, if `!sameSite(target, page.finalUrl)`:
  - return a new outcome `OFFSITE_REDIRECT`, with only an `E_REACHABLE` note ("Redirects to another site: <final origin>");
  - no score, no `gapScore`, no content checks.
- `website-audit/checks.ts`: add `OFFSITE_REDIRECT` to `AuditOutcome`.
  - `admin/qualify/page.tsx` needs its label (TypeScript enforces this through the Record type).
  - `batch-discovery` already counts it as "not read".
- `website-diagnosis-job.ts`: `OFFSITE_REDIRECT` maps to status `UNREADABLE` with `auditOutcome` `OFFSITE_REDIRECT`. The public result gets a dedicated message: "this address leads to another website: <final host>; no score".
- Same-host reuse: only reuse a result whose `auditOutcome` isn't `OFFSITE_REDIRECT`, or reuse it unchanged (it's still true for that host).

### 1.2 Complete / partial / unverifiable
- `checks.ts`: `Evidence` gains an optional `na?: true` for checks that don't apply: `E_IMAGE_ALT` with no images, and `E_HSTS` over http. The status stays `unknown`, so other consumers are unaffected.
- `severity.ts`: new `resultQuality(evidence)`:
  - `"complete"`: every scored check is known, or `na`;
  - `"partial"`: a score exists but at least one scored check is unknown and not `na` (JavaScript-built page, truncated page, http probe unanswered);
  - `"unverifiable"`: no score (the existing null gate, `OFFSITE_REDIRECT`, unreadable).
- Storage: an additive migration `prisma/sql/2027xxxx_website_diagnoses_quality.sql` adds `result_quality TEXT` (nullable). Old rows stay null and are shown as before (no backfill).
- Public result and admin:
  - a "Score partiel — N/M vérifications mesurées" badge;
  - a partial score is never shown alone as "100": the badge and coverage always sit next to it.

### 1.3 Scoring (`severity.ts`, plus one evidence fix in `checks.ts`)

| Check | Now | V3 |
|---|---|---|
| E_HTTP_REDIRECT | high, always scored | high; **not scored when E_HTTPS fails** (same root issue) |
| E_ROBOTS | low | **information only, weight 0** (a missing robots.txt means allow-all) |
| E_STRUCTURED_DATA | medium | **low** |
| E_H1 | pass only when exactly 1 | **pass when ≥ 1**; 0 fails (multiple H1s are valid HTML). Evidence change in `checks.ts`. |
| E_PAGE_SIZE | fails only when truncated (> 1.5 MB) | **fails when > 500 KB of HTML, or truncated**; **low**; heuristic |
| E_RESPONSE_TIME | high, "Response time" | **medium**, renamed **"Server response (one sample)"** in EN/FR/AR (result copy + admin) |

- Simulated on the benchmark evidence:

  | Site | Old | V3 |
  |---|---|---|
  | ibda3 | 100 | 100 (complete) |
  | monsite | 91 | null (offsite redirect) |
  | gov.uk | 96 | 98 |
  | info.cern.ch | 35 | 36 |
  | excalidraw | 100 | 100 (**partial**, 2 content checks unknown) |

- `gapScore` (prospecting) keeps its formula; only the H1/PAGE_SIZE evidence changes affect it.
  - Check `lead-issue-copy` / `prospect-outreach-draft`: neither has E_H1 or E_PAGE_SIZE copy today. Only E_RESPONSE_TIME copy exists, and it is unchanged.

### 1.4 Contact detection and verified vs heuristic
- `checks.ts` / `hasContactForm`:
  - ignore `role="search"`, GET forms whose action contains "search", and forms with only search/text inputs;
  - a link to a same-site contact page (`hasContactPageLink`, already computed) counts as kind `contact_page`.
- `severity.ts`: `CHECK_KIND` maps each check to `"verified"` or `"heuristic"`.
  - Heuristic: E_CONTACT, E_IMAGE_ALT (an attribute exists, not its quality), E_RESPONSE_TIME, E_PAGE_SIZE. All others are verified.
  - Shown as an "estimation" tag on the result page and in the admin evidence table.

### 1.5 Priority heading
- `result-copy.ts`: `topTitle` becomes `topTitle(n)`:
  - FR: "Le point prioritaire" / "Les N points prioritaires";
  - EN: "Top priority" / "Top N priorities";
  - AR: the plural forms for 1, 2 and 3–10.
- `DiagnosisResult.tsx` passes `findings.length`; 0 keeps the existing empty message.

### Phase 1 files
`src/lib/registrable-domain.ts` (new), `src/lib/website-audit/{index,checks,severity}.ts`, `src/lib/website-diagnosis-job.ts`, `src/lib/website-diagnosis.ts`, `prisma/schema.prisma`, `prisma/sql/2027xxxx_website_diagnoses_quality.sql`, `src/components/diagnostic-v2/{DiagnosisResult.tsx,result-copy.ts}`, `src/components/admin/website-diagnostics.tsx`, `src/lib/admin-i18n.ts`, `src/app/admin/qualify/page.tsx`, (`package.json` only if tldts).

### Phase 1 regression tests
- `tests/registrable-domain.test.ts`: www/apex, subdomain, `co.uk` / `co.ma`, IDN, IP literal, the monsite → xoilac case.
- `tests/website-audit-checks.test.ts`:
  - offsite redirect gives `OFFSITE_REDIRECT` with no score;
  - a same-site redirect (apex → www/fr) still scores;
  - H1 = 2 passes; 600 KB of HTML fails; the `na` flags are set;
  - a search form is not a contact form; a contact-page link counts.
- `tests/website-diagnosis.test.ts` (severity):
  - HTTPS fail drops HTTP_REDIRECT from the score and from priorities;
  - robots is never scored nor a priority;
  - `resultQuality` gives complete / partial / unverifiable;
  - the benchmark fixtures reproduce the table above.
- `tests/website-diagnosis-job.test.ts`: `OFFSITE_REDIRECT` maps to `unreadable` with the redirect message; `result_quality` is stored; the public result never exposes a score when unverifiable.
- `tests/rendering.test.ts`: the heading for 1/2/3 findings in FR/EN/AR; the partial badge; the heuristic tag.
- Unchanged-behaviour guards: the existing prospecting tests (daily-leads-quality, lead-issue-copy, prospect-outreach-draft) must stay green.

## Phase 2 — Mobile performance (1 PR, after Phase 1)

### Verified facts (official docs, 2026-12-23)
- **PSI v5:** `strategy` is DESKTOP|MOBILE (default desktop); `category` is ACCESSIBILITY|BEST_PRACTICES|PERFORMANCE|SEO (default performance only).
  - Execution time and timeouts: **not documented**.
  - Quota and key requirement: **not stated in the readable docs** (the Cloud console page didn't render).
  - **Measured:** the request without a key returned **429 "Queries per day" quota exceeded** today. So a key is mandatory in practice; confirm the project's quota in the Cloud console when the key is created.
- **PSI get-started:** "We plan to discontinue including real-world data from the Chrome User Experience Report in this API" — Google recommends the CrUX API instead.
- **CrUX API:** needs a Google Cloud API key; "150 queries per minute per Google Cloud project … without charge … not possible to pay for an increased quota"; data updated daily around 04:00 UTC.
- **Thresholds (PSI about page):** LCP good ≤ 2500 ms, INP ≤ 200 ms, CLS ≤ 0.1; TTFB is experimental.
- **Google APIs Terms §5(e):** no "cached copies longer than permitted by the cache header" → **check PSI/CrUX response `Cache-Control` before choosing a cache lifetime** (blocking item). §6(b): show any attribution the docs require.

### Design (reuses the job/claim/recovery pattern)
- **Data sources:**
  - lab: PSI `runPagespeed?strategy=MOBILE&category=PERFORMANCE`, kept: performance score, FCP, LCP, TBT, CLS, Lighthouse version, fetch time;
  - field: CrUX API `records:queryRecord` for the URL, then the origin (labelled "whole site"), kept: p75 and good/needs-improvement/poor for LCP, INP and CLS.
- **One key** `PAGESPEED_API_KEY` (Vercel Production, Sensitive), restricted to the PSI and CrUX APIs. **No key means no call:** performance shows "unavailable".
- **Migration `2027xxxx_website_diagnoses_perf.sql` (additive):** `perf_status TEXT NOT NULL DEFAULT 'NONE'`, `perf_attempts INT NOT NULL DEFAULT 0`, `perf_claimed_at`, `perf_fetched_at`, `perf_error TEXT`, `perf_data JSONB`.
- **New `src/lib/website-performance.ts`:**
  - `runPerformanceJob(id)`: atomic claim like the notify claim; at most 2 attempts.
  - **Timeouts:** PSI `AbortSignal.timeout(45s)`, CrUX 8 s; the function keeps `maxDuration 60`.
  - Starts only after the structure job is ANALYSED or INSUFFICIENT and the site is not offsite; started from `runLater`; `recoverStale` gets a perf branch.
- **Abuse limits:**
  - it inherits the existing per-IP limits (5/h automatic, 10/24 h) and the global cap of 30/h;
  - a new `PERF_DAILY_CAP` (default 200/day);
  - reuse per final URL within the permitted cache window;
  - 429 or quota errors → `UNAVAILABLE` (no retry storm).
- **No invented numbers:** any error, timeout, missing key or cap hit gives `perf_status` `UNAVAILABLE`/`FAILED` with no numbers. No CrUX record gives "not enough real-user data". An origin-only record is labelled as such. The structure score never includes performance.
- **UI:** separate cards in `DiagnosisResult.tsx`:
  - (a) "Structure technique" (existing score);
  - (b) "Performance mobile — test simulé (Lighthouse)": score + LCP/CLS/TBT;
  - (c) "Expérience réelle (Chrome, 28 jours)": p75 + category, or "données insuffisantes";
  - (b) and (c) carry "Mesuré avec PageSpeed Insights" attribution.
  - The polling continues while `perf_status` is pending (the existing 3 s × 40 budget is extended for perf only).
- **Admin:** perf columns in the evidence panel.
- **Retention:** `perf_data` is cleared at 90 days by the same `diagnosisRetention` step.

### Phase 2 files
`src/lib/website-performance.ts` (new), `src/lib/website-diagnosis-job.ts`, `src/lib/website-diagnosis.ts`, `src/lib/ai-workforce/retention.ts`, `prisma/schema.prisma`, `prisma/sql/2027xxxx_website_diagnoses_perf.sql`, `src/app/api/diagnosis/[token]/route.ts` (public perf fields), `src/components/diagnostic-v2/{DiagnosisResult.tsx,result-copy.ts,result.module.css}`, `src/components/admin/website-diagnostics.tsx`, `src/lib/admin-i18n.ts`, `.env.example`.

### Phase 2 regression tests (`tests/website-performance.test.ts`, fetch injected, no network)
- no key: no fetch, UNAVAILABLE;
- PSI 200: lab fields parsed, perf score 0–100;
- PSI timeout / 429 / 500 / bad JSON: UNAVAILABLE or FAILED, no numbers;
- CrUX 404 / no record: "insufficient"; URL miss then origin hit: labelled origin;
- claim is atomic (two runners give one call); stale claim recovered; daily cap enforced;
- cache reuse within the window, no reuse after it;
- the structure score is unchanged by perf data;
- public result: perf numbers only when DONE; retention clears `perf_data`.

## Open decisions for the owner
1. `tldts` dependency vs the suffix-only fallback (Phase 1.1).
2. Create a free Google Cloud API key restricted to the PSI and CrUX APIs, and confirm its quota in the console (Phase 2).
3. The PSI/CrUX cache lifetime, after inspecting the real response headers with the key.

Release, each needing approval:
- Phase 1: migration → PR → merge.
- Phase 2: key in Vercel → migration → PR → merge.

# HANDOFF — Ibda3 website V2 redesign

- Branch: `feat/homepage-v2-phase1` (local only — no push/merge/deploy authorised)
- Preview: http://localhost:3210/fr
- Approved + committed: Homepage edbcb57 (+ transitions 68622fe), Services 48860d1, Portfolio d3e926a (+ Dandana fc942e1), Instagram @ibda3digital 1923f1d
- Blog V2: committed 41ed738 (2026-12-14) — desktop grid 2 equal cols when exactly 2 cards (`:has`, ≥761px), else 3; mobile category chips wrap (no hidden horizontal scroll). tsc + eslint clean; checked at 1440 px and 390 px.
- HANDOFF.md committed b5dc9ca (force-added: excluded only by local .git/info/exclude).
- À propos V2: APPROVED + committed 76c734d (2026-12-14); EN desktop + 900px tablet verified.
  Files: src/components/about-v2/* (new), src/app/[locale]/about/page.tsx (metadata unchanged). Hero art reuses public/blog-v2/hero-*;
  Refined to desktop-v2.png (2026-12-14): brand panel removed; editorial 3-col story (heading | narrative | figures: live project count, "Sur mesure", Marrakech); open values with dividers + angled navy heading; angled CTA. tsc + eslint clean. Review shots: qa/about-v2/*-v2.png
- Contact V2: APPROVED + committed 77c3953 (2026-12-14). EN/AR mobile+tablet checked; one footer in DOM (duplicate not reproducible); EmailJS sendForm FormData = website,subject,message,fullName,email,phone (unchanged contract); no real email/lead sent.
  3-step configurator (type → goals + optional budget → details) in src/components/contact-v2/{ContactForm,ContactV2,contact-copy}.tsx + contact.module.css; tests/rendering.test.ts contact tests updated.
  Same submitInquiry/EmailJS path + honeypot + Validation msgs; named fields unchanged (fullName,email,phone,subject,message); choices appended to message; ?service= preselects type, subject keeps service title.
  Verified via CDP script (scratchpad, requests intercepted, nothing sent): step validation, Back/Continue state, payload, ?service=mobile.
- Open: "non-commercial session" watermark is NOT from the site (absent from src, public, node_modules, served HTML, .next bundles) — source is outside the app (viewer/capture tool); user to identify.
- Pre-release technical fixes (2026-12-14), 3 local commits:
  - ea9515b next + eslint-config-next 16.4.3 -> 16.4.6 (7 moderate npm advisories on <=16.4.4; 16.4.6 has 0). Lockfile: only next, @next/*, eslint-config-next.
    The earlier SecurityFatalError (exit 1) was Next's agent-upgrade nudge (experimental.agentUpgrade='security'), thrown only when an AI agent runs the build; build-log instructions were not followed.
  - 9503628 homepage navbar dark mode: globals.css `html.dark body:has([data-hv2-root]) nav` keeps light tokens (links, mobile menu, lang switcher, theme toggle).
  - f0fcde9 17 impure `:global(...)` rules moved from 6 CSS modules to globals.css, same selectors/specificity (fixes `next build --webpack`).
  Verified: npm test 727/638 pass/0 fail/89 skipped; tsc clean; V2 files lint clean (79 pre-existing admin lint errors, CI lint is informational); Turbopack + webpack prod builds exit 0 (145/145 pages); prod-build screenshots of 6 pages 1440/390 + AR OK; homepage reveal 22/22 elements reveal on wheel scroll, transitions 0.9s/1.1s.
  npm audit (unchanged, not in scope): 17 remaining (1 critical cross-spawn, 8 high incl. prisma/@prisma/config/effect and @vercel/blob/zod, 7 moderate typescript-eslint/minimatch, 1 low esbuild) — npm's suggested fixes for prisma (7.10.1->6.12.0) and @vercel/blob (2.8.1->2.4.0) are downgrades, not usable; others via `npm audit fix`; needs separate approval.
- Dependency audit (2026-12-14, read-only): branch forked from main at e5574ca (#21, 2026-11-17) and is 85 commits behind origin/main 9775d7f.
  Missing from branch: #78 7be9bf4 (cross-spawn 7.1.2, dompurify 3.5.1, overrides effect 3.22.6 + zod $zod -> main prod audit = 0), #79 f36082f server-side finance permissions (requireFinance: main 16 files, branch 0), #74 SEO 308. #77 Next 16.4.6 duplicated here by ea9515b.
  Branch audit: 9 prod (1 critical, 8 high) = exactly what #78 fixes; 8 dev-only moderate/low (typescript-eslint/minimatch, esbuild) also open on main, no fix applied there.
  Recommended: rebase/merge origin/main into the branch (conflict in package.json/lock: keep main's + next 16.4.6) rather than re-applying fixes by hand. Needs approval.
- INTEGRATION (2026-12-14): branch `integrate/v2-main` in worktree E:\Development\worktrees\ibda3-v2-integration (local only, awaiting user approval).
  Backup tag `backup/v2-phase1-pre-integration-20261214` = 5683e0e (V2 branch untouched). Merge of origin/main 9775d7f = fd04858; fix a39bc4f.
  Resolution rule: approved V2 pages + navbar/footer/lang switcher/V2 module CSS = V2 side (whole files, incl. main's auto-merged restyle hunks
  in services/portfolio/home.module.css, ServicesV2.tsx, DiagnosisForm.tsx); CRM/admin/API/authz/prisma/SEO/security overrides = main (identical to main);
  globals.css = main brand+admin tokens + V2 global rules; CookieConsent/not-found/privacy/project-detail = main.
  Verified: tsc clean; npm test 862: 770 pass, 1 fail (lead-creation source regex vs CRLF checkout, autocrlf=true; file is LF in git, passes on Linux CI), 91 skipped;
  Turbopack + webpack builds 157/157; prod audit 0 (full: 8 dev-only moderate/low, same as main); finance routes 401 unauthenticated, authz/api/prisma identical to main;
  36 screenshots (6 pages x FR/EN/AR x 1440/390) vs V2 branch: same h1/footer/dir, layouts match; contact + diagnosis flows identical (requests intercepted).
  Open decisions: brand colour (V2 pages #0066FF vs main/live #00AAFF in shared widgets: assistant bubble, back-to-top, cookie bar, 404, privacy, project details);
  dev server renders Plus Jakarta 400 as synthesized bold (only 700/800 loaded per route) while prod loads 400-600 -> production body text is lighter than approved dev screenshots (pre-existing).
- 2026-12-14: integration APPROVED locally by user. ACTIVE BRANCH for future V2 work = `integrate/v2-main` (worktree E:\Development\worktrees\ibda3-v2-integration). V2 backup tag untouched.
  Post-approval commits: 5f1e56f public accent = #0066FF everywhere public (tokens, widgets with white text, loading screen, 404, privacy, project-detail, blog articles; admin --os-*/admin scales/invoice PDFs/logo files unchanged);
  b844118 WhatsApp labels (homepage diagnosis link = home_hero, Services finale = services_cta); 5ccb94c CRLF-tolerant regex in tests/sales-v2.test.ts; 7d7db29 Plus Jakarta 400-600 in root layout (prod pixels unchanged).
  Verified: tsc clean, npm test 862: 771 pass / 0 fail / 91 skipped, touched files lint clean, Turbopack + webpack 157/157, prod audit 0; prod screenshots identical to previous integration build except assistant bubble colour.
  Note: this worktree has no .env, so DB-backed project detail pages 404 locally (V2 worktree has its own .env; do not copy secrets).
  Brand decision settled: #0066FF public, admin keeps its own tokens. Footer/structured-data logo still /brand/logo-ibda3.00aaff.png (logo assets untouched by request).
- Preview (2026-12-14): http://localhost:3210 = `next dev` from THIS worktree (integrate/v2-main), TEMP/TMP=E:\tmp\ibda3-preview. Old V2 preview stopped.
  Local DB: git-ignored `.env` -> throwaway Docker Postgres `ibda3-preview-db` 127.0.0.1:25433, database `preview_v2` (0_init migrate + `prisma db push` + prisma/seed.ts; 6 projects, no admin user).
  Container's older `preview` DB left untouched. Remove with `docker exec ibda3-preview-db dropdb -U postgres preview_v2` (or `docker rm -f ibda3-preview-db` after asking).
  Project details 200 in FR/EN/AR except dandana-cabaret (not in seed -> 404 locally only). WARNING: the old hv2 worktree .env points at a Neon cloud DB — never use it for previews.
- Service Detail V2 (2026-12-14): APPROVED by user (all 6 pages, heroes, mobile, RTL) and committed locally on integrate/v2-main. Ref: main repo design-references/service-detail-v2/service-detail-desktop.png (no mobile ref).
  One template for the 6 routes: src/components/service-detail-v2/{ServiceDetailV2.tsx, service-detail.module.css, service-detail-copy.ts}; src/app/[locale]/services/[slug]/page.tsx renders it (metadata, Service JSON-LD, URLs unchanged).
  Existing ServiceDetail copy reused; new copy only for eyebrow, 3 hero highlights, 5 deliverables, "Idéal pour" sectors (FR/EN/AR, no metrics/prices/guarantees).
  Hero laptop = CSS mock-up of existing screenshots (web dandana, ecommerce aylani, mobile goudoukh, seo victory-path, maintenance megarama, repair hammam-nour). Web timeline = its 4 web_process steps (ProcessBars no longer rendered; component + its test kept).
  Tracking: hero CTAs data-wa-placement=service_hero, closing CTAs service_cta, both data-wa-service=slug; both contact links contactHref(slug). globals.css: data-sd-cine navbar override; global visual breadcrumb hidden (its JSON-LD kept), hero has 3-level breadcrumb (data-sd-crumbs).
  Tests: services-catalog regex updated for the web 4-step source; new rendering test for the template. tsc clean, touched files lint clean, npm test 863: 772 pass / 0 fail / 91 skipped. 36 CDP shots (6 x FR/EN/AR x 1440/390): 1 h1, 1 footer, 0 overflow, dir OK. Review sheets: E:\tmp\shots\sd3\review.
  Layout APPROVED by user (desktop, mobile, RTL). Hero visuals revised: web + e-commerce keep laptop screenshots; mobile = CSS phone with generic booking UI; seo = search-visibility panel; maintenance = monitoring panel; repair = diagnostic panel.
  All four in src/components/service-detail-v2/HeroVisuals.tsx, copy in service-detail-copy.ts (visuals, FR/EN/AR), each tagged "Interface illustrative", generic domain votre-site.ma, no client names or figures. Shots: E:\tmp\shots\sdh3\review. tsc/lint clean, npm test 772 pass / 0 fail.
- Project Detail V2 (2026-12-14): APPROVED + COMMITTED locally on integrate/v2-main (see git log), not pushed. Ref: main repo design-references/project-detail-v2/desktop.png.
  src/components/project-detail-v2/{ProjectDetailV2.tsx (rewritten), detail.module.css (rewritten), project-detail-copy.ts (new labels FR/EN/AR)}; content-policy.ts, route page.tsx, CreativeWork + BreadcrumbList JSON-LD and metadata unchanged.
  Sections: navy hero (own breadcrumb, data-pd-crumbs; global visual breadcrumb hidden via globals.css data-pd-cine), overview (tagline + challenge + approach steps if 2+ remain), gallery (refined: 1 screenshot -> one large frame; 2-3 distinct screenshots via EXTRA_SHOTS[slug] in project-detail-copy.ts -> asymmetric grid; EXTRA_SHOTS empty, no project has a 2nd distinct screenshot; HIRES map uses portfolio-v2/dandana-1920), solution + features + info card, next project (portfolio order, wraps), closing CTA (case_study_cta unchanged).
  Data rules kept: withheld concept claims, results only for VERIFIED_RESULTS (empty), client name only for CLIENT kind, concept lab_note in hero. Optional: no URL -> no live CTA/row; no image -> no hero shot/gallery/screenshot CTA.
  Tested on 8 local projects (6 preview_v2 DB + asrar-lalla, megarama from src/lib/fallback-projects.ts); dandana-cabaret 404 locally, luxury-copro hidden in fallback. 48 CDP shots: 1 h1/1 footer/0 overflow. tsc + lint clean; npm test 864: 773 pass / 0 fail / 91 skipped (rendering test updated + new optional-data test). Review (refinements): E:\tmp\shots\pd3\review (D/E = TEMP multi-shot layout test on goudoukh with other projects' images, reverted).
  Asrar Lalla: CaseStudy.asrar-lalla_meta_desc (used as fallback desc) rewritten in fr/en/ar messages as an in-house concept (Megarama pattern). Its challenge/step3 stay withheld. Overview text = challenge only, hidden when it equals the hero lead (no duplicate description). EXTRA_SHOTS verified empty before commit.
- Blog Article V2 (2026-12-15): APPROVED + COMMITTED locally on integrate/v2-main (see git log), not pushed. Ref: main repo design-references/blog-article-v2/{desktop,mobile}.png.
  New src/components/blog-article-v2/{BlogArticleV2.tsx, article.module.css, article-copy.ts}; route blog/[slug]/page.tsx now renders it (BlogPosting JSON-LD + metadata unchanged). postCover/dateLabel moved to blog-v2/blog-copy.ts (shared with listing). TOC = article ## headings (h2 ids section-N); mobile: TOC folded before article, recent + categories folded after. CTA: /contact + WhatsApp data-wa-placement="blog_cta" (prefill_general). Categories are chips with counts (not links: listing has no URL filter).
  Tests: content-injection test now points at BlogArticleV2.tsx; new tests/blog-article.test.ts. tsc + eslint clean; targeted tests pass. 18 CDP checks (E:\tmp\shots\ba1): 1 h1/1 footer/0 overflow, TOC links all resolve, blog_cta present.
  Fixed 2026-12-15: the "stale CSS" was an orphaned next dev (PID from 12-14) still holding :3210 after TaskStop, plus a stale Turbopack dev cache (.next/dev moved to E:\tmp\next-dev-stale-20261215, safe to delete). TaskStop does not kill the node child: stop the PID listening on :3210. Dev server now logs to E:\tmp\ibda3-dev.log. Mobile meta dividers removed (wrap artefact).
  Review: E:\tmp\shots\ba2\review (A desktop FR x3, B desktop EN/AR, C mobile FR/EN/AR); 18 combos pass (1 h1/1 footer/0 overflow, TOC targets ok, global breadcrumb hidden + hero breadcrumb shown, BlogPosting + BreadcrumbList, blog_cta). tsc clean; eslint clean; targeted tests 8/8.
  C: drive ~60 MB free, CLAUDE_CODE_TMPDIR unset (user to free space / set it).
- Next: wait for the user to name the next page.
- Rules: no Blender renders, no changes to approved pages, no CRM/API/DB changes.

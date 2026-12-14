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
- Next: await next page brief + approved references.
- Rules: no Blender renders, no changes to approved pages, no CRM/API/DB changes.

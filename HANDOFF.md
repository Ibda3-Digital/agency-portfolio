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
- Next: await next page brief + approved references.
- Rules: no Blender renders, no changes to approved pages, no CRM/API/DB changes.

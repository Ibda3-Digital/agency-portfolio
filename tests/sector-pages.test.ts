/** Sector landing pages: copy shape in FR/EN/AR, unique titles, no prices/figures, Arabic in logical order, sitemap + tracking. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { SX, SX_SHARED, SECTOR_SLUGS, SECTOR_PROJECTS } from "../src/components/sector-v2/sector-copy";
import { pageTypeFromPath } from "../src/lib/analytics";

delete process.env.DATABASE_URL;
const LOCALES = ["fr", "en", "ar"] as const;
const all = (o: unknown): string[] => (typeof o === "string" ? [o] : o && typeof o === "object" ? Object.values(o).flatMap(all) : []);

test("each sector page has H1, title, description, 5 needs, 5 FAQs and 3 service links in every locale", () => {
  for (const l of LOCALES) {
    for (const sx of SECTOR_SLUGS) {
      const c = SX[l][sx];
      assert.ok(c.h1 && c.title.endsWith("| Ibda3 Digital") && c.desc.length <= 170, `${l}/${sx}`);
      assert.equal(c.needs.items.length, 5);
      assert.equal(c.faq.length, 5);
      assert.deepEqual(c.links.map((x) => x.page).sort(), ["booking", "seo", "web"]);
      for (const p of SECTOR_PROJECTS[sx]) assert.ok(c.projects.notes[p], `${l}/${sx}: note for ${p}`);
    }
    const titles = SECTOR_SLUGS.map((sx) => SX[l][sx].title);
    assert.equal(new Set(titles).size, 3, `${l}: titles are distinct`);
  }
  assert.equal(SX.fr["restaurant-marrakech"].h1, "Création de site web pour restaurant à Marrakech");
});

test("no percentages or unapproved figures; no unsupported booking features promised", () => {
  // Only the approved starting prices and timelines (src/lib/pricing.ts, checked in tests/pricing.test.ts).
  const text = all([SX, SX_SHARED]).join("\n").replace(/2[\s\u202f\u00a0,]?500|3[\s\u202f\u00a0,]?500|5–10|7–14|5 (à|إلى) 10|7 (à|إلى) 14/g, "");
  assert.doesNotMatch(text, /\d+\s*(%|dh|mad|€|jours?|days?|h\b)/i);
  assert.doesNotMatch(text, /channel manager|PMS/i);
});

test("Arabic copy is stored in logical order (Arabic letters, no presentation forms or bidi overrides)", () => {
  for (const s of all(SX.ar).concat(all(SX_SHARED.ar))) {
    assert.doesNotMatch(s, /[ﭐ-﷿ﹰ-﻿‪-‮⁦-⁩]/, s);
  }
  assert.ok(SX.ar["restaurant-marrakech"].h1.startsWith("تصميم موقع"));
});

test("sector pages are in the sitemap (3 × 3 locales) and tracked as their own page type", async () => {
  const { default: sitemap } = await import("../src/app/sitemap");
  const urls = (await sitemap()).map((e) => e.url);
  for (const l of LOCALES) for (const sx of SECTOR_SLUGS) assert.ok(urls.some((u) => u.endsWith(`/${l}/creation-site-web/${sx}`)), `${l}/${sx}`);
  assert.equal(pageTypeFromPath("/en/creation-site-web/riad-hotel-marrakech"), "sector");
  assert.equal(pageTypeFromPath("/fr/creation-site-web"), "other");
});

test("references: Dandana first on the riad page; intros don't count references; labels and CTA wording", () => {
  assert.equal(SECTOR_PROJECTS["riad-hotel-marrakech"][0], "dandana-cabaret");
  for (const l of LOCALES) for (const sx of ["riad-hotel-marrakech", "spa-salon-beaute-marrakech"] as const) {
    assert.doesNotMatch(SX[l][sx].projects.text, /\b(deux|two|both)\b|هذان/i, `${l}/${sx}`);
  }
  assert.equal(SX_SHARED.ar.concept, "مشروع تجريبي");
  assert.equal(SX_SHARED.en.cta, "Free website audit");
  assert.doesNotMatch(all(SX.ar).join(" "), /الرياضات/);
});

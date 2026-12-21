/** Free diagnosis landing page: same shape in FR/EN/AR, metadata keys, sitemap entry and its own analytics page type. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DX } from "../src/components/diagnostic-v2/diagnostic-copy";
import { pageTypeFromPath } from "../src/lib/analytics";

delete process.env.DATABASE_URL;

test("diagnostic copy: 5 checks, 3 steps, 5 FAQs in every locale; SEO title and description exist", () => {
  for (const l of ["fr", "en", "ar"] as const) {
    assert.equal(DX[l].checks.items.length, 5, l);
    assert.equal(DX[l].steps.items.length, 3, l);
    assert.equal(DX[l].faq.length, 5, l);
    const seo = JSON.parse(readFileSync(`src/messages/${l}.json`, "utf8")).Seo;
    assert.ok(seo.diag_title && seo.diag_desc, `${l}: Seo.diag_title/diag_desc`);
  }
  assert.equal(DX.fr.h1, "Audit et diagnostic gratuit de votre site web à Marrakech");
});

test("the page is in the sitemap and tracked as its own page type", async () => {
  const { default: sitemap } = await import("../src/app/sitemap");
  const urls = (await sitemap()).map((e) => e.url);
  for (const l of ["fr", "en", "ar"]) assert.ok(urls.some((u) => u.endsWith(`/${l}/diagnostic-gratuit`)), l);
  assert.equal(pageTypeFromPath("/ar/diagnostic-gratuit"), "diagnostic");
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

test("404 V2: unknown locale paths call notFound() (real 404, not a 200 page)", () => {
  const page = read("src/app/[locale]/[...rest]/page.tsx");
  assert.match(page, /notFound\(\);/);
});

test("404 V2: the localized 404 is noindex and falls back to French", () => {
  const nf = read("src/app/[locale]/not-found.tsx");
  assert.match(nf, /robots: \{ index: false, follow: false \}/);
  assert.match(nf, /getLocale\(\)\.catch\(\(\) => "fr"\)/);
  const v2 = read("src/components/not-found-v2/NotFoundV2.tsx");
  assert.match(v2, /locale === "en" \|\| locale === "ar" \? locale : "fr"/);
  assert.match(v2, /<Link href="\/" /);
  assert.match(v2, /<Link href="\/services" /);
});

test("404 V2: the root 404 (admin, invalid locale) is left as it was", () => {
  assert.match(read("src/app/not-found.tsx"), /This page doesn&apos;t exist\./);
});

/**
 * Sitemap: the same pages in each locale (FR, EN, AR), one shared hreflang set per page, the same exclusions,
 * and <lastmod> only from real change dates.
 * No database here (DATABASE_URL unset): the fallback project list and the MDX posts. The database path, with
 * project and post updatedAt, is in sitemap-db.test.ts.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import matter from "gray-matter";

delete process.env.DATABASE_URL;
const sitemapModule = () => import("../src/app/sitemap");
// Next's own sitemap.xml serializer (internal, not in its type declarations).
const { resolveSitemap } = createRequire(import.meta.url)("next/dist/build/webpack/loaders/metadata/resolve-route-data") as {
  resolveSitemap: (data: unknown) => string;
};

const LOCALES = ["fr", "en", "ar"] as const;
/** Splits a sitemap URL into its locale and its path after the locale ("" for the locale home). */
const split = (url: string, site: string) => {
  const m = url.slice(site.length).match(/^\/(fr|en|ar)(\/.*)?$/);
  assert.ok(m, `${url}: on ${site}, with a locale prefix`);
  return { locale: m[1], path: m[2] ?? "" };
};

test("the same pages in every locale: pages, service pages, projects and posts, on the canonical domain", async () => {
  const { default: sitemap } = await sitemapModule();
  const { SITE_URL } = await import("../src/lib/site");
  const { DETAIL_PAGE_IDS } = await import("../src/lib/services-catalog");
  const { FALLBACK_SLUGS } = await import("../src/lib/fallback-projects");
  const { SECTOR_SLUGS } = await import("../src/components/sector-v2/sector-copy");
  const posts = readdirSync("content/blog/fr").map((f) => matter(readFileSync(`content/blog/fr/${f}`, "utf8")).data.slug as string);
  const entries = await sitemap();
  const expected = ["", "/services", "/portfolio", "/blog", "/about", "/contact", "/diagnostic-gratuit",
    ...DETAIL_PAGE_IDS.map((s) => `/services/${s}`), ...SECTOR_SLUGS.map((s) => `/creation-site-web/${s}`), ...FALLBACK_SLUGS.map((s) => `/portfolio/${s}`), ...posts.map((s) => `/blog/${s}`)];
  assert.equal(SITE_URL, "https://www.ibda3digital.com");

  const urls = entries.map((e) => e.url);
  assert.equal(new Set(urls).size, urls.length, "every URL is listed once");
  assert.equal(entries.length, expected.length * LOCALES.length, "each page once per locale");
  for (const locale of LOCALES) {
    const paths = entries.map((e) => split(e.url, SITE_URL)).filter((u) => u.locale === locale).map((u) => u.path);
    assert.deepEqual([...paths].sort(), [...expected].sort(), `${locale}: the same pages`);
  }

  const byPath = new Map<string, typeof entries>();
  for (const e of entries) {
    const { locale, path } = split(e.url, SITE_URL);
    const languages = {
      "x-default": `${SITE_URL}/fr${path}`, fr: `${SITE_URL}/fr${path}`, en: `${SITE_URL}/en${path}`, ar: `${SITE_URL}/ar${path}`,
    };
    assert.deepEqual(e.alternates?.languages, languages);
    assert.equal(e.url, languages[locale as keyof typeof languages], `${e.url}: listed among its own alternates`);
    assert.doesNotMatch(e.url, /\/(admin|api|sign|privacy|sectors|uploads)(\/|$)/, "excluded pages stay out");
    byPath.set(path, [...(byPath.get(path) ?? []), e]);
  }
  // The three locale entries of a page differ only by their URL.
  for (const [path, group] of byPath) {
    assert.equal(group.length, LOCALES.length, `${path}: one entry per locale`);
    const shared = group.map((e) => ({ ...e, url: "" }));
    for (const s of shared) assert.deepEqual(s, shared[0], `${path}: same alternates, priority, frequency and lastmod`);
  }
});

test("lastmod: only real dates; never the time of the request", async () => {
  const { default: sitemap } = await sitemapModule();
  const first = await sitemap();
  await new Promise((r) => setTimeout(r, 25));
  const second = await sitemap();
  assert.deepEqual(second, first, "two requests give the same sitemap");

  const { SITE_URL } = await import("../src/lib/site");
  for (const e of first) {
    const { path } = split(e.url, SITE_URL);
    if (!path.startsWith("/blog/")) assert.equal("lastModified" in e, false, `${e.url}: no real date, so no lastmod`);
  }
  for (const f of readdirSync("content/blog/fr")) {
    const { data } = matter(readFileSync(`content/blog/fr/${f}`, "utf8"));
    for (const locale of LOCALES) {
      const e = first.find((x) => x.url === `${SITE_URL}/${locale}/blog/${data.slug}`);
      assert.equal(e?.lastModified, data.date, `${locale}/${data.slug}: the post's own date`);
    }
  }
  const xml = resolveSitemap(first);
  assert.equal((xml.match(/<url>/g) ?? []).length, first.length);
  // Every <lastmod> is one of the posts' own dates (a post dated today is fine; a clock reading isn't).
  const sourceDates = new Set(readdirSync("content/blog/fr").map((f) => String(matter(readFileSync(`content/blog/fr/${f}`, "utf8")).data.date)));
  const written = [...xml.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((m) => m[1]);
  assert.equal(written.length, first.filter((e) => e.lastModified).length);
  for (const d of written) assert.ok(sourceDates.has(d), `<lastmod>${d}</lastmod> comes from a post's own date`);
});

test("content dates: real past calendar days only", async () => {
  const { validContentDate } = await import("../src/lib/blog");
  assert.equal(validContentDate("2026-05-20"), "2026-05-20");
  assert.equal(validContentDate(" 2026-05-20 "), "2026-05-20");
  assert.equal(validContentDate(new Date("2026-05-20T00:00:00Z")), "2026-05-20", "an unquoted YAML date");
  for (const bad of ["", "2026-02-30", "20/05/2026", "2026-5-2", "soon", "2999-01-01", new Date("x"), null, undefined, 20260520]) {
    assert.equal(validContentDate(bad), undefined, String(bad));
  }
});

test("the sitemap never stamps the current time", () => {
  const src = readFileSync("src/app/sitemap.ts", "utf8").replace(/^\s*(\/\/|\*|\/\*).*$/gm, "");
  assert.doesNotMatch(src, /new Date\(|Date\.now\(/);
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { CLIENT_NAMESPACES } from "../src/i18n/client-namespaces";

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? files(p) : /\.tsx?$/.test(f) ? [p] : [];
  });

test("every namespace a client component translates is sent to the browser", () => {
  const listed = new Set<string>(CLIENT_NAMESPACES);
  const missing: string[] = [];
  for (const f of files("src")) {
    const src = readFileSync(f, "utf8");
    if (!/^\s*["']use client["']/m.test(src)) continue;
    assert.doesNotMatch(src, /useTranslations\(\s*\)|useMessages\(/, `${f}: root translations would need every namespace`);
    for (const m of src.matchAll(/useTranslations\(\s*([^)]*)\)/g)) {
      const ns = /^["']([A-Za-z0-9]+)/.exec(m[1])?.[1];
      assert.ok(ns, `${f}: non-literal namespace ${m[1]}`);
      if (!listed.has(ns)) missing.push(`${f}: ${ns}`);
    }
  }
  assert.deepEqual(missing, []);
});

test("listed namespaces exist in every locale", () => {
  for (const l of ["fr", "en", "ar"]) {
    const m = JSON.parse(readFileSync(`src/messages/${l}.json`, "utf8"));
    for (const ns of CLIENT_NAMESPACES) assert.ok(m[ns], `${l}: ${ns}`);
  }
});

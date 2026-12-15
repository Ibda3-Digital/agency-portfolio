import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { sectionHeadings } from "../src/components/blog-article-v2/article-copy";

test("blog article: the table of contents lists the ## headings as plain text, skipping code", () => {
  const md = "Intro\n\n## Un **titre** avec [lien](/fr)\n\n### sous-titre\n\n```\n## pas un titre\n```\n\n## Deuxième ##\n";
  assert.deepEqual(sectionHeadings(md), ["Un titre avec lien", "Deuxième"]);
});

test("blog article: every existing article has a table of contents in fr/en/ar", () => {
  for (const loc of ["fr", "en", "ar"]) {
    const dir = new URL(`../content/blog/${loc}/`, import.meta.url);
    for (const f of readdirSync(dir).filter((x) => x.endsWith(".mdx"))) {
      const src = readFileSync(new URL(f, dir), "utf8");
      const raw = src.split(/\r?\n/).filter((l) => /^## /.test(l)).length;
      assert.ok(raw > 1, `${loc}/${f}`);
      assert.equal(sectionHeadings(src).length, raw, `${loc}/${f}`);
    }
  }
});

/**
 * Initial-entry loader (src/components/EntryLoader.tsx + globals.css). Static guards for what broke or
 * would silently degrade it: the exit fade must use its own keyframes (reusing the no-JS fallback's
 * ib-boot-out did not restart it, so the overlay vanished with no fade), the overlay must outlive the exit,
 * the glass asset stays light and has a flat fallback, and the loader never waits for the hero image.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import EntryLoader from "../src/components/EntryLoader";

const css = readFileSync(new URL("../src/app/globals.css", import.meta.url), "utf8");
const html = renderToStaticMarkup(createElement(EntryLoader));
const script = html.match(/<script>([\s\S]*?)<\/script>/)?.[1] ?? "";

test("glass asset is under 80 KB and the flat fallback exists", () => {
  assert.ok(statSync(new URL("../public/brand/id-glass.webp", import.meta.url)).size < 80 * 1024);
  assert.ok(statSync(new URL("../public/brand/id-mark.webp", import.meta.url)).size > 0);
  assert.match(html, /src="\/brand\/id-glass\.webp"/);
  assert.match(script, /\/brand\/id-mark\.webp/);
});

test("exit uses its own keyframes, and the overlay is removed only after the 600 ms exit", () => {
  const out = css.match(/html\[data-boot=out\] \.ib-boot\{animation:([^;}]+)/)?.[1] ?? "";
  assert.match(out, /^ib-boot-leave /);
  const removeAfter = Number(script.match(/h\.dataset\.boot="done"\},(\d+)\)/)?.[1]);
  assert.ok(removeAfter >= 600, `overlay removed after ${removeAfter} ms`);
});

test("does not wait for the hero image; 3 s fail-safe kept", () => {
  assert.doesNotMatch(script, /fetchpriority/i);
  assert.match(script, /setTimeout\(done,3000\)/);
});

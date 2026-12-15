/** V2 Sales: board view and quick contact reuse the recorded send flow; nothing changes a stage by drag. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const page = () => readFileSync(new URL("../src/app/admin/prospecting/page.tsx", import.meta.url), "utf8");

test("quick contact goes through the confirmed send handlers, Call only dials", () => {
  const src = page();
  const qc = src.slice(src.indexOf("function renderQuickContact"), src.indexOf("function renderName"));
  assert.match(qc, /onClick=\{\(\) => handleSendWA\(p\)\}/);
  assert.match(qc, /onClick=\{\(\) => handleSendIG\(p\)\}/);
  assert.match(qc, /href=\{`tel:\$\{p\.phone\}`\}/);
  assert.doesNotMatch(qc, /fetch\(/, "no direct writes from quick contact");
  assert.match(qc, /aria-label=\{`WhatsApp \$\{p\.name\}`\}/);
});

test("the board groups this page's prospects by stage and has no drag-to-change-stage", () => {
  const src = page();
  assert.match(src, /view === "board" \?/);
  assert.match(src, /STAGES\.map\(\(st\) =>/);
  assert.match(src, /getStage\(p\.status\)\?\.key === st\.key/);
  assert.doesNotMatch(src, /draggable|onDrop|onDragStart/, "stages change only through explicit actions");
  assert.match(src, /localStorage\.setItem\("os-sales-view", v\)/);
});

test("the table has a Contact column and the expanded row still spans every column", () => {
  const src = page();
  assert.match(src, />Contact<\/th>/);
  assert.match(src, /<td colSpan=\{5\} className="px-4 pb-3 pt-0">\{renderMenuItems\(p, "row"\)\}<\/td>/);
});

test("lead creation: phone or Instagram is enough, source is a fixed list, notes are saved as prospect notes", () => {
  const api = readFileSync(new URL("../src/app/api/admin/prospecting/route.ts", import.meta.url), "utf8");
  assert.match(api, /phone: z\.string\(\)\.optional\(\)\.default\(""\)/);
  assert.match(api, /if \(!parsed\.data\.phone\.trim\(\) && !parsed\.data\.instagram\.trim\(\)\)/);
  assert.match(api, /source: z\.enum\(SALES_SOURCES\)\.optional\(\)/);
  assert.match(api, /findDuplicateProspect\(parsed\.data\.phone, parsed\.data\.instagram\)/, "server duplicate check kept");
  const dal = readFileSync(new URL("../src/lib/dal/prospects.ts", import.meta.url), "utf8");
  assert.match(dal, /website: data\.website \?\? "",\r?\n\s+email: data\.email \?\? "",/); // \r? : Windows checkouts (core.autocrlf) use CRLF
  const form = readFileSync(new URL("../src/app/admin/prospecting/ProspectForm.tsx", import.meta.url), "utf8");
  assert.match(form, /`Observed problem: \$\{problem\.trim\(\)\}`/);
  assert.match(form, /fetch\(`\/api\/admin\/prospecting\/\$\{created\.id\}\/notes`/);
  assert.match(form, /fetch\(`\/api\/admin\/duplicates\?\$\{q\}`\)/);
});

test("duplicate checks match an Instagram handle stored with or without @", () => {
  for (const rel of ["../src/lib/dal/prospects.ts", "../src/app/api/admin/duplicates/route.ts"]) {
    const src = readFileSync(new URL(rel, import.meta.url), "utf8");
    assert.match(src, /\{ instagram: \{ equals: handle, mode: "insensitive" \} \}, \{ instagram: \{ equals: `@\$\{handle\}`, mode: "insensitive" \} \}/, rel);
  }
});

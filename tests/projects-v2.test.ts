/** V2 Projects: milestones are project tasks, progress follows them, money stays hidden without finance access. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { milestoneProgress } from "../src/lib/project-milestones";

const read = (rel: string) => readFileSync(new URL(`../${rel}`, import.meta.url), "utf8");

test("progress is the share of milestones done; none keeps the stored value", () => {
  assert.equal(milestoneProgress([]), null);
  assert.equal(milestoneProgress([{ status: "DONE" }, { status: "TODO" }, { status: "TODO" }]), 33);
  assert.equal(milestoneProgress([{ status: "DONE" }, { status: "DONE" }]), 100);
  assert.equal(milestoneProgress([{ status: "IN_PROGRESS" }]), 0);
});

test("milestones are tasks linked to the project and progress is saved on the project", () => {
  const panel = read("src/components/admin/project-panel.tsx");
  assert.match(panel, /parentType=PROJECT&parentId=\$\{encodeURIComponent\(project\.id\)\}/);
  assert.match(panel, /JSON\.stringify\(\{ title: t, parentType: "PROJECT", parentId: project\.id, parentLabel: project\.name \}\)/);
  assert.match(panel, /fetch\(`\/api\/admin\/tasks\/\$\{m\.id\}`, \{ method: "PATCH"/);
  assert.match(panel, /patchProject\(\{ progress \}\)/);
  const tasks = read("src/app/api/admin/tasks/route.ts");
  assert.match(tasks, /const PARENT_TYPES = \["PROSPECT", "CLIENT", "PROJECT", "PROPOSAL"\] as const;/);
});

test("budget and paid only render when the API sent them (finance roles)", () => {
  const panel = read("src/components/admin/project-panel.tsx");
  assert.match(panel, /\{project\.budget !== null && <>/);
  assert.match(panel, /if \(project\.budget === null\) return;/, "payment status only loads for finance roles");
  const page = read("src/app/admin/pipeline/page.tsx");
  assert.match(page, /\{showBudget && <StatCard/);
  assert.doesNotMatch(page, /#8B00FF|#7600D6|os-purple/);
});

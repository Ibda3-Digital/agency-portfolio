/** V2 Today: extras are read-only, money only for finance roles, tasks are completed through the real API. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { isOverdue, OWED_INVOICE_STATUSES } from "../src/lib/dal/today-extras";

const read = (rel: string) => readFileSync(new URL(`../${rel}`, import.meta.url), "utf8");
const today = new Date(2026, 11, 7);

test("an owed invoice is overdue when marked so, or sent with a past due date", () => {
  assert.equal(isOverdue({ status: "OVERDUE", dueDate: null }, today), true);
  assert.equal(isOverdue({ status: "SENT", dueDate: new Date(2026, 11, 6) }, today), true);
  assert.equal(isOverdue({ status: "SENT", dueDate: new Date(2026, 11, 7) }, today), false, "due today is not late yet");
  assert.equal(isOverdue({ status: "SENT", dueDate: null }, today), false);
  assert.equal(isOverdue({ status: "DRAFT", dueDate: new Date(2020, 0, 1) }, today), false, "drafts are not owed");
  assert.deepEqual([...OWED_INVOICE_STATUSES], ["SENT", "OVERDUE"]);
});

test("money is computed only when the server says the session has finance access", () => {
  const dal = read("src/lib/dal/today-extras.ts");
  assert.match(dal, /if \(finance\) \{/);
  assert.match(dal, /let money: null \|/);
  const route = read("src/app/api/admin/today/extras/route.ts");
  assert.match(route, /await requireTeam\(\)/);
  assert.match(route, /getTodayExtras\(auth\.session\.userId, await canSeeFinance\(auth\.session\)\)/);
  assert.doesNotMatch(dal, /\.(create|update|delete|upsert)\(/, "read-only");
});

test("Today keeps its evidence rules and marks tasks done through the tasks API", () => {
  const page = read("src/app/admin/page.tsx");
  assert.match(page, /fetch\(`\/api\/admin\/tasks\/\$\{id\}`, \{ method: "PATCH"[^\n]*status: "DONE"/);
  assert.match(page, /fetch\("\/api\/admin\/today\/v2"\)/);
  assert.match(page, /\.\.\.\(d\.money \? \[\[t\("t\.received"\)/, "money figure only when the API returned it");
  assert.doesNotMatch(page, /purple/);
});

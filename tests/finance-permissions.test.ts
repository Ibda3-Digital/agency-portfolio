/**
 * Money is owner/admin only, enforced on the server:
 *  - finance-only routes must start every handler with requireFinance()
 *  - mixed routes must redact money fields for other roles and strip them from writes
 * Static source checks (no database), plus unit tests of the pure redaction helpers.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { redactProject, redactClient, redactExecutive, redactBusinessReport, stripFields, PROJECT_MONEY_FIELDS, CLIENT_MONEY_FIELDS } from "../src/lib/finance-access";

const src = (rel: string) => readFileSync(new URL(`../src/app/api/admin/${rel}`, import.meta.url), "utf8");

const FINANCE_ONLY = ["invoices/route.ts", "invoices/[id]/route.ts", "invoices/[id]/pdf/route.ts", "revenue/route.ts"];

test("every handler of a finance-only route starts with requireFinance()", () => {
  for (const rel of FINANCE_ONLY) {
    const s = src(rel);
    const handlers = s.split(/\nexport\s+async\s+function\s+/).slice(1);
    assert.ok(handlers.length > 0, `${rel}: no handlers`);
    for (const h of handlers) {
      const open = /\)\s*(?::[^{\n]*)?\{\s*\n/.exec(h);
      assert.ok(open, `${rel}: signature not found`);
      const first = h.slice(open.index + open[0].length).split("\n").find((l) => l.trim() && !l.trim().startsWith("//") && !l.trim().startsWith(")"));
      assert.match(first ?? "", /await requireFinance\(\)/, `${rel} ${h.slice(0, h.indexOf("("))}: must start with requireFinance()`);
    }
    assert.doesNotMatch(s, /requireTeam\(|getSession\(/, `${rel}: no weaker guard`);
  }
});

test("mixed routes redact money for roles without finance access", () => {
  const cases: [string, RegExp[]][] = [
    ["executive/route.ts", [/canSeeFinance\(auth\.session\)\) \? body : redactExecutive\(body\)/]],
    ["command-center/route.ts", [/canSeeFinance\(auth\.session\)\) \? body : redactBusinessReport\(body\)/]],
    ["dashboard-charts/route.ts", [/revenue: fin \? revenue : \[\]/]],
    ["clients/route.ts", [/redactClient\(c\)/, /stripFields\(parsed\.data, CLIENT_MONEY_FIELDS\)/]],
    ["clients/[id]/route.ts", [/redactClient\(client\)/, /stripFields\(parsed\.data, CLIENT_MONEY_FIELDS\)/]],
    ["pipeline/route.ts", [/redactProject\(p\)/, /stripFields\(\{ \.\.\.parsed\.data \}, PROJECT_MONEY_FIELDS\)/]],
    ["pipeline/[id]/route.ts", [/redactProject\(project\)/, /stripFields\(\{ \.\.\.parsed\.data \}, PROJECT_MONEY_FIELDS\)/]],
  ];
  for (const [rel, res] of cases) for (const re of res) assert.match(src(rel), re, `${rel}: missing ${re}`);
});

test("redaction helpers null money fields and keep everything else", () => {
  assert.deepEqual(redactProject({ id: "p", name: "Site", budget: 1000, amountPaid: 500 }), { id: "p", name: "Site", budget: null, amountPaid: null });
  assert.deepEqual(redactClient({ id: "c", companyName: "X", contractValue: 9 }), { id: "c", companyName: "X", contractValue: null });
  assert.deepEqual(redactProject({ id: "p" }), { id: "p" }, "absent keys are not added");
  const ex = redactExecutive({ totalProspects: 3, totalRevenue: 100, collectedRevenue: 50, recentWins: [{ id: "w", amount: 10 }] });
  assert.equal(ex.totalRevenue, null); assert.equal(ex.collectedRevenue, null); assert.equal(ex.totalProspects, 3);
  assert.deepEqual(ex.recentWins, [{ id: "w", amount: null }]);
  const br = redactBusinessReport({ kpis: { activeClients: 2 }, money: { signed: 1 }, recentWins: [{ amount: 5 }], topPerformer: { userId: "u", revenue: 9 } });
  assert.equal(br.money, null); assert.deepEqual(br.recentWins, [{ amount: null }]); assert.deepEqual(br.topPerformer, { userId: "u", revenue: null });
  assert.deepEqual(br.kpis, { activeClients: 2 });
});

test("stripFields removes money keys from write payloads", () => {
  assert.deepEqual(stripFields({ name: "a", budget: 1, amountPaid: 2 }, PROJECT_MONEY_FIELDS), { name: "a" });
  assert.deepEqual(stripFields({ companyName: "a", contractValue: 3 }, CLIENT_MONEY_FIELDS), { companyName: "a" });
});

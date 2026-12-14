/** V2 Money and ads rules (pure), plus static guards on the new finance routes. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { balanceOf, paidAmount, isLegacyPaid, statusAfterPayments, paymentError, moneySummary, periodRange, lastPaymentDate } from "../src/lib/money";
import { weekStartOf, resultError, adTotals } from "../src/lib/ads";

const now = new Date(2026, 11, 7, 12);
const inv = (o: Partial<Parameters<typeof balanceOf>[0]>) => ({ total: 13800, status: "SENT", dueDate: new Date(2026, 11, 20), paidAt: null, payments: [], ...o });

test("partial then full payment: balance, status and paidAt", () => {
  const a = inv({ payments: [{ amount: 5000, paidAt: new Date(2026, 11, 7), method: "CASH" }] });
  assert.equal(paidAmount(a), 5000);
  assert.equal(balanceOf(a), 8800);
  assert.equal(statusAfterPayments(a, now), "SENT");
  const b = inv({ payments: [...a.payments, { amount: 8800, paidAt: new Date(2026, 11, 8), method: "BANK_TRANSFER" }] });
  assert.equal(statusAfterPayments(b, now), "PAID");
  assert.equal(lastPaymentDate(b)?.getDate(), 8);
  assert.equal(balanceOf({ ...b, status: "PAID" }), 0);
});

test("a part-paid invoice past its due date is overdue", () => {
  assert.equal(statusAfterPayments(inv({ dueDate: new Date(2026, 11, 1), payments: [{ amount: 1000, paidAt: now }] }), now), "OVERDUE");
});

test("payments are refused when they would be wrong", () => {
  const a = inv({});
  assert.equal(paymentError(a, 5000, "CASH", now, now), null);
  assert.match(paymentError(a, 13800.01 + 1, "CASH", now, now)!, /more than the balance/);
  assert.equal(paymentError(a, 13800, "CASH", now, now), null, "exact balance is allowed");
  assert.match(paymentError(a, 0, "CASH", now, now)!, /above zero/);
  assert.match(paymentError(a, 100, "BITCOIN", now, now)!, /how it was paid/);
  assert.match(paymentError(inv({ status: "DRAFT" }), 100, "CASH", now, now)!, /sent or overdue/);
  assert.match(paymentError(inv({ status: "PAID" }), 100, "CASH", now, now)!, /sent or overdue/);
  assert.match(paymentError(a, 100, "CASH", new Date(2026, 11, 20), now)!, /future/);
});

test("historical PAID invoices without payments are legacy: never invented, reported apart", () => {
  const legacy = inv({ status: "PAID", paidAt: new Date(2026, 11, 2), payments: [] });
  assert.equal(isLegacyPaid(legacy), true);
  assert.equal(balanceOf(legacy), 0);
  const range = periodRange("month", now);
  const s = moneySummary([
    legacy,
    inv({ payments: [{ amount: 5000, paidAt: new Date(2026, 11, 7), method: "CASH" }] }),
    inv({ total: 6000, dueDate: new Date(2026, 11, 2) }),
    inv({ status: "DRAFT", total: 999 }),
  ], [{ amount: 1200, spentAt: new Date(2026, 11, 5) }, { amount: 999, spentAt: new Date(2026, 10, 30) }], range, now);
  assert.deepEqual(s, { received: 5000, cash: 5000, legacyReceived: 13800, legacyCount: 1, outstanding: 14800, overdue: 6000, partialCount: 1, expenses: 1200, vatCollected: 0, profit: 17600 });
});

test("period ranges end with the current month", () => {
  const m = periodRange("month", now), q = periodRange("quarter", now), y = periodRange("year", now);
  assert.deepEqual([m.from.getMonth(), m.to.getMonth()], [11, 0]);
  assert.equal(q.from.getMonth(), 9);
  assert.equal(y.from.getFullYear(), 2026); assert.equal(y.from.getMonth(), 0);
});

test("ads: weeks start Monday, the funnel narrows, costs need a divisor", () => {
  assert.equal(weekStartOf(new Date(2026, 11, 10)).getDate(), 7);
  assert.equal(weekStartOf(new Date(2026, 11, 7)).getDate(), 7);
  assert.equal(resultError({ conversations: 10, qualified: 11, conversions: 0 }), "Qualified leads cannot exceed conversations.");
  assert.equal(resultError({ conversations: 10, qualified: 3, conversions: 4 }), "Conversions cannot exceed qualified leads.");
  const t = adTotals([{ spend: 1800, conversations: 46, qualified: 12, conversions: 1, revenue: 18000 }, { spend: 620, conversations: 31, qualified: 6, conversions: 1, revenue: 6000 }]);
  assert.equal(t.spend, 2420); assert.equal(t.costPerQualified, 134.44); assert.equal(t.roas, 9.9);
  assert.equal(adTotals([]).costPerConversion, null);
});

test("every new money and ads route is owner/admin only, and payment writes are locked and audited", () => {
  const read = (r: string) => readFileSync(new URL(`../src/app/api/admin/${r}`, import.meta.url), "utf8");
  for (const r of ["invoices/[id]/payments/route.ts", "invoices/[id]/payments/[paymentId]/route.ts", "expenses/route.ts", "expenses/[id]/route.ts", "money/summary/route.ts", "ads/route.ts", "ads/[id]/route.ts", "ads/[id]/results/route.ts"]) {
    const s = read(r);
    assert.doesNotMatch(s, /requireTeam\(|getSession\(/, r);
    for (const h of s.split(/\nexport\s+async\s+function\s+/).slice(1)) assert.match(h, /^\w+\([\s\S]*?\{\s*\n\s*const auth = await requireFinance\(\);/, `${r}: first statement`);
  }
  const pay = read("invoices/[id]/payments/route.ts");
  assert.match(pay, /SELECT id FROM invoices WHERE id = \$\{id\} FOR UPDATE/);
  assert.match(pay, /idempotencyKey/);
  assert.match(pay, /action: "RECORD_PAYMENT"/);
  assert.match(read("invoices/[id]/route.ts"), /This invoice has payments recorded\. Remove them first\./);
  const sql = readdirSync(new URL("../prisma/sql/", import.meta.url)).find((f) => f.includes("v2_money_marketing"))!;
  const mig = readFileSync(new URL(`../prisma/sql/${sql}`, import.meta.url), "utf8");
  const body = mig.replace(/^--.*$/gm, "");
  assert.doesNotMatch(body, /^\s*(DROP|DELETE|UPDATE|TRUNCATE|INSERT)\b/im, "no destructive or data statements");
  assert.doesNotMatch(body, /ALTER TABLE[^;]*\b(DROP|ALTER COLUMN)\b/i, "no column dropped or changed");
  assert.match(body, /^BEGIN;[\s\S]*COMMIT;\s*$/m, "one transaction");
});

test("profit excludes the VAT inside money received (20% VAT: 12 000 incl. → 2 000 VAT)", () => {
  const range = periodRange("month", now);
  const s = moneySummary([inv({ total: 12000, taxRate: 20, payments: [{ amount: 12000, paidAt: new Date(2026, 11, 3), method: "BANK_TRANSFER" }] })],
    [{ amount: 1500, spentAt: new Date(2026, 11, 4) }], range, now);
  assert.equal(s.received, 12000);
  assert.equal(s.vatCollected, 2000);
  assert.equal(s.profit, 8500);
  const noVat = moneySummary([inv({ total: 5000, taxRate: 0, payments: [{ amount: 5000, paidAt: new Date(2026, 11, 3), method: "CASH" }] })], [], range, now);
  assert.equal(noVat.vatCollected, 0);
  assert.equal(noVat.profit, 5000);
});

/**
 * V2 Money rules. Pure and database-free so every calculation is unit-tested.
 *
 * Amounts are invoice totals including VAT. An invoice is owed while SENT or OVERDUE; its balance is
 * the total minus the payments recorded against it. Invoices marked PAID before payment tracking
 * existed have no payment rows: they are "legacy paid", owe nothing, and are reported separately.
 * No payment is ever invented for them.
 */

export const PAYMENT_METHODS = ["BANK_TRANSFER", "CASH", "CHEQUE", "CARD"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];
export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = { BANK_TRANSFER: "Bank transfer", CASH: "Cash", CHEQUE: "Cheque", CARD: "Card" };

export const EXPENSE_CATEGORIES = ["ADS", "FREELANCERS", "SOFTWARE", "HOSTING", "OFFICE", "EQUIPMENT", "OTHER"] as const;
export const EXPENSE_CATEGORY_LABELS: Record<(typeof EXPENSE_CATEGORIES)[number], string> = {
  ADS: "Ads", FREELANCERS: "Freelancers", SOFTWARE: "Software", HOSTING: "Hosting", OFFICE: "Office", EQUIPMENT: "Equipment", OTHER: "Other",
};

/** Invoices that can receive a payment. */
export const PAYABLE_STATUSES = ["SENT", "OVERDUE"] as const;
/** Half a centime: absorbs float noise when comparing money. */
const EPS = 0.005;

export const round2 = (n: number) => Math.round(n * 100) / 100;

export type InvoiceLike = { total: number; taxRate?: number; status: string; dueDate?: Date | string | null; paidAt?: Date | string | null; payments: { amount: number; paidAt: Date | string; method?: string }[] };

export function paidAmount(inv: Pick<InvoiceLike, "payments">): number {
  return round2(inv.payments.reduce((s, p) => s + p.amount, 0));
}

/** Marked PAID with no payment rows: paid before payment tracking. */
export function isLegacyPaid(inv: Pick<InvoiceLike, "status" | "payments">): boolean {
  return inv.status === "PAID" && inv.payments.length === 0;
}

/** What is still owed. Drafts, cancelled and paid invoices owe nothing. */
export function balanceOf(inv: InvoiceLike): number {
  if (!(PAYABLE_STATUSES as readonly string[]).includes(inv.status)) return 0;
  return Math.max(0, round2(inv.total - paidAmount(inv)));
}

function startOfDay(d: Date) { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; }

/** Status after the payments changed: fully paid → PAID; otherwise owed, overdue once the due date has passed. */
export function statusAfterPayments(inv: Pick<InvoiceLike, "total" | "dueDate" | "payments">, now: Date = new Date()): "PAID" | "OVERDUE" | "SENT" {
  if (paidAmount(inv) >= inv.total - EPS) return "PAID";
  const due = inv.dueDate ? new Date(inv.dueDate) : null;
  return due && due < startOfDay(now) ? "OVERDUE" : "SENT";
}

/** Latest payment date, used as the invoice's paidAt once fully paid. */
export function lastPaymentDate(inv: Pick<InvoiceLike, "payments">): Date | null {
  if (!inv.payments.length) return null;
  return new Date(Math.max(...inv.payments.map((p) => new Date(p.paidAt).getTime())));
}

/** Why a payment cannot be recorded, or null when it can. */
export function paymentError(inv: InvoiceLike, amount: number, method: string, paidAt: Date, now: Date = new Date()): string | null {
  if (!(PAYABLE_STATUSES as readonly string[]).includes(inv.status)) return "Only a sent or overdue invoice can receive a payment.";
  if (!Number.isFinite(amount) || amount <= 0) return "Enter an amount above zero.";
  if (!(PAYMENT_METHODS as readonly string[]).includes(method)) return "Choose how it was paid.";
  if (Number.isNaN(paidAt.getTime())) return "Enter the payment date.";
  const tomorrow = startOfDay(now); tomorrow.setDate(tomorrow.getDate() + 1);
  if (paidAt >= new Date(tomorrow.getTime() + 86400000)) return "The payment date is in the future.";
  const bal = balanceOf(inv);
  if (amount > bal + EPS) return `That is more than the balance (${bal.toFixed(2)}).`;
  return null;
}

export type Period = "month" | "quarter" | "year";

/** [from, to) for the current month, the last 3 months or the last 12 months, ending with the current month. */
export function periodRange(period: Period, now: Date = new Date()): { from: Date; to: Date } {
  const to = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const months = period === "month" ? 1 : period === "quarter" ? 3 : 12;
  return { from: new Date(now.getFullYear(), now.getMonth() + 1 - months, 1), to };
}

const inRange = (d: Date | string | null | undefined, r: { from: Date; to: Date }) => !!d && new Date(d) >= r.from && new Date(d) < r.to;

/** Part of an amount that is VAT, for an invoice at `taxRate` % (amounts include VAT). */
export function vatPart(amount: number, taxRate = 0): number {
  if (!taxRate || taxRate <= 0) return 0;
  return round2(amount - amount / (1 + taxRate / 100));
}

/**
 * Money summary for a period:
 * - received: payments dated in the period (by method, cash separately)
 * - legacyReceived: invoices marked paid before payment tracking, by their paidAt in the period
 * - outstanding / overdue: balances of every owed invoice (not limited to the period)
 * - expenses: spent in the period (ad spending counts once: when it is recorded as an expense)
 * - vatCollected: the VAT inside the money received; profit = received + legacyReceived − VAT − expenses
 *   (cash basis, VAT excluded because it is owed to the state, not earned)
 */
export function moneySummary(invoices: InvoiceLike[], expenses: { amount: number; spentAt: Date | string }[], range: { from: Date; to: Date }, now: Date = new Date()) {
  let received = 0, cash = 0, legacyReceived = 0, legacyCount = 0, outstanding = 0, overdue = 0, partialCount = 0, vat = 0;
  for (const inv of invoices) {
    for (const p of inv.payments) if (inRange(p.paidAt, range)) { received += p.amount; vat += vatPart(p.amount, inv.taxRate); if (p.method === "CASH") cash += p.amount; }
    if (isLegacyPaid(inv) && inRange(inv.paidAt, range)) { legacyReceived += inv.total; vat += vatPart(inv.total, inv.taxRate); legacyCount++; }
    const bal = balanceOf(inv);
    if (bal > 0) {
      outstanding += bal;
      if (statusAfterPayments(inv, now) === "OVERDUE") overdue += bal;
      if (inv.payments.length) partialCount++;
    }
  }
  const spent = expenses.filter((e) => inRange(e.spentAt, range)).reduce((s, e) => s + e.amount, 0);
  return {
    received: round2(received), cash: round2(cash), legacyReceived: round2(legacyReceived), legacyCount,
    outstanding: round2(outstanding), overdue: round2(overdue), partialCount,
    expenses: round2(spent), vatCollected: round2(vat), profit: round2(received + legacyReceived - vat - spent),
  };
}

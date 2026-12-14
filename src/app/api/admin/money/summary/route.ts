import { NextResponse } from "next/server";
import { requireFinance } from "@/lib/authz";
import { prisma, hasPrisma } from "@/lib/prisma";
import { moneySummary, periodRange, type Period } from "@/lib/money";

export const dynamic = "force-dynamic";

/** Received, outstanding, expenses and profit for a period (cash basis). Owner/admin only, read-only. */
export async function GET(req: Request) {
  const auth = await requireFinance();
  if (auth.response) return auth.response;
  if (!hasPrisma()) return NextResponse.json({ error: "DB unavailable" }, { status: 503 });
  const p = new URL(req.url).searchParams.get("period");
  const period: Period = p === "quarter" || p === "year" ? p : "month";
  const range = periodRange(period);
  const [invoices, expenses] = await Promise.all([
    prisma.invoice.findMany({
      where: { status: { in: ["SENT", "OVERDUE", "PAID"] } },
      select: { total: true, taxRate: true, status: true, dueDate: true, paidAt: true, payments: { select: { amount: true, paidAt: true, method: true } } },
    }),
    prisma.expense.findMany({ where: { spentAt: { gte: range.from, lt: range.to } }, select: { amount: true, spentAt: true } }),
  ]);
  return NextResponse.json({ period, from: range.from, to: range.to, ...moneySummary(invoices, expenses, range) });
}

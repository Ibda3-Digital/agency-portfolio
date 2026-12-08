import { NextResponse } from "next/server";
import { z } from "zod";
import { requireFinance } from "@/lib/authz";
import { prisma, hasPrisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";
import { EXPENSE_CATEGORIES, PAYMENT_METHODS, periodRange, type Period } from "@/lib/money";

const createSchema = z.object({
  spentAt: z.string().min(8),
  category: z.enum(EXPENSE_CATEGORIES),
  vendor: z.string().max(160).optional().default(""),
  amount: z.number().positive().max(10_000_000),
  method: z.enum(PAYMENT_METHODS).optional().default("BANK_TRANSFER"),
  notes: z.string().max(1000).optional().default(""),
});

/** Expenses for a period (default: this month). Owner/admin only. */
export async function GET(req: Request) {
  const auth = await requireFinance();
  if (auth.response) return auth.response;
  if (!hasPrisma()) return NextResponse.json({ error: "DB unavailable" }, { status: 503 });
  const p = new URL(req.url).searchParams.get("period");
  const range = periodRange((p === "quarter" || p === "year" ? p : "month") as Period);
  const expenses = await prisma.expense.findMany({ where: { spentAt: { gte: range.from, lt: range.to } }, orderBy: { spentAt: "desc" } });
  return NextResponse.json({ expenses });
}

export async function POST(req: Request) {
  const auth = await requireFinance();
  if (auth.response) return auth.response;
  const { session } = auth;
  if (!hasPrisma()) return NextResponse.json({ error: "DB unavailable" }, { status: 503 });
  const parsed = createSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid expense" }, { status: 400 });
  const spentAt = new Date(parsed.data.spentAt);
  if (Number.isNaN(spentAt.getTime())) return NextResponse.json({ error: "Invalid date" }, { status: 400 });
  const expense = await prisma.expense.create({ data: { ...parsed.data, spentAt, createdById: session.userId, createdByName: session.fullName } });
  await logAudit({ userId: session.userId, userName: session.fullName, action: "CREATE_EXPENSE", entity: "expense", entityId: expense.id, details: { amount: expense.amount, category: expense.category } });
  return NextResponse.json(expense, { status: 201 });
}

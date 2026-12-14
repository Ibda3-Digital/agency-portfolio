import { NextResponse } from "next/server";
import { requireFinance } from "@/lib/authz";
import { prisma, hasPrisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";

/** Deletes an expense entered by mistake. Owner/admin only, audited. */
export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireFinance();
  if (auth.response) return auth.response;
  const { session } = auth;
  if (!hasPrisma()) return NextResponse.json({ error: "DB unavailable" }, { status: 503 });
  const { id } = await params;
  const existing = await prisma.expense.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await prisma.expense.delete({ where: { id } });
  await logAudit({ userId: session.userId, userName: session.fullName, action: "DELETE_EXPENSE", entity: "expense", entityId: id, details: { amount: existing.amount, category: existing.category } });
  return NextResponse.json({ success: true });
}

import { NextResponse } from "next/server";
import { requireFinance } from "@/lib/authz";
import { prisma, hasPrisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";
import { statusAfterPayments, lastPaymentDate } from "@/lib/money";

/** Removes a payment recorded by mistake and recalculates the invoice status. Owner/admin only, audited. */
export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string; paymentId: string }> }) {
  const auth = await requireFinance();
  if (auth.response) return auth.response;
  const { session } = auth;
  if (!hasPrisma()) return NextResponse.json({ error: "DB unavailable" }, { status: 503 });
  const { id, paymentId } = await params;
  const result = await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM invoices WHERE id = ${id} FOR UPDATE`;
    const payment = await tx.invoicePayment.findFirst({ where: { id: paymentId, invoiceId: id } });
    if (!payment) return null;
    await tx.invoicePayment.delete({ where: { id: paymentId } });
    const invoice = await tx.invoice.findUnique({ where: { id }, include: { payments: true } });
    if (!invoice) return null;
    const status = statusAfterPayments(invoice);
    await tx.invoice.update({ where: { id }, data: { status, paidAt: status === "PAID" ? lastPaymentDate(invoice) : null } });
    return { payment, status };
  });
  if (!result) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await logAudit({ userId: session.userId, userName: session.fullName, action: "DELETE_PAYMENT", entity: "invoice", entityId: id, details: { amount: result.payment.amount, method: result.payment.method, paidAt: result.payment.paidAt.toISOString() } });
  return NextResponse.json({ success: true, invoiceStatus: result.status });
}

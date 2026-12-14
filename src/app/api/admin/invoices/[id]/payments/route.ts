import { NextResponse } from "next/server";
import { z } from "zod";
import { requireFinance } from "@/lib/authz";
import { prisma, hasPrisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";
import { PAYMENT_METHODS, paymentError, statusAfterPayments, lastPaymentDate, balanceOf, paidAmount } from "@/lib/money";

const bodySchema = z.object({
  amount: z.number().positive(),
  method: z.enum(PAYMENT_METHODS),
  paidAt: z.string().min(8),
  reference: z.string().max(120).optional().default(""),
  /** Generated once per form: a double submit returns the first payment instead of recording two. */
  idempotencyKey: z.string().min(8).max(80).optional(),
});

/** Payments of one invoice, with the paid amount and the balance. Owner/admin only. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireFinance();
  if (auth.response) return auth.response;
  if (!hasPrisma()) return NextResponse.json({ error: "DB unavailable" }, { status: 503 });
  const { id } = await params;
  const invoice = await prisma.invoice.findUnique({ where: { id }, include: { payments: { orderBy: { paidAt: "asc" } } } });
  if (!invoice) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ payments: invoice.payments, paid: paidAmount(invoice), balance: balanceOf(invoice) });
}

/** Records one payment (partial or full). Locked per invoice so two submits cannot both pass the balance check. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireFinance();
  if (auth.response) return auth.response;
  const { session } = auth;
  if (!hasPrisma()) return NextResponse.json({ error: "DB unavailable" }, { status: 503 });
  const { id } = await params;
  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid payment" }, { status: 400 });
  const data = parsed.data;
  const paidAt = new Date(data.paidAt);

  try {
    const result = await prisma.$transaction(async (tx) => {
      if (data.idempotencyKey) {
        const existing = await tx.invoicePayment.findUnique({ where: { idempotencyKey: data.idempotencyKey } });
        if (existing) return { status: 200 as const, payment: existing, duplicate: true };
      }
      await tx.$queryRaw`SELECT id FROM invoices WHERE id = ${id} FOR UPDATE`;
      const invoice = await tx.invoice.findUnique({ where: { id }, include: { payments: true } });
      if (!invoice) return { status: 404 as const, error: "Not found" };
      const err = paymentError(invoice, data.amount, data.method, paidAt);
      if (err) return { status: 409 as const, error: err };
      const payment = await tx.invoicePayment.create({
        data: { invoiceId: id, amount: data.amount, method: data.method, paidAt, reference: data.reference, idempotencyKey: data.idempotencyKey ?? null, createdById: session.userId, createdByName: session.fullName },
      });
      const after = { ...invoice, payments: [...invoice.payments, payment] };
      const status = statusAfterPayments(after);
      await tx.invoice.update({ where: { id }, data: { status, paidAt: status === "PAID" ? lastPaymentDate(after) : null } });
      return { status: 201 as const, payment, invoiceStatus: status, balance: balanceOf({ ...after, status }) };
    });
    if ("error" in result) return NextResponse.json({ error: result.error }, { status: result.status });
    if (!("duplicate" in result)) {
      await logAudit({ userId: session.userId, userName: session.fullName, action: "RECORD_PAYMENT", entity: "invoice", entityId: id, details: { amount: data.amount, method: data.method, paidAt: data.paidAt } });
    }
    return NextResponse.json(result, { status: result.status });
  } catch (e) {
    // A racing duplicate of the same idempotency key lands on the unique index.
    if (e && typeof e === "object" && "code" in e && (e as { code?: string }).code === "P2002") {
      return NextResponse.json({ error: "This payment was already recorded." }, { status: 409 });
    }
    return NextResponse.json({ error: "Could not record the payment." }, { status: 500 });
  }
}

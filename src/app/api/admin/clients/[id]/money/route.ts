import { NextResponse } from "next/server";
import { requireFinance } from "@/lib/authz";
import { prisma, hasPrisma } from "@/lib/prisma";
import { clientMoney } from "@/lib/client-money";

export const dynamic = "force-dynamic";

/** Agreed price, received, remaining and the client's invoices with payments. Owner/admin only. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireFinance();
  if (auth.response) return auth.response;
  if (!hasPrisma()) return NextResponse.json({ error: "DB unavailable" }, { status: 503 });
  const { id } = await params;
  const client = await prisma.client.findUnique({ where: { id }, select: { id: true, contractValue: true, prospectId: true } });
  if (!client) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const offerWhere = client.prospectId ? { OR: [{ clientId: id }, { prospectId: client.prospectId }] } : { clientId: id };
  const [offers, contracts, invoices] = await Promise.all([
    prisma.proposal.findMany({ where: offerWhere, select: { amount: true, status: true } }),
    prisma.contract.findMany({ where: { clientId: id }, select: { amount: true, status: true, proposalId: true } }),
    prisma.invoice.findMany({
      where: { clientId: id }, orderBy: { createdAt: "desc" },
      select: { id: true, invoiceNumber: true, total: true, taxRate: true, status: true, dueDate: true, paidAt: true, currency: true, createdAt: true, projectId: true,
        payments: { select: { id: true, amount: true, method: true, paidAt: true, reference: true }, orderBy: { paidAt: "asc" } } },
    }),
  ]);
  return NextResponse.json({ ...clientMoney({ contractValue: client.contractValue, offers, contracts, invoices }), invoices });
}

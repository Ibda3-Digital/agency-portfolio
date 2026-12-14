import { NextResponse } from "next/server";
import { requireFinance } from "@/lib/authz";
import { prisma, hasPrisma } from "@/lib/prisma";
import { isLegacyPaid, paidAmount, round2 } from "@/lib/money";
import { projectPaymentStatus } from "@/lib/project-stages";

/** Invoiced and received for one project, from invoices linked to it. Owner/admin only. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireFinance();
  if (auth.response) return auth.response;
  if (!hasPrisma()) return NextResponse.json({ error: "DB unavailable" }, { status: 503 });
  const { id } = await params;
  const project = await prisma.clientProject.findUnique({ where: { id }, select: { budget: true, clientId: true } });
  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const invoices = await prisma.invoice.findMany({
    where: { projectId: id, status: { notIn: ["DRAFT", "CANCELLED"] } },
    select: { total: true, status: true, payments: { select: { amount: true, paidAt: true } } },
  });
  const invoiced = round2(invoices.reduce((s, i) => s + i.total, 0));
  const received = round2(invoices.reduce((s, i) => s + (isLegacyPaid(i) ? i.total : paidAmount(i)), 0));
  return NextResponse.json({ agreed: project.budget, invoiced, received, status: projectPaymentStatus(project.budget, received), invoiceCount: invoices.length, clientId: project.clientId });
}

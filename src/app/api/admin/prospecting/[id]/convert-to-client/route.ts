import { NextResponse } from "next/server";
import { requireTeam } from "@/lib/authz";
import { prisma, hasPrisma } from "@/lib/prisma";
import { clientFromProspect } from "@/lib/prospect-to-client";

type Tx = Parameters<Parameters<typeof prisma.$transaction>[0]>[0];

/** Offers, contracts and projects made for this contact now belong to the client too (never re-pointed if already linked). */
async function linkRecords(tx: Tx, prospectId: string, clientId: string) {
  await tx.proposal.updateMany({ where: { prospectId, clientId: null }, data: { clientId } });
  await tx.contract.updateMany({ where: { prospectId, clientId: null }, data: { clientId } });
  await tx.clientProject.updateMany({ where: { prospectId, clientId: null }, data: { clientId } });
}

/**
 * Converts a prospect into a client (V2). Idempotent: the prospect row is locked and an existing client
 * for it is returned instead of creating a second one. Marks the prospect CONVERTI and logs both sides.
 * Never creates a website enquiry and never contacts anyone.
 */
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireTeam();
  if (auth.response) return auth.response;
  const { session } = auth;
  if (!hasPrisma()) return NextResponse.json({ error: "DB unavailable" }, { status: 503 });
  const { id } = await params;

  const result = await prisma.$transaction(async (tx) => {
    const locked = await tx.$queryRaw<{ id: string }[]>`SELECT id FROM prospects WHERE id = ${id} FOR UPDATE`;
    if (!locked.length) return { status: 404 as const };
    const existing = await tx.client.findFirst({ where: { prospectId: id }, select: { id: true }, orderBy: { createdAt: "asc" } });
    if (existing) { await linkRecords(tx, id, existing.id); return { status: 200 as const, clientId: existing.id, created: false }; }
    const p = await tx.prospect.findUniqueOrThrow({ where: { id } });
    const client = await tx.client.create({
      data: { ...clientFromProspect(p), prospectId: id, accountManagerId: p.ownerUserId ?? session.userId },
    });
    await linkRecords(tx, id, client.id);
    await tx.clientActivity.create({ data: { clientId: client.id, userId: session.userId, userName: session.fullName, actionType: "CLIENT_CREATED", details: "Converted from Sales" } });
    if (p.status !== "CONVERTI") await tx.prospect.update({ where: { id }, data: { status: "CONVERTI" } });
    await tx.prospectActivity.create({
      data: { prospectId: id, userId: session.userId, userName: session.fullName, actionType: "STATUS_CONVERTI", previousStatus: p.status, newStatus: "CONVERTI", details: `Converted to client ${client.id}` },
    });
    return { status: 201 as const, clientId: client.id, created: true };
  });

  if (result.status === 404) return NextResponse.json({ error: "Prospect not found" }, { status: 404 });
  return NextResponse.json({ clientId: result.clientId, created: result.created }, { status: result.status });
}

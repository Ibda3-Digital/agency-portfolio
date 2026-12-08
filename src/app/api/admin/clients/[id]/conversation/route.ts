import { NextResponse } from "next/server";
import { requireTeam } from "@/lib/authz";
import { prisma, hasPrisma } from "@/lib/prisma";

/** The conversation from the client's time as a contact: messages, notes and key steps, newest first. Read-only. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireTeam();
  if (auth.response) return auth.response;
  if (!hasPrisma()) return NextResponse.json({ items: [] });
  const { id } = await params;
  const client = await prisma.client.findUnique({ where: { id }, select: { prospectId: true } });
  if (!client) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (!client.prospectId) return NextResponse.json({ items: [], prospectId: null });
  const pid = client.prospectId;
  const [messages, notes, steps] = await Promise.all([
    prisma.outreachMessage.findMany({ where: { prospectId: pid }, select: { id: true, channel: true, body: true, sentAt: true, sentByName: true, replied: true } }),
    prisma.prospectNote.findMany({ where: { prospectId: pid }, select: { id: true, content: true, createdAt: true, authorName: true } }),
    prisma.prospectActivity.findMany({ where: { prospectId: pid, actionType: { in: ["CREATED", "STATUS_REPONDU", "MARKED_REPLIED", "PROPOSAL_ACCEPTED", "STATUS_CONVERTI", "STATUS_CLIENT"] } }, select: { id: true, actionType: true, details: true, createdAt: true, userName: true } }),
  ]);
  const items = [
    ...messages.map((m) => ({ id: `m-${m.id}`, kind: "message" as const, at: m.sentAt, who: m.sentByName, text: m.body, meta: `${m.channel}${m.replied ? " · replied" : ""}` })),
    ...notes.map((n) => ({ id: `n-${n.id}`, kind: "note" as const, at: n.createdAt, who: n.authorName, text: n.content, meta: "" })),
    ...steps.map((a) => ({ id: `a-${a.id}`, kind: "step" as const, at: a.createdAt, who: a.userName, text: a.details ?? a.actionType, meta: a.actionType })),
  ].sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());
  return NextResponse.json({ items, prospectId: pid });
}

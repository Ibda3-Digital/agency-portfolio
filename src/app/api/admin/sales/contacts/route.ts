import { NextResponse } from "next/server";
import { requireTeam } from "@/lib/authz";
import { prisma, hasPrisma } from "@/lib/prisma";

/**
 * V2 Sales contacts (board, Contacts and Archive).
 *   ?archive=1  archived contacts only (searchable, paginated); otherwise active contacts only.
 *   ?q=         name, phone, Instagram, email, business need, sector.
 * Reads only. Price offered is a sales figure, visible to the sales team.
 */
const PAGE = 50;
const SELECT = {
  id: true, name: true, phone: true, whatsappLink: true, instagram: true, email: true, website: true, sector: true,
  source: true, status: true, businessNeed: true, nextStep: true, proposalAmount: true, followUpDate: true,
  createdAt: true, updatedAt: true, lastActionAt: true, archivedAt: true, archivedReason: true, archivedByName: true,
  owner: { select: { id: true, fullName: true, avatarInitials: true } },
  adCampaign: { select: { id: true, name: true } },
  spawnedClients: { select: { id: true }, take: 1 },
} as const;

export async function GET(req: Request) {
  const auth = await requireTeam();
  if (auth.response) return auth.response;
  if (!hasPrisma()) return NextResponse.json({ contacts: [], total: 0 });
  const sp = new URL(req.url).searchParams;
  const archive = sp.get("archive") === "1";
  const q = sp.get("q")?.trim() ?? "";
  const page = Math.max(1, Number(sp.get("page")) || 1);
  const search = q
    ? { OR: ["name", "phone", "instagram", "email", "businessNeed", "sector"].map((f) => ({ [f]: { contains: q.replace(/^@/, ""), mode: "insensitive" as const } })) }
    : {};
  const where = { AND: [search, archive ? { archivedAt: { not: null } } : { archivedAt: null }] };
  const [contacts, total] = await Promise.all([
    prisma.prospect.findMany({
      where, select: SELECT,
      orderBy: archive ? [{ archivedAt: "desc" }, { name: "asc" }] : [{ updatedAt: "desc" }],
      take: archive ? PAGE : 1000, skip: archive ? (page - 1) * PAGE : 0,
    }),
    prisma.prospect.count({ where }),
  ]);
  return NextResponse.json({ contacts, total, page, pageSize: archive ? PAGE : total });
}

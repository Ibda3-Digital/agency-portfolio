import { NextResponse } from "next/server";
import { requireTeam } from "@/lib/authz";
import { prisma, hasPrisma, ANY_ARCHIVE_STATE } from "@/lib/prisma";

export async function GET(req: Request) {
  const auth = await requireTeam();
  if (auth.response) return auth.response;
  if (!hasPrisma()) return NextResponse.json({ duplicates: [] });

  const url = new URL(req.url);
  const name = url.searchParams.get("name") || "";
  const phone = url.searchParams.get("phone") || "";
  const instagram = url.searchParams.get("instagram") || "";
  const excludeId = url.searchParams.get("excludeId") || undefined;

  const conditions: Record<string, unknown>[] = [];

  if (phone && phone.length >= 6) {
    const digits = phone.replace(/\D/g, "");
    conditions.push({ phone: { contains: digits.slice(-8) } });
  }
  if (instagram && instagram.length >= 2) {
    const handle = instagram.replace(/^@/, "").trim();
    // Handles are stored as typed, with or without "@": match both.
    conditions.push({ instagram: { equals: handle, mode: "insensitive" } }, { instagram: { equals: `@${handle}`, mode: "insensitive" } });
  }
  if (name && name.length >= 3) {
    conditions.push({ name: { contains: name, mode: "insensitive" } });
  }

  if (conditions.length === 0) return NextResponse.json({ duplicates: [] });

  // Archived contacts are included (flagged) so adding one again restores it instead of duplicating it.
  const where: Record<string, unknown> = { AND: [{ OR: conditions }, ANY_ARCHIVE_STATE] };
  if (excludeId) where.id = { not: excludeId };

  const duplicates = await prisma.prospect.findMany({
    where,
    select: { id: true, name: true, phone: true, instagram: true, sector: true, status: true, neighborhood: true, archivedAt: true },
    take: 5,
  });

  return NextResponse.json({ duplicates });
}

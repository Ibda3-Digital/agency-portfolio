import { NextResponse } from "next/server";
import { requireTeam } from "@/lib/authz";
import { prisma, hasPrisma } from "@/lib/prisma";

/** Campaign names only, so any team member can say which ad a contact came from. No spend or revenue here. */
export async function GET() {
  const auth = await requireTeam();
  if (auth.response) return auth.response;
  if (!hasPrisma()) return NextResponse.json([]);
  const list = await prisma.adCampaign.findMany({ select: { id: true, name: true, platform: true, status: true }, orderBy: [{ status: "asc" }, { createdAt: "desc" }] });
  return NextResponse.json(list);
}

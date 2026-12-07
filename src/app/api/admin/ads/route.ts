import { NextResponse } from "next/server";
import { z } from "zod";
import { requireFinance } from "@/lib/authz";
import { prisma, hasPrisma } from "@/lib/prisma";
import { AD_PLATFORMS } from "@/lib/ads";

const createSchema = z.object({
  platform: z.enum(AD_PLATFORMS),
  name: z.string().min(1).max(160),
  dailyBudget: z.number().min(0).max(1_000_000).optional().default(0),
});

/** Ad campaigns with their weekly results. Spend is money, so owner/admin only. Tracking only: nothing is sent to ad platforms. */
export async function GET() {
  const auth = await requireFinance();
  if (auth.response) return auth.response;
  if (!hasPrisma()) return NextResponse.json({ error: "DB unavailable" }, { status: 503 });
  const campaigns = await prisma.adCampaign.findMany({ orderBy: { createdAt: "desc" }, include: { results: { orderBy: { weekStart: "asc" } } } });
  return NextResponse.json({ campaigns });
}

export async function POST(req: Request) {
  const auth = await requireFinance();
  if (auth.response) return auth.response;
  const { session } = auth;
  if (!hasPrisma()) return NextResponse.json({ error: "DB unavailable" }, { status: 503 });
  const parsed = createSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid campaign" }, { status: 400 });
  const campaign = await prisma.adCampaign.create({ data: { ...parsed.data, createdById: session.userId, createdByName: session.fullName } });
  return NextResponse.json(campaign, { status: 201 });
}

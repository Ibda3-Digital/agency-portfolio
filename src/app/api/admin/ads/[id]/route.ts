import { NextResponse } from "next/server";
import { z } from "zod";
import { requireFinance } from "@/lib/authz";
import { prisma, hasPrisma } from "@/lib/prisma";
import { AD_STATUSES } from "@/lib/ads";

const patchSchema = z.object({ status: z.enum(AD_STATUSES).optional(), name: z.string().min(1).max(160).optional(), dailyBudget: z.number().min(0).max(1_000_000).optional() });

/** Marks a campaign live, paused or ended in this tracker (the platform itself is not touched). */
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireFinance();
  if (auth.response) return auth.response;
  if (!hasPrisma()) return NextResponse.json({ error: "DB unavailable" }, { status: 503 });
  const { id } = await params;
  const parsed = patchSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid update" }, { status: 400 });
  const exists = await prisma.adCampaign.findUnique({ where: { id }, select: { id: true } });
  if (!exists) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(await prisma.adCampaign.update({ where: { id }, data: parsed.data }));
}

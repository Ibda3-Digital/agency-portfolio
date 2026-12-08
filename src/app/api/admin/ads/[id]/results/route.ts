import { NextResponse } from "next/server";
import { z } from "zod";
import { requireFinance } from "@/lib/authz";
import { prisma, hasPrisma } from "@/lib/prisma";
import { weekStartOf, resultError } from "@/lib/ads";

const bodySchema = z.object({
  weekOf: z.string().min(8),
  spend: z.number().min(0), conversations: z.number().int().min(0), qualified: z.number().int().min(0),
  conversions: z.number().int().min(0), revenue: z.number().min(0),
});

/** Enters (or corrects) one week of results for a campaign: one row per campaign and week. */
export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireFinance();
  if (auth.response) return auth.response;
  if (!hasPrisma()) return NextResponse.json({ error: "DB unavailable" }, { status: 503 });
  const { id } = await params;
  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid results" }, { status: 400 });
  const err = resultError(parsed.data);
  if (err) return NextResponse.json({ error: err }, { status: 400 });
  const exists = await prisma.adCampaign.findUnique({ where: { id }, select: { id: true } });
  if (!exists) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const weekStart = weekStartOf(new Date(parsed.data.weekOf));
  const { weekOf: _w, ...values } = parsed.data;
  void _w;
  const row = await prisma.adResult.upsert({ where: { campaignId_weekStart: { campaignId: id, weekStart } }, create: { campaignId: id, weekStart, ...values }, update: values });
  return NextResponse.json(row);
}

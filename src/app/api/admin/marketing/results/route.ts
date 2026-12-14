import { NextResponse } from "next/server";
import { requireTeam, canSeeFinance } from "@/lib/authz";
import { prisma, hasPrisma } from "@/lib/prisma";
import { adTotals } from "@/lib/ads";

export const dynamic = "force-dynamic";

/**
 * Marketing results: per ad campaign, the weekly figures entered by hand plus the contacts actually
 * linked to it in Sales (and how many became clients); content published per channel.
 * Spend, revenue and acquisition cost are money: owner/admin only. Read-only.
 */
export async function GET() {
  const auth = await requireTeam();
  if (auth.response) return auth.response;
  if (!hasPrisma()) return NextResponse.json({ campaigns: [], content: [] });
  const finance = await canSeeFinance(auth.session);
  const [campaigns, linked, won, published] = await Promise.all([
    prisma.adCampaign.findMany({ orderBy: { createdAt: "desc" }, select: { id: true, name: true, platform: true, status: true, results: { select: { spend: true, conversations: true, qualified: true, conversions: true, revenue: true } } } }),
    prisma.prospect.groupBy({ by: ["adCampaignId"], where: { adCampaignId: { not: null }, OR: [{ archivedAt: null }, { archivedAt: { not: null } }] }, _count: { _all: true } }),
    prisma.prospect.groupBy({ by: ["adCampaignId"], where: { adCampaignId: { not: null }, status: { in: ["CONVERTI", "CLIENT"] }, OR: [{ archivedAt: null }, { archivedAt: { not: null } }] }, _count: { _all: true } }),
    prisma.contentPost.groupBy({ by: ["channel"], where: { status: "PUBLISHED", archivedAt: null }, _count: { _all: true } }),
  ]);
  const count = (rows: { adCampaignId: string | null; _count: { _all: number } }[], id: string) => rows.find((r) => r.adCampaignId === id)?._count._all ?? 0;
  return NextResponse.json({
    finance,
    campaigns: campaigns.map((c) => {
      const t = adTotals(c.results);
      const base = { id: c.id, name: c.name, platform: c.platform, status: c.status, messages: t.conversations, interested: t.qualified, newClients: t.conversions, linkedContacts: count(linked, c.id), linkedClients: count(won, c.id) };
      return finance ? { ...base, spend: t.spend, revenue: t.revenue, acquisitionCost: t.costPerConversion } : base;
    }),
    content: published.map((p) => ({ channel: p.channel, published: p._count._all })),
  });
}

/** V2 Marketing: ad tracking rules. Pure. Results are entered by hand from the ad platforms; nothing is sent to them. */
export const AD_PLATFORMS = ["META", "INSTAGRAM", "GOOGLE", "TIKTOK", "OTHER"] as const;
export const AD_STATUSES = ["ACTIVE", "PAUSED", "ENDED"] as const;

/** Monday 00:00 (local) of the week containing `d`. */
export function weekStartOf(d: Date): Date {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const dow = (x.getDay() + 6) % 7;
  x.setDate(x.getDate() - dow);
  return x;
}

/** The funnel must narrow: qualified ≤ conversations, conversions ≤ qualified. */
export function resultError(r: { conversations: number; qualified: number; conversions: number }): string | null {
  if (r.qualified > r.conversations) return "Qualified leads cannot exceed conversations.";
  if (r.conversions > r.qualified) return "Conversions cannot exceed qualified leads.";
  return null;
}

type Res = { spend: number; conversations: number; qualified: number; conversions: number; revenue: number };

/** Totals and per-unit costs; a cost is null when there is nothing to divide by. */
export function adTotals(rows: Res[]) {
  const t = rows.reduce((a, r) => ({ spend: a.spend + r.spend, conversations: a.conversations + r.conversations, qualified: a.qualified + r.qualified, conversions: a.conversions + r.conversions, revenue: a.revenue + r.revenue }), { spend: 0, conversations: 0, qualified: 0, conversions: 0, revenue: 0 });
  const per = (a: number, b: number) => (b > 0 ? Math.round((a / b) * 100) / 100 : null);
  return { ...t, costPerConversation: per(t.spend, t.conversations), costPerQualified: per(t.spend, t.qualified), costPerConversion: per(t.spend, t.conversions), roas: t.spend > 0 ? Math.round((t.revenue / t.spend) * 10) / 10 : null };
}

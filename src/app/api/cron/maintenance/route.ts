import { NextResponse } from "next/server";
import { hasPrisma } from "@/lib/prisma";
import { cronAuthorized } from "@/lib/daily-leads-run";
import { isHttps, runMaintenance } from "@/lib/maintenance";

export const dynamic = "force-dynamic";
export const maxDuration = 60; // longest job: performance 50 s (PSI 40 + CrUX 2×5), run in parallel with the rest

const headers = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };

/** Scheduled maintenance. Only over HTTPS with `Authorization: Bearer $CRON_SECRET`; 401 when the secret is unset. */
export async function POST(req: Request) {
  if (!isHttps(req)) return NextResponse.json({ error: "https_required" }, { status: 403, headers });
  if (!cronAuthorized(req.headers.get("authorization"))) return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers });
  if (!hasPrisma()) return NextResponse.json({ error: "unavailable" }, { status: 503, headers });
  const r = await runMaintenance();
  return NextResponse.json({ ok: true, retention: r.retention.ran ? "ran" : r.retention.reason, recovered: r.recovered }, { headers });
}

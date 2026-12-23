import { NextResponse } from "next/server";
import { createRateLimiter } from "@/lib/rate-limit";
import { hasPrisma } from "@/lib/prisma";
import { publicResult } from "@/lib/website-diagnosis-job";

export const dynamic = "force-dynamic";
export const maxDuration = 60; // a poll may pick up a stalled job (recovery) after the response

// Polling every few seconds for ~2 minutes stays well under this.
const limiter = createRateLimiter({ max: 60, windowMs: 60_000 });
const headers = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };

/** The visitor's diagnosis result for a signed token. No contact data; 404 for an invalid or expired token. */
export async function GET(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!limiter.check(ip).allowed) return NextResponse.json({ error: "rate_limited" }, { status: 429, headers });
  const { token } = await params;
  if (token.length > 100) return NextResponse.json({ error: "not_found" }, { status: 404, headers });

  // Split storefront: the admin app owns the data and verifies the token.
  const admin = process.env.ADMIN_API_URL;
  if (admin) {
    try {
      const res = await fetch(new URL(`/api/diagnosis/${encodeURIComponent(token)}`, admin), { cache: "no-store", signal: AbortSignal.timeout(8_000) });
      return NextResponse.json(await res.json(), { status: res.status, headers });
    } catch {
      return NextResponse.json({ error: "unavailable" }, { status: 503, headers });
    }
  }
  if (!hasPrisma()) return NextResponse.json({ error: "unavailable" }, { status: 503, headers });
  try {
    const result = await publicResult(token);
    return result ? NextResponse.json(result, { headers }) : NextResponse.json({ error: "not_found" }, { status: 404, headers });
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 503, headers });
  }
}

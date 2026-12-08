import { NextResponse } from "next/server";
import { requireTeam, canSeeFinance } from "@/lib/authz";
import { hasPrisma } from "@/lib/prisma";
import { getTodayV2 } from "@/lib/dal/today-extras";

export const dynamic = "force-dynamic";

/** V2 Today. Read-only; archived contacts excluded. Money only for the owner and admins. */
export async function GET() {
  const auth = await requireTeam();
  if (auth.response) return auth.response;
  if (!hasPrisma()) return NextResponse.json({ error: "Database not available" }, { status: 503 });
  try {
    return NextResponse.json(await getTodayV2(auth.session.userId, await canSeeFinance(auth.session)));
  } catch {
    return NextResponse.json({ error: "Failed to load today" }, { status: 500 });
  }
}

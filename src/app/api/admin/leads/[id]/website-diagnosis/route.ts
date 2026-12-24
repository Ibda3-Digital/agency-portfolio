import { NextResponse } from "next/server";
import { requireTeam } from "@/lib/authz";
import { hasPrisma } from "@/lib/prisma";
import { getLeadDiagnosis } from "@/lib/website-diagnosis";

export const dynamic = "force-dynamic";

/** The lead's stored V3 diagnosis for its detail page. Read-only: no analysis, no recovery, no AI call. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireTeam();
  if (auth.response) return auth.response;
  if (!hasPrisma()) return NextResponse.json({ error: "Database not available" }, { status: 503 });
  const { id } = await params;
  try {
    return NextResponse.json({ item: await getLeadDiagnosis(id) }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}

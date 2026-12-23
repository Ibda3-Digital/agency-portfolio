import { NextResponse } from "next/server";
import { requireTeam } from "@/lib/authz";
import { hasPrisma } from "@/lib/prisma";
import { listWebsiteDiagnoses } from "@/lib/website-diagnosis";
import { recoverStale } from "@/lib/website-diagnosis-job";

export const maxDuration = 60; // recovery may run a stalled diagnosis after the response

export const dynamic = "force-dynamic";

/** Free-diagnosis requests for the Today page. Read-only; same visibility as the leads list. */
export async function GET() {
  const auth = await requireTeam();
  if (auth.response) return auth.response;
  if (!hasPrisma()) return NextResponse.json({ error: "Database not available" }, { status: 503 });
  try {
    await recoverStale(); // picks up stalled automatic runs/alerts; never throws
    return NextResponse.json(await listWebsiteDiagnoses());
  } catch {
    // e.g. website_diagnoses not created yet: the Today page shows its own message, the rest still loads.
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}

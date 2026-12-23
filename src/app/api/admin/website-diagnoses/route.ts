import { NextResponse } from "next/server";
import { requireTeam } from "@/lib/authz";
import { hasPrisma } from "@/lib/prisma";
import { listWebsiteDiagnoses } from "@/lib/website-diagnosis";

export const dynamic = "force-dynamic";

/** Free-diagnosis requests for the Today page. Read-only; same visibility as the leads list. */
export async function GET() {
  const auth = await requireTeam();
  if (auth.response) return auth.response;
  if (!hasPrisma()) return NextResponse.json({ error: "Database not available" }, { status: 503 });
  try {
    return NextResponse.json(await listWebsiteDiagnoses());
  } catch {
    // e.g. website_diagnoses not created yet: the Today page shows its own message, the rest still loads.
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}

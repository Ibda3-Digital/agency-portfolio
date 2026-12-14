import { NextResponse } from "next/server";
import { requireTeam, canSeeFinance, sessionIsOwner } from "@/lib/authz";

export async function GET() {
  const auth = await requireTeam();
  if (auth.response) return auth.response;
  const { session } = auth;
  // canSeeFinance only drives what the menu shows; finance routes check it again on the server.
  return NextResponse.json({ ...session, canSeeFinance: await canSeeFinance(session), isOwner: await sessionIsOwner(session) });
}

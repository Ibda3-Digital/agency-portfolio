import { NextResponse } from "next/server";
import { hasInternalKey } from "@/lib/internal-auth";
import { intakeLead, leadSchema } from "@/lib/lead-intake";
import { processNewDiagnosis, resultToken } from "@/lib/website-diagnosis-job";

export const maxDuration = 60; // the automatic diagnosis runs here, after the response

/**
 * Server-to-server lead intake for a separate storefront. Disabled (404) unless INTERNAL_API_KEY
 * (32+ characters) is set. Validation, honeypot and rate limiting stay on the storefront; this
 * route still validates the payload and owns de-duplication, assignment, webhook and notification.
 */
export async function POST(req: Request) {
  if (!process.env.INTERNAL_API_KEY) return new NextResponse(null, { status: 404 });
  if (!hasInternalKey(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
  const parsed = leadSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  try {
    const ipHash = typeof (body as { ipHash?: unknown }).ipHash === "string" ? ((body as { ipHash: string }).ipHash.slice(0, 64)) : null;
    const saved = await intakeLead(parsed.data, { ipHash });
    if (saved.limited) return NextResponse.json({ limited: true }, { status: 429 });
    if (saved.diagnosisId && !saved.duplicate) processNewDiagnosis(saved.diagnosisId);
    const token = saved.diagnosisId ? resultToken(saved.diagnosisId) : null;
    const out = { leadId: saved.leadId, duplicate: saved.duplicate, ...(token ? { resultToken: token } : {}) };
    return NextResponse.json(out, { status: saved.duplicate ? 200 : 201 });
  } catch (e) {
    console.error("[internal/leads] Lead could not be saved:", e instanceof Error ? e.message : e);
    return NextResponse.json({ error: "Could not save" }, { status: 503 });
  }
}

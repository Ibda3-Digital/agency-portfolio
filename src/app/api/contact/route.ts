import { NextResponse } from "next/server";
import { contactLimiter } from "@/lib/rate-limit";
import { withApiLogging } from "@/lib/api-logger";
import { intakeLead, leadSchema, type Saved } from "@/lib/lead-intake";
import { forwardLead } from "@/lib/lead-forward";
import { hashIp, processNewDiagnosis, resultToken } from "@/lib/website-diagnosis-job";

// The automatic diagnosis runs after the response (after()); it needs the audit's 15 s budget.
export const maxDuration = 60;

async function contactHandler(req: Request) {
  // Rate limiting: max 3 contact submissions per minute per IP
  const forwarded = req.headers.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() || "unknown";
  const rateResult = contactLimiter.check(ip);
  if (!rateResult.allowed) {
    return NextResponse.json(
      { error: "Too many submissions. Please try again later." },
      {
        status: 429,
        headers: { "Retry-After": String(Math.ceil(rateResult.resetMs / 1000)) },
      },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
  const parsed = leadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  // Honeypot check
  if (parsed.data.website) {
    return NextResponse.json({ success: true });
  }

  try {
    // With ADMIN_API_URL set (split storefront), the admin app owns the lead; otherwise save it here.
    const ipHash = hashIp(ip);
    const saved: Saved = process.env.ADMIN_API_URL ? await forwardLead(parsed.data, ipHash) : await intakeLead(parsed.data, { ipHash });
    if (saved.limited) return NextResponse.json({ error: "Too many submissions. Please try again later." }, { status: 429 });
    if (saved.diagnosisId && !saved.duplicate && !process.env.ADMIN_API_URL) processNewDiagnosis(saved.diagnosisId);
    const token = saved.resultToken ?? (saved.diagnosisId ? resultToken(saved.diagnosisId) : null);
    // The lead id goes only to the request that created the lead (the form needs
    // it to report a failed email). A resubmission never learns an existing id.
    return NextResponse.json(
      { success: true, stored: true, duplicate: saved.duplicate, leadId: saved.duplicate ? null : saved.leadId, ...(token ? { resultToken: token } : {}) },
      { status: saved.duplicate ? 200 : 201 },
    );
  } catch (e) {
    // Not in the CRM. The form still sends its email notification and tells the
    // visitor exactly that, so report the real state instead of a false success.
    console.error("[contact] Lead could not be saved:", e instanceof Error ? e.message : e);
    return NextResponse.json({ success: false, stored: false }, { status: 503 });
  }
}

export const POST = withApiLogging("POST /api/contact", contactHandler);

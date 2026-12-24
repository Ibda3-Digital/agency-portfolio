/**
 * Structured storage for free-diagnosis requests (table website_diagnoses).
 * Writes are best-effort: a failure here (e.g. before the migration is applied) is logged and never
 * breaks lead intake or a staff diagnosis run. Results come only from stored audit evidence.
 */
import { toPublicPerf, type PublicPerf } from "@/lib/website-performance";
import { prisma } from "@/lib/prisma";
import { DIAGNOSIS_SUBJECT, parseDiagnosisMessage } from "@/lib/diagnosis";
import type { Evidence } from "@/lib/website-audit/checks";
import { checkKind, diagnosisEvidence, priorityFindings, resultQuality, scored, SCORING_VERSION, severityScore, type PriorityFinding } from "@/lib/website-audit/severity";

export const DIAGNOSIS_STATUSES = ["NOT_ANALYSED", "QUEUED", "RUNNING", "ANALYSED", "INSUFFICIENT", "UNREADABLE", "FAILED"] as const;
export type DiagnosisStatus = (typeof DIAGNOSIS_STATUSES)[number];

export function siteHostOf(siteUrl: string): string {
  try {
    return new URL(siteUrl).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return "";
  }
}

/** The result columns for one audit. No evidence of the page = no score, never 0. */
export function resultFields(audit: { outcome: string; evidence: Evidence[] }, aiRunId: string | null, at: Date) {
  const evidence = diagnosisEvidence(audit.evidence);
  const { score, coverage } = severityScore(evidence);
  const status: DiagnosisStatus = audit.outcome !== "COMPLETE" ? "UNREADABLE" : score === null ? "INSUFFICIENT" : "ANALYSED";
  const shown = status === "ANALYSED" ? score : null;
  return {
    status,
    auditOutcome: audit.outcome,
    score: shown,
    scoringVersion: SCORING_VERSION,
    resultQuality: resultQuality(evidence, shown),
    coverageKnown: coverage.known,
    coverageTotal: coverage.total,
    findings: priorityFindings(evidence) as unknown as object,
    aiRunId,
    analysedAt: at,
  };
}

type LeadLike = { id: string; subject: string; message: string; createdAt: Date };
type RunLike = { id: string; status: string; evidence: unknown; errorCode: string | null; createdAt: Date };

/** Run statuses written after the site was read (see inbound-diagnosis finish()). */
const AUDITED = new Set(["BLOCKED", "AUDIT_ONLY", "DRAFT_READY", "APPROVED", "SENT", "DISCARDED"]);

/**
 * The backfill row for one historical lead, or null when it isn't a readable diagnosis request.
 * `run` is the lead's latest run that read the site; its evidence is re-scored, never re-fetched.
 * A run whose evidence was redacted or is empty leaves the row NOT_ANALYSED.
 */
export function backfillRow(lead: LeadLike, run: RunLike | null) {
  if (lead.subject !== DIAGNOSIS_SUBJECT) return null;
  const parsed = parseDiagnosisMessage(lead.message);
  if (!parsed) return null;
  const base = { leadId: lead.id, siteUrl: parsed.siteUrl, siteHost: siteHostOf(parsed.siteUrl), locale: parsed.locale, source: "BACKFILL", submittedAt: lead.createdAt };
  const evidence = Array.isArray(run?.evidence) ? (run!.evidence as Evidence[]) : [];
  if (!run || !AUDITED.has(run.status) || evidence.length === 0) return { ...base, status: "NOT_ANALYSED" as DiagnosisStatus };
  // The run row doesn't keep the audit outcome: BLOCKED is explicit; otherwise the evidence decides
  // (too few content checks = INSUFFICIENT), and the stored outcome stays unknown (null).
  const outcome = run.status === "BLOCKED" ? "BLOCKED" : "COMPLETE";
  return { ...base, ...resultFields({ outcome, evidence }, run.id, run.createdAt), auditOutcome: run.status === "BLOCKED" ? "BLOCKED" : null };
}

/**
 * Called by intakeLead for a new diagnosis lead. Returns the row id, or null (not a diagnosis, or not
 * recorded). `job` is the initial automatic-run state (see website-diagnosis-job initialJobState).
 */
export async function recordDiagnosisSubmission(
  lead: LeadLike,
  extra: { ipHash?: string | null; job?: () => Promise<{ status: string; lastError: string | null }> } = {},
): Promise<string | null> {
  const parsed = lead.subject === DIAGNOSIS_SUBJECT ? parseDiagnosisMessage(lead.message) : null;
  if (!parsed) return null;
  try {
    const job = extra.job ? await extra.job() : { status: "NOT_ANALYSED", lastError: null };
    const row = await prisma.websiteDiagnosis.upsert({
      where: { leadId: lead.id },
      create: {
        leadId: lead.id, siteUrl: parsed.siteUrl, siteHost: siteHostOf(parsed.siteUrl), locale: parsed.locale, source: "FORM", submittedAt: lead.createdAt,
        ipHash: extra.ipHash ?? null, notifyStatus: "PENDING", ...job,
      },
      update: {},
      select: { id: true },
    });
    return row.id;
  } catch (e) {
    console.error("[website-diagnosis] submission not recorded:", e instanceof Error ? e.name : typeof e);
    return null;
  }
}

/** Called by the staff diagnosis run once the site was read. */
export async function recordAuditResult(lead: LeadLike, audit: { outcome: string; evidence: Evidence[] }, aiRunId: string): Promise<void> {
  const parsed = parseDiagnosisMessage(lead.message);
  if (!parsed) return;
  try {
    const result = resultFields(audit, aiRunId, new Date());
    await prisma.websiteDiagnosis.upsert({
      where: { leadId: lead.id },
      create: { leadId: lead.id, siteUrl: parsed.siteUrl, siteHost: siteHostOf(parsed.siteUrl), locale: parsed.locale, source: "FORM", submittedAt: lead.createdAt, ...result },
      update: result,
    });
  } catch (e) {
    console.error("[website-diagnosis] result not recorded:", e instanceof Error ? e.name : typeof e);
  }
}

export type DiagnosisListItem = {
  id: string;
  leadId: string;
  siteUrl: string;
  siteHost: string;
  status: DiagnosisStatus;
  score: number | null;
  coverage: { known: number; total: number } | null;
  findings: PriorityFinding[];
  submittedAt: string;
  analysedAt: string | null;
  contact: { name: string; email: string; phone: string | null };
  leadStatus: string;
  /** Submitted in the last 24 h and the lead is still NEW. */
  isNew: boolean;
  repeatCount: number;
  notifyStatus: string;
  auditOutcome: string | null;
  /** complete | partial | unverifiable; null = scored before V2. */
  quality: string | null;
  scoringVersion: number;
  /** Mobile performance (separate from score) and why it has no numbers. */
  perf: PublicPerf;
  perfError: string | null;
  evidence: { id: string; check: string; status: string; observed: string; sourceUrl: string; kind: "verified" | "heuristic"; scored: boolean; na: boolean }[];
};

type ListRow = {
  id: string; leadId: string; siteUrl: string; siteHost: string; status: string; score: number | null;
  coverageKnown: number | null; coverageTotal: number | null; findings: unknown; submittedAt: Date; analysedAt: Date | null;
  lead: { fullName: string; email: string; phone: string | null; status: string };
  repeatCount?: number; notifyStatus?: string; auditOutcome?: string | null; evidence?: unknown;
  resultQuality?: string | null; scoringVersion?: number | null;
  perfStatus?: string | null; perfData?: unknown; perfError?: string | null;
};

/** A score is shown only for ANALYSED rows: anything else reads "Not analysed", never 0/100. */
export function toListItem(r: ListRow, now = Date.now()): DiagnosisListItem {
  return {
    id: r.id,
    leadId: r.leadId,
    siteUrl: r.siteUrl,
    siteHost: r.siteHost,
    status: (DIAGNOSIS_STATUSES as readonly string[]).includes(r.status) ? (r.status as DiagnosisStatus) : "NOT_ANALYSED",
    score: r.status === "ANALYSED" ? r.score : null,
    coverage: r.coverageTotal ? { known: r.coverageKnown ?? 0, total: r.coverageTotal } : null,
    findings: Array.isArray(r.findings) ? (r.findings as unknown as PriorityFinding[]) : [],
    submittedAt: r.submittedAt.toISOString(),
    analysedAt: r.analysedAt?.toISOString() ?? null,
    contact: { name: r.lead.fullName, email: r.lead.email, phone: r.lead.phone },
    leadStatus: r.lead.status,
    isNew: r.lead.status === "NEW" && r.submittedAt.getTime() > now - 24 * 3600_000,
    repeatCount: r.repeatCount ?? 0,
    notifyStatus: r.notifyStatus ?? "NONE",
    auditOutcome: r.auditOutcome ?? null,
    quality: r.resultQuality ?? null,
    scoringVersion: r.scoringVersion ?? 1,
    perf: toPublicPerf(r),
    perfError: r.perfError ?? null,
    evidence: Array.isArray(r.evidence)
      ? (r.evidence as Evidence[]).map((e, _i, all) => ({ id: e.id, check: e.check, status: e.status, observed: e.observed, sourceUrl: e.sourceUrl, kind: checkKind(e.id), scored: scored(e, all), na: !!e.na }))
      : [],
  };
}

/** Latest diagnosis requests for the admin Today page, plus counts per status. TEST leads are left out. */
export async function listWebsiteDiagnoses(take = 20): Promise<{ items: DiagnosisListItem[]; counts: Record<DiagnosisStatus | "ALL", number> }> {
  const where = { lead: { status: { not: "TEST" } } };
  const [rows, grouped] = await Promise.all([
    prisma.websiteDiagnosis.findMany({
      where,
      orderBy: { submittedAt: "desc" },
      take,
      include: { lead: { select: { fullName: true, email: true, phone: true, status: true } } },
    }),
    prisma.websiteDiagnosis.groupBy({ by: ["status"], where, _count: { _all: true } }),
  ]);
  const counts = Object.fromEntries(["ALL", ...DIAGNOSIS_STATUSES].map((k) => [k, 0])) as Record<DiagnosisStatus | "ALL", number>;
  for (const g of grouped) {
    if (g.status in counts) counts[g.status as DiagnosisStatus] = g._count._all;
    counts.ALL += g._count._all;
  }
  return { items: rows.map((r) => toListItem(r)), counts };
}

/** The stored automatic diagnosis of one lead (TEST leads included), or null. Read-only: never runs an analysis. */
export async function getLeadDiagnosis(leadId: string): Promise<DiagnosisListItem | null> {
  const r = await prisma.websiteDiagnosis.findUnique({
    where: { leadId },
    include: { lead: { select: { fullName: true, email: true, phone: true, status: true } } },
  });
  return r ? toListItem(r) : null;
}

type BackfillDb = Pick<import("@prisma/client").PrismaClient, "lead" | "websiteDiagnosis">;

/**
 * Creates a row for every historical diagnosis lead that has none. Idempotent: existing rows are never
 * touched (skipDuplicates + only leads without a row), so it can be re-run. No site is fetched.
 * Dry run unless apply is true.
 */
export async function backfillWebsiteDiagnoses(db: BackfillDb, { apply }: { apply: boolean }) {
  const leads = await db.lead.findMany({
    where: { subject: DIAGNOSIS_SUBJECT, websiteDiagnosis: { is: null } },
    select: {
      id: true, subject: true, message: true, createdAt: true,
      aiRuns: { where: { status: { in: [...AUDITED] } }, orderBy: { createdAt: "desc" }, take: 1, select: { id: true, status: true, evidence: true, errorCode: true, createdAt: true } },
    },
  });
  const rows: NonNullable<ReturnType<typeof backfillRow>>[] = [];
  let unreadable = 0;
  for (const l of leads) {
    const row = backfillRow(l, l.aiRuns[0] ?? null);
    if (row) rows.push(row);
    else unreadable++;
  }
  const byStatus = Object.fromEntries(DIAGNOSIS_STATUSES.map((s) => [s, rows.filter((r) => r.status === s).length]));
  const created = apply && rows.length ? (await db.websiteDiagnosis.createMany({ data: rows, skipDuplicates: true })).count : 0;
  return { candidates: leads.length, rows: rows.length, unparsable: unreadable, byStatus, created, applied: apply };
}

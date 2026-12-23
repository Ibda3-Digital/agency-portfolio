/**
 * Automatic free diagnosis (Phase 3-5): result tokens, DB rate limits, the bounded audit job,
 * the Telegram alert and 30-day repeat detection. No AI call anywhere here: the result is the
 * existing evidence-based audit (safeFetch, SSRF rules) scored by severity.ts.
 *
 * Off by default: the audit runs automatically only with DIAGNOSIS_AUTORUN=on. The Telegram alert
 * is sent only when TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID are set. Every write is best-effort:
 * without the 20261223 migration, lead intake behaves exactly as before.
 */
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { after } from "next/server";
import { Prisma } from "@prisma/client";
import { PERF_STALE_MS, perfEnabled, perfRecovery, runPerformanceJob, toPublicPerf, type PublicPerf } from "@/lib/website-performance";
import { prisma } from "@/lib/prisma";
import { SITE_URL } from "@/lib/site";
import { auditWebsite } from "@/lib/website-audit";
import type { Evidence } from "@/lib/website-audit/checks";
import { checkKind, diagnosisEvidence, SCORING_VERSION, scored as isScored } from "@/lib/website-audit/severity";
import { resultFields, siteHostOf } from "@/lib/website-diagnosis";
import { parseDiagnosisMessage } from "@/lib/diagnosis";

export const MAX_ATTEMPTS = 2; // one retry: the audit itself already retries nothing and never throws for the site
export const STALE_MS = 90_000; // a RUNNING claim older than this crashed (audit budget is 15 s)
export const QUEUE_GRACE_MS = 15_000; // a QUEUED job not claimed after this is picked up by recovery
export const REPEAT_WINDOW_MS = 30 * 24 * 3600_000;
export const RESULT_TTL_MS = 30 * 24 * 3600_000; // visitor result link lifetime
export const REUSE_RESULT_MS = 24 * 3600_000; // same site analysed recently: reuse, don't re-fetch
export const IP_DAILY_MAX = 10; // diagnosis submissions per IP per 24 h (beyond: 429, no lead)
export const IP_HOURLY_AUTO = 5; // automatic audits per IP per hour (beyond: team reviews it)
const HOURLY_CAP_DEFAULT = 30; // automatic audits per hour, all visitors (DIAGNOSIS_HOURLY_CAP)
const NOTIFY_MAX = 3;
/** A SENDING claim untouched this long crashed mid-send: retried (bounded by NOTIFY_MAX), so a duplicate is possible but a silent miss is not. */
export const NOTIFY_STALE_MS = 5 * 60_000;
const TELEGRAM_TIMEOUT_MS = 8_000;

type Db = typeof prisma;
const log = (what: string, e: unknown) => console.error(`[website-diagnosis] ${what}:`, e instanceof Error ? e.name : typeof e);

export const autorunEnabled = () => process.env.DIAGNOSIS_AUTORUN === "on";
const hourlyCap = () => Math.max(0, Number(process.env.DIAGNOSIS_HOURLY_CAP) || HOURLY_CAP_DEFAULT);
const secret = () => process.env.DIAGNOSIS_TOKEN_SECRET || process.env.JWT_SECRET || "";

// ─── Tokens and IP hashes ────────────────────────────────────────

const mac = (key: string, v: string) => createHmac("sha256", key).update(v).digest("base64url").slice(0, 32);

/** `<id>.<hmac>`: unguessable, nothing stored, re-issuable for a repeat. Null without a secret. */
export function resultToken(id: string): string | null {
  const k = secret();
  return k ? `${id}.${mac(k, `wd:${id}`)}` : null;
}

/** The diagnosis id a token is valid for, or null. Constant-time comparison. */
export function verifyResultToken(token: string): string | null {
  const k = secret();
  const m = /^([a-z0-9]{10,40})\.([A-Za-z0-9_-]{32})$/.exec(token);
  if (!k || !m) return null;
  const want = Buffer.from(mac(k, `wd:${m[1]}`));
  const got = Buffer.from(m[2]);
  return want.length === got.length && timingSafeEqual(want, got) ? m[1] : null;
}

/** Keyed hash of the client IP: compares submissions without storing the address. */
export function hashIp(ip: string | null | undefined): string | null {
  const k = secret();
  if (!ip || ip === "unknown" || !k) return null;
  return createHash("sha256").update(`${k}\nip\n${ip}`).digest("hex").slice(0, 32);
}

// ─── Intake: limits, repeats, the new row ────────────────────────

/** True when this IP already sent IP_DAILY_MAX diagnosis requests in 24 h. Fails open (no table, no hash). */
export async function ipOverDailyLimit(ipHash: string | null, db: Db = prisma): Promise<boolean> {
  if (!ipHash) return false;
  try {
    const n = await db.websiteDiagnosis.count({ where: { ipHash, createdAt: { gte: new Date(Date.now() - 24 * 3600_000) } } });
    return n >= IP_DAILY_MAX;
  } catch (e) {
    log("rate limit not checked", e);
    return false;
  }
}

/**
 * Same site (normalized host) and same email within 30 days: the earlier request, with this repeat
 * appended to its history. No new lead, audit or alert. Null when it isn't a repeat (or no table).
 */
export async function findRepeat(email: string, message: string, db: Db = prisma): Promise<{ id: string; leadId: string } | null> {
  const parsed = parseDiagnosisMessage(message);
  const host = parsed ? siteHostOf(parsed.siteUrl) : "";
  if (!parsed || !host) return null;
  try {
    const prev = await db.websiteDiagnosis.findFirst({
      where: { siteHost: host, submittedAt: { gte: new Date(Date.now() - REPEAT_WINDOW_MS) }, lead: { email: { equals: email.trim(), mode: "insensitive" } } },
      orderBy: { submittedAt: "desc" },
      select: { id: true, leadId: true, repeatHistory: true },
    });
    if (!prev) return null;
    const now = new Date();
    const history = [...(Array.isArray(prev.repeatHistory) ? prev.repeatHistory : []), { at: now.toISOString(), locale: parsed.locale }].slice(-20);
    await db.websiteDiagnosis.update({ where: { id: prev.id }, data: { repeatCount: { increment: 1 }, lastRepeatAt: now, repeatHistory: history } });
    return { id: prev.id, leadId: prev.leadId };
  } catch (e) {
    log("repeat not checked", e);
    return null;
  }
}

/** Initial job state for a new request: QUEUED only when autorun is on and under the IP and hourly caps. */
export async function initialJobState(ipHash: string | null, db: Db = prisma): Promise<{ status: string; lastError: string | null }> {
  if (!autorunEnabled()) return { status: "NOT_ANALYSED", lastError: null };
  const hourAgo = new Date(Date.now() - 3600_000);
  const [mine, all] = await Promise.all([
    ipHash ? db.websiteDiagnosis.count({ where: { ipHash, createdAt: { gte: hourAgo }, attempts: { gt: 0 } } }) : 0,
    db.websiteDiagnosis.count({ where: { claimedAt: { gte: hourAgo } } }),
  ]);
  if (mine >= IP_HOURLY_AUTO) return { status: "NOT_ANALYSED", lastError: "IP_LIMIT" };
  if (all >= hourlyCap()) return { status: "NOT_ANALYSED", lastError: "HOURLY_CAP" };
  return { status: "QUEUED", lastError: null };
}

// ─── The audit job ───────────────────────────────────────────────

/**
 * Claims the job atomically (one runner wins), runs the audit (or reuses a result for the same site
 * from the last 24 h) and stores the result. A crash leaves RUNNING; recovery re-claims it after
 * STALE_MS, up to MAX_ATTEMPTS, then marks it FAILED. Never throws.
 */
export async function runDiagnosisJob(id: string, db: Db = prisma, audit = auditWebsite): Promise<void> {
  const now = new Date();
  try {
    const claimed = await db.websiteDiagnosis.updateMany({
      where: { id, attempts: { lt: MAX_ATTEMPTS }, OR: [{ status: "QUEUED" }, { status: "RUNNING", claimedAt: { lt: new Date(now.getTime() - STALE_MS) } }] },
      data: { status: "RUNNING", claimedAt: now, attempts: { increment: 1 } },
    });
    if (claimed.count !== 1) return;
    const row = await db.websiteDiagnosis.findUnique({ where: { id }, select: { siteUrl: true, siteHost: true, attempts: true } });
    if (!row) return;
    try {
      const recent = await db.websiteDiagnosis.findFirst({
        where: { siteHost: row.siteHost, id: { not: id }, status: { in: ["ANALYSED", "INSUFFICIENT", "UNREADABLE"] }, scoringVersion: SCORING_VERSION, analysedAt: { gte: new Date(now.getTime() - REUSE_RESULT_MS) }, evidence: { not: Prisma.AnyNull } },
        orderBy: { analysedAt: "desc" },
        select: { status: true, auditOutcome: true, score: true, coverageKnown: true, coverageTotal: true, findings: true, evidence: true, analysedAt: true, scoringVersion: true, resultQuality: true },
      });
      const data = recent
        ? { ...recent, findings: recent.findings ?? undefined, evidence: recent.evidence ?? undefined, lastError: "REUSED" }
        : await audit(row.siteUrl).then((a) => ({ ...resultFields(a, null, new Date()), evidence: diagnosisEvidence(a.evidence) as unknown as object, lastError: a.code }));
      const measured = data.status === "ANALYSED" || data.status === "INSUFFICIENT";
      await db.websiteDiagnosis.update({ where: { id }, data: measured && perfEnabled() ? { ...data, perfStatus: "PENDING" } : data });
    } catch (e) {
      log("audit failed", e);
      await db.websiteDiagnosis.update({ where: { id }, data: { status: row.attempts >= MAX_ATTEMPTS ? "FAILED" : "QUEUED", lastError: "JOB_ERROR" } });
    }
  } catch (e) {
    log("job not run", e);
  }
}

// ─── Telegram ────────────────────────────────────────────────────

const adminBase = () => (process.env.ADMIN_BASE_URL || SITE_URL).replace(/\/+$/, "");

/** Site and admin link only: never the visitor's name, email, phone or message. */
export function telegramText(r: { siteUrl: string; locale: string; leadId: string }): string {
  return [`Nouveau diagnostic gratuit (${r.locale.toUpperCase()})`, `Site : ${r.siteUrl}`, `Admin : ${adminBase()}/admin/leads/${r.leadId}`].join("\n");
}

/**
 * Sends the alert once per request: the row is claimed PENDING/FAILED → SENDING before the call, so
 * concurrent runners never both send. A crash mid-send leaves SENDING; after NOTIFY_STALE_MS recovery
 * retries it (at most NOTIFY_MAX attempts in all), so a missed alert is recovered and a duplicate can
 * only follow a crash between Telegram's answer and the SENT write. Never throws.
 */
export async function sendDiagnosisAlert(id: string, db: Db = prisma, doFetch: typeof fetch = fetch, backoffMs = 1000): Promise<void> {
  const bot = process.env.TELEGRAM_BOT_TOKEN;
  const chat = process.env.TELEGRAM_CHAT_ID;
  try {
    if (!bot || !chat) {
      await db.websiteDiagnosis.updateMany({ where: { id, notifyStatus: "PENDING" }, data: { notifyStatus: "DISABLED" } });
      return;
    }
    for (let i = 0; i < NOTIFY_MAX; i++) {
      const claimed = await db.websiteDiagnosis.updateMany({
        where: { id, notifyAttempts: { lt: NOTIFY_MAX }, OR: [{ notifyStatus: { in: ["PENDING", "FAILED"] } }, { notifyStatus: "SENDING", updatedAt: { lt: new Date(Date.now() - NOTIFY_STALE_MS) } }] },
        data: { notifyStatus: "SENDING", notifyAttempts: { increment: 1 } },
      });
      if (claimed.count !== 1) return;
      const row = await db.websiteDiagnosis.findUnique({ where: { id }, select: { siteUrl: true, locale: true, leadId: true } });
      if (!row) return;
      let ok = false;
      try {
        const res = await doFetch(`https://api.telegram.org/bot${bot}/sendMessage`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ chat_id: chat, text: telegramText(row), disable_web_page_preview: true }),
          signal: AbortSignal.timeout(TELEGRAM_TIMEOUT_MS),
        });
        ok = res.ok;
      } catch {
        ok = false;
      }
      await db.websiteDiagnosis.update({ where: { id }, data: ok ? { notifyStatus: "SENT", notifiedAt: new Date() } : { notifyStatus: "FAILED" } });
      if (ok) return;
      if (i < NOTIFY_MAX - 1) await new Promise((r) => setTimeout(r, backoffMs * (i + 1)));
    }
  } catch (e) {
    log("alert not sent", e);
  }
}

// ─── Scheduling and recovery ─────────────────────────────────────

/** Runs after the response (Vercel waitUntil via next/server after); inline outside a request. */
export function runLater(task: () => Promise<unknown>): void {
  try {
    after(task);
  } catch {
    void task().catch(() => {});
  }
}

/** Alert first (immediate), audit alongside; each new request also picks up older stalled work. */
export function processNewDiagnosis(id: string): void {
  runLater(() => Promise.allSettled([sendDiagnosisAlert(id), runDiagnosisJob(id), recoverStale()]));
}

type JobRow = { id: string; status: string; attempts: number; claimedAt: Date | null; createdAt: Date; updatedAt: Date; notifyStatus: string; notifyAttempts: number };

/** What recovery should do for one row (pure; see recoverStale). */
export function recoveryFor(r: JobRow, now = Date.now()): { run: boolean; alert: boolean; fail: boolean } {
  const staleRunning = r.status === "RUNNING" && !!r.claimedAt && r.claimedAt.getTime() < now - STALE_MS;
  const lateQueued = r.status === "QUEUED" && r.createdAt.getTime() < now - QUEUE_GRACE_MS;
  return {
    run: (lateQueued || staleRunning) && r.attempts < MAX_ATTEMPTS,
    fail: staleRunning && r.attempts >= MAX_ATTEMPTS,
    alert: r.notifyAttempts < NOTIFY_MAX && r.createdAt.getTime() < now - QUEUE_GRACE_MS
      && (r.notifyStatus === "PENDING" || r.notifyStatus === "FAILED" || (r.notifyStatus === "SENDING" && r.updatedAt.getTime() < now - NOTIFY_STALE_MS)),
  };
}

/**
 * Picks up jobs and alerts whose after() never ran or crashed. Called (cheaply) by the visitor's
 * result polling and the admin list, so no cron or paid scheduler is needed. Never throws.
 */
export async function recoverStale(db: Db = prisma, limit = 3, schedule: (task: () => Promise<unknown>) => void = runLater): Promise<void> {
  const now = Date.now();
  try {
    const rows = await db.websiteDiagnosis.findMany({
      where: {
        OR: [
          { status: "QUEUED", createdAt: { lt: new Date(now - QUEUE_GRACE_MS) } },
          { status: "RUNNING", claimedAt: { lt: new Date(now - STALE_MS) } },
          { notifyStatus: { in: ["PENDING", "FAILED"] }, notifyAttempts: { lt: NOTIFY_MAX }, createdAt: { lt: new Date(now - QUEUE_GRACE_MS) } },
          { notifyStatus: "SENDING", notifyAttempts: { lt: NOTIFY_MAX }, updatedAt: { lt: new Date(now - NOTIFY_STALE_MS) } },
        ],
      },
      orderBy: { createdAt: "asc" },
      take: limit,
      select: { id: true, status: true, attempts: true, claimedAt: true, createdAt: true, updatedAt: true, notifyStatus: true, notifyAttempts: true },
    });
    for (const r of rows) {
      const todo = recoveryFor(r, now);
      if (todo.fail) await db.websiteDiagnosis.updateMany({ where: { id: r.id, status: "RUNNING", attempts: { gte: MAX_ATTEMPTS } }, data: { status: "FAILED", lastError: "STALE" } });
      if (todo.run || todo.alert) schedule(() => Promise.allSettled([todo.alert ? sendDiagnosisAlert(r.id, db) : null, todo.run ? runDiagnosisJob(r.id, db) : null]));
    }
    if (perfEnabled()) await recoverPerf(db, now, schedule);
  } catch (e) {
    log("recovery skipped", e);
  }
}

export const PERF_RECOVERY_WINDOW_MS = 24 * 3600_000;

/**
 * Performance runs nobody is waiting on: one per call (PSI is slow and quota-bound), only for requests from the
 * last 24 h; older ones still pending are closed as FAILED/STALE. The run itself re-checks flag, key, attempts and cap.
 */
async function recoverPerf(db: Db, now: number, schedule: (task: () => Promise<unknown>) => void): Promise<void> {
  const since = new Date(now - PERF_RECOVERY_WINDOW_MS);
  await db.websiteDiagnosis.updateMany({ where: { perfStatus: { in: ["PENDING", "RUNNING"] }, submittedAt: { lt: since } }, data: { perfStatus: "FAILED", perfError: "STALE" } });
  const rows = await db.websiteDiagnosis.findMany({
    where: { submittedAt: { gte: since }, OR: [{ perfStatus: "PENDING", updatedAt: { lt: new Date(now - QUEUE_GRACE_MS) } }, { perfStatus: "RUNNING", perfClaimedAt: { lt: new Date(now - PERF_STALE_MS) } }] },
    orderBy: { submittedAt: "asc" },
    take: 1,
    select: { id: true, perfStatus: true, perfAttempts: true, perfClaimedAt: true },
  });
  for (const r of rows) {
    const todo = perfRecovery(r, now);
    if (todo === "fail") await db.websiteDiagnosis.updateMany({ where: { id: r.id, perfStatus: { in: ["PENDING", "RUNNING"] } }, data: { perfStatus: "FAILED", perfError: "STALE" } });
    if (todo === "run") schedule(() => runPerformanceJob(r.id, db));
  }
}

// ─── The visitor's view ──────────────────────────────────────────

export type PublicState = "pending" | "analysed" | "insufficient" | "unreadable" | "manual" | "failed";

export type PublicResult = {
  state: PublicState;
  siteHost: string;
  locale: string;
  score: number | null;
  coverage: { known: number; total: number } | null;
  checks: { id: string; status: "pass" | "fail" | "unknown"; kind: "verified" | "heuristic"; scored: boolean; na: boolean }[];
  findings: { id: string; severity: string }[];
  auditOutcome: string | null;
  /** Only for OFFSITE_REDIRECT: the other website's host, so the visitor sees why there is no score. */
  redirectHost: string | null;
  /** complete | partial | unverifiable; null for results scored before V2. */
  quality: string | null;
  scoringVersion: number;
  analysedAt: string | null;
  /** Mobile performance (PSI + CrUX), separate from score; null when not requested. */
  perf: PublicPerf;
};

type PublicRow = {
  status: string; siteHost: string; locale: string; score: number | null; coverageKnown: number | null; coverageTotal: number | null;
  findings: unknown; evidence: unknown; auditOutcome: string | null; analysedAt: Date | null;
  scoringVersion?: number | null; resultQuality?: string | null;
  perfStatus?: string | null; perfData?: unknown;
};

const STATE: Record<string, PublicState> = {
  QUEUED: "pending", RUNNING: "pending", ANALYSED: "analysed", INSUFFICIENT: "insufficient", UNREADABLE: "unreadable", FAILED: "failed", NOT_ANALYSED: "manual",
};

/** The other website's host from an OFFSITE_REDIRECT note (its sourceUrl is where the redirect ended). */
function offsiteHost(evidence: unknown): string | null {
  const first = Array.isArray(evidence) ? (evidence[0] as Evidence | undefined) : undefined;
  try {
    return first?.sourceUrl ? new URL(first.sourceUrl).hostname : null;
  } catch {
    return null;
  }
}

/** Only measured facts about the public site: no contact data, no page text, no score unless ANALYSED. */
export function toPublicResult(r: PublicRow): PublicResult {
  const state = STATE[r.status] ?? "manual";
  const measured = state === "analysed" || state === "insufficient";
  const ev = measured && Array.isArray(r.evidence) ? (r.evidence as Evidence[]) : [];
  return {
    state,
    siteHost: r.siteHost,
    locale: r.locale,
    score: state === "analysed" ? r.score : null,
    coverage: measured && r.coverageTotal ? { known: r.coverageKnown ?? 0, total: r.coverageTotal } : null,
    checks: ev.map((e) => ({ id: e.id, status: e.status, kind: checkKind(e.id), scored: isScored(e, ev), na: !!e.na })),
    findings: state === "analysed" && Array.isArray(r.findings) ? (r.findings as { id: string; severity: string }[]) : [],
    auditOutcome: state === "unreadable" ? r.auditOutcome : null,
    redirectHost: state === "unreadable" && r.auditOutcome === "OFFSITE_REDIRECT" ? offsiteHost(r.evidence) : null,
    quality: measured ? (r.resultQuality ?? null) : state === "unreadable" ? "unverifiable" : null,
    scoringVersion: r.scoringVersion ?? 1,
    analysedAt: measured ? (r.analysedAt?.toISOString() ?? null) : null,
    perf: measured ? toPublicPerf(r) : null,
  };
}

/** The visitor's result for a token, or null (invalid, unknown or expired). Kicks recovery when still pending. */
export async function publicResult(token: string, db: Db = prisma): Promise<PublicResult | null> {
  const id = verifyResultToken(token);
  if (!id) return null;
  const r = await db.websiteDiagnosis.findUnique({ where: { id } });
  if (!r || r.submittedAt.getTime() < Date.now() - RESULT_TTL_MS) return null;
  if (r.status === "QUEUED" || r.status === "RUNNING" || r.notifyStatus !== "SENT") {
    const todo = recoveryFor(r);
    if (todo.fail) await db.websiteDiagnosis.updateMany({ where: { id, status: "RUNNING", attempts: { gte: MAX_ATTEMPTS } }, data: { status: "FAILED", lastError: "STALE" } }).catch(() => {});
    if (todo.run || todo.alert) runLater(() => Promise.allSettled([todo.alert ? sendDiagnosisAlert(id, db) : null, todo.run ? runDiagnosisJob(id, db) : null]));
    if (todo.fail) return toPublicResult({ ...r, status: "FAILED" });
  }
  const perf = perfRecovery(r);
  if (perf === "run") runLater(() => runPerformanceJob(id, db));
  if (perf === "fail") {
    await db.websiteDiagnosis.updateMany({ where: { id, perfStatus: { in: ["PENDING", "RUNNING"] } }, data: { perfStatus: "FAILED", perfError: "STALE" } }).catch(() => {});
    return toPublicResult({ ...r, perfStatus: "FAILED" });
  }
  return toPublicResult(r);
}

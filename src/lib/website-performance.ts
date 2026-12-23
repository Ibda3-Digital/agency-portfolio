import type { PrismaClient } from "@prisma/client";
import { prisma } from "@/lib/prisma";

/**
 * Mobile performance for a diagnosis, from Google PageSpeed Insights (lab, Lighthouse) and the
 * Chrome UX Report API (field, real Chrome users, 28 days). Kept apart from the structure score:
 * it never changes `score`. Off unless DIAGNOSIS_PERF=on; with no key it makes no call.
 */

type Db = Pick<PrismaClient, "websiteDiagnosis">;

export const PERF_MAX_ATTEMPTS = 2;
export const PERF_STALE_MS = 90_000; // a RUNNING claim older than this crashed (PSI budget is 45 s)
// PSI + 2 CrUX calls = 50 s at most, inside the 60 s function limit (maintenance runs it inline).
export const PSI_TIMEOUT_MS = 40_000;
export const CRUX_TIMEOUT_MS = 5_000;
/** Never kept longer than the result link (30 days), even when Google's cache header allows more. */
export const PERF_KEEP_MAX_MS = 30 * 24 * 3600_000;
const PSI_URL = "https://www.googleapis.com/pagespeedonline/v5/runPagespeed";
const CRUX_URL = "https://chromeuxreport.googleapis.com/v1/records:queryRecord";

export const perfEnabled = () => process.env.DIAGNOSIS_PERF === "on";
const dailyCap = () => Number(process.env.PERF_DAILY_CAP) || 200;

export type PerfStatus = "NONE" | "PENDING" | "RUNNING" | "DONE" | "UNAVAILABLE" | "FAILED";
export type LabData = { score: number; fcpMs: number | null; lcpMs: number | null; tbtMs: number | null; cls: number | null; lighthouseVersion: string | null; fetchedAt: string | null };
export type FieldMetric = { p75: number; good: number; ni: number; poor: number };
export type FieldData =
  | { status: "ok"; scope: "url" | "origin"; lcp: FieldMetric | null; inp: FieldMetric | null; cls: FieldMetric | null; period: string | null }
  | { status: "insufficient" }
  | { status: "unavailable" };
/** cacheUntil: Google APIs Terms §5(e) — no copy kept longer than the responses' Cache-Control allows. */
export type PerfData = { lab: LabData; field: FieldData; cacheUntil: string };

/** Why a call gave no data. transient may be retried; the others never are (no retry storm). */
export class PerfError extends Error {
  constructor(readonly code: "NO_KEY" | "QUOTA" | "KEY_REJECTED" | "TIMEOUT" | "UPSTREAM" | "BAD_RESPONSE" | "DAILY_CAP" | "NOT_CACHEABLE", readonly transient = false) {
    super(code);
  }
}

const num = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : typeof v === "string" && v.trim() !== "" && Number.isFinite(Number(v)) ? Number(v) : null);

/**
 * How long the responses may be kept: the shortest Cache-Control max-age, capped at PERF_KEEP_MAX_MS.
 * null = must not be stored (no-store, no-cache, max-age=0). A response with no Cache-Control at all gets the cap.
 */
export function cacheUntil(headers: (string | null)[], now = Date.now()): Date | null {
  let ms = PERF_KEEP_MAX_MS;
  for (const h of headers) {
    if (h === null) continue;
    const v = h.toLowerCase();
    if (/(^|[\s,])(no-store|no-cache)\b/.test(v)) return null;
    const m = v.match(/(?:^|[\s,])max-age=(\d+)/);
    if (m) ms = Math.min(ms, Number(m[1]) * 1000);
  }
  return ms > 0 ? new Date(now + ms) : null;
}

async function call(doFetch: typeof fetch, url: string, init: RequestInit, timeoutMs: number, seen?: (string | null)[]): Promise<Response> {
  try {
    const res = await doFetch(url, { ...init, cache: "no-store", signal: AbortSignal.timeout(timeoutMs) });
    if (res.ok) seen?.push(res.headers.get("cache-control"));
    return res;
  } catch (e) {
    // The key is in the URL: never log or rethrow the request itself.
    throw new PerfError((e as Error)?.name === "TimeoutError" || (e as Error)?.name === "AbortError" ? "TIMEOUT" : "UPSTREAM", true);
  }
}

function httpError(status: number): PerfError {
  if (status === 429) return new PerfError("QUOTA");
  if (status === 400 || status === 401 || status === 403) return new PerfError("KEY_REJECTED");
  return new PerfError("UPSTREAM", status >= 500);
}

/** Lighthouse mobile lab run. Throws PerfError; never returns partial numbers. */
export async function fetchLab(pageUrl: string, key: string, doFetch: typeof fetch = fetch, seen?: (string | null)[]): Promise<LabData> {
  const q = new URLSearchParams({ url: pageUrl, strategy: "MOBILE", category: "PERFORMANCE", key });
  const res = await call(doFetch, `${PSI_URL}?${q}`, {}, PSI_TIMEOUT_MS, seen);
  if (!res.ok) throw httpError(res.status);
  let j: { lighthouseResult?: { categories?: { performance?: { score?: unknown } }; audits?: Record<string, { numericValue?: unknown }>; lighthouseVersion?: unknown; fetchTime?: unknown } };
  try {
    j = await res.json();
  } catch {
    throw new PerfError("BAD_RESPONSE");
  }
  const lh = j?.lighthouseResult;
  const s = num(lh?.categories?.performance?.score);
  if (!lh || s === null || s < 0 || s > 1) throw new PerfError("BAD_RESPONSE");
  const a = (id: string) => num(lh.audits?.[id]?.numericValue);
  return {
    score: Math.round(s * 100),
    fcpMs: a("first-contentful-paint"),
    lcpMs: a("largest-contentful-paint"),
    tbtMs: a("total-blocking-time"),
    cls: a("cumulative-layout-shift"),
    lighthouseVersion: typeof lh.lighthouseVersion === "string" ? lh.lighthouseVersion : null,
    fetchedAt: typeof lh.fetchTime === "string" ? lh.fetchTime : null,
  };
}

type CruxMetric = { percentiles?: { p75?: unknown }; histogram?: { density?: unknown }[] };
function metric(m: CruxMetric | undefined): FieldMetric | null {
  const p75 = num(m?.percentiles?.p75);
  const h = m?.histogram ?? [];
  if (p75 === null || h.length !== 3) return null;
  const [good, ni, poor] = h.map((b) => num(b.density) ?? 0);
  return { p75, good, ni, poor };
}

/** CrUX phone data for the page, else for the whole origin (labelled). Never throws: no data is a state. */
export async function fetchField(pageUrl: string, key: string, doFetch: typeof fetch = fetch, seen?: (string | null)[]): Promise<FieldData> {
  const metrics = ["largest_contentful_paint", "interaction_to_next_paint", "cumulative_layout_shift"];
  for (const [scope, target] of [["url", { url: pageUrl }], ["origin", { origin: new URL(pageUrl).origin }]] as const) {
    let res: Response;
    try {
      res = await call(doFetch, `${CRUX_URL}?key=${encodeURIComponent(key)}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...target, formFactor: "PHONE", metrics }) }, CRUX_TIMEOUT_MS, seen);
    } catch {
      return { status: "unavailable" };
    }
    if (res.status === 404) continue; // no record for this URL: try the origin
    if (!res.ok) return { status: "unavailable" };
    try {
      const j = (await res.json()) as { record?: { metrics?: Record<string, CruxMetric>; collectionPeriod?: { lastDate?: { year: number; month: number; day: number } } } };
      const m = j.record?.metrics ?? {};
      const out = { lcp: metric(m.largest_contentful_paint), inp: metric(m.interaction_to_next_paint), cls: metric(m.cumulative_layout_shift) };
      if (!out.lcp && !out.inp && !out.cls) continue;
      const d = j.record?.collectionPeriod?.lastDate;
      return { status: "ok", scope, ...out, period: d ? `${d.year}-${String(d.month).padStart(2, "0")}-${String(d.day).padStart(2, "0")}` : null };
    } catch {
      return { status: "unavailable" };
    }
  }
  return { status: "insufficient" };
}

/**
 * Claims the performance job atomically (one runner wins), enforces the daily cap, calls PSI then
 * CrUX and stores the result. Missing key, quota, cap or bad data: UNAVAILABLE/FAILED with no
 * numbers. Transient errors go back to PENDING until PERF_MAX_ATTEMPTS. Never throws.
 */
export async function runPerformanceJob(id: string, db: Db = prisma, doFetch: typeof fetch = fetch): Promise<void> {
  if (!perfEnabled()) return;
  const now = new Date();
  try {
    const claimed = await db.websiteDiagnosis.updateMany({
      where: { id, perfAttempts: { lt: PERF_MAX_ATTEMPTS }, OR: [{ perfStatus: "PENDING" }, { perfStatus: "RUNNING", perfClaimedAt: { lt: new Date(now.getTime() - PERF_STALE_MS) } }] },
      data: { perfStatus: "RUNNING", perfClaimedAt: now, perfAttempts: { increment: 1 } },
    });
    if (claimed.count !== 1) return;
    const row = await db.websiteDiagnosis.findUnique({ where: { id }, select: { siteUrl: true, perfAttempts: true } });
    if (!row) return;
    const end = (perfStatus: PerfStatus, perfError: string | null, perfData?: PerfData) =>
      db.websiteDiagnosis.update({ where: { id }, data: { perfStatus, perfError, ...(perfData ? { perfData, perfFetchedAt: new Date() } : {}) } });
    try {
      const key = process.env.PAGESPEED_API_KEY?.trim();
      if (!key) throw new PerfError("NO_KEY");
      const used = await db.websiteDiagnosis.count({ where: { id: { not: id }, perfClaimedAt: { gte: new Date(now.getTime() - 24 * 3600_000) } } });
      if (used >= dailyCap()) throw new PerfError("DAILY_CAP");
      const seen: (string | null)[] = [];
      const lab = await fetchLab(row.siteUrl, key, doFetch, seen);
      const field = await fetchField(row.siteUrl, key, doFetch, seen);
      const until = cacheUntil(seen);
      if (!until) throw new PerfError("NOT_CACHEABLE");
      await end("DONE", null, { lab, field, cacheUntil: until.toISOString() });
    } catch (e) {
      const pe = e instanceof PerfError ? e : new PerfError("UPSTREAM", true);
      const retry = pe.transient && row.perfAttempts < PERF_MAX_ATTEMPTS;
      const final = pe.code === "TIMEOUT" || pe.code === "UPSTREAM" || pe.code === "BAD_RESPONSE" ? "FAILED" : "UNAVAILABLE";
      await end(retry ? "PENDING" : final, pe.code);
    }
  } catch (e) {
    console.error("[website-performance] job not run:", e instanceof Error ? e.message.slice(0, 200) : "error");
  }
}

/** What a poll should do: run (pending, or a crashed claim with attempts left), fail (crashed, none left), or nothing. */
export function perfRecovery(r: { perfStatus: string; perfAttempts: number; perfClaimedAt: Date | null }, now = Date.now()): "run" | "fail" | null {
  if (!perfEnabled()) return null;
  const stale = r.perfStatus === "RUNNING" && !!r.perfClaimedAt && r.perfClaimedAt.getTime() < now - PERF_STALE_MS;
  if (r.perfAttempts >= PERF_MAX_ATTEMPTS) return stale || r.perfStatus === "PENDING" ? "fail" : null;
  return r.perfStatus === "PENDING" || stale ? "run" : null;
}

/** Visitor view: numbers only when DONE. null when performance was never requested. */
export type PublicPerf = { status: "pending" | "done" | "unavailable" | "failed"; data: PerfData | null } | null;
export function toPublicPerf(r: { perfStatus?: string | null; perfData?: unknown }): PublicPerf {
  switch (r.perfStatus) {
    case "PENDING":
    case "RUNNING":
      return { status: "pending", data: null };
    case "DONE": {
      // Past its cache window (maintenance clears it; this hides it until then): shown as unavailable, never stale.
      const d = r.perfData as PerfData | null;
      if (!d || typeof d !== "object") return { status: "failed", data: null };
      return !d.cacheUntil || Date.parse(d.cacheUntil) > Date.now() ? { status: "done", data: d } : { status: "unavailable", data: null };
    }
    case "UNAVAILABLE":
      return { status: "unavailable", data: null };
    case "FAILED":
      return { status: "failed", data: null };
    default:
      return null;
  }
}

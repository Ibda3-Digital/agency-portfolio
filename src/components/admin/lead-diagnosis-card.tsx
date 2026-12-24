"use client";

/** Lead page: the stored automatic V3 diagnosis (same data as the visitor's result). Display only. */
import { useEffect, useState } from "react";
import { Gauge } from "lucide-react";
import { FormCard } from "@/components/admin/form";
import { useLang } from "@/components/admin/lang";
import { RX } from "@/components/diagnostic-v2/result-copy";
import { cardKind, notifyKey } from "@/lib/lead-diagnosis-view";
import type { DiagnosisListItem } from "@/lib/website-diagnosis";

const scoreTone = (n: number) => (n >= 80 ? "var(--os-success-fg)" : n >= 50 ? "var(--os-warning-fg)" : "var(--os-danger-fg)");
const sevTone: Record<string, string> = { critical: "var(--os-danger-fg)", high: "var(--os-danger-fg)", medium: "var(--os-warning-fg)", low: "var(--os-text-muted)" };

function Stat({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0 rounded-xl border border-[var(--os-control-border)] p-3">
      <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--os-text-faint)]">{label}</p>
      <div className="mt-1 text-[14px] text-[var(--os-text)]">{children}</div>
    </div>
  );
}

export function LeadDiagnosisCard({ leadId }: { leadId: string }) {
  const { t, lang } = useLang();
  const [d, setD] = useState<DiagnosisListItem | null | undefined>(undefined);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    fetch(`/api/admin/leads/${leadId}/website-diagnosis`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((j: { item: DiagnosisListItem | null }) => setD(j.item))
      .catch(() => setFailed(true));
  }, [leadId]);

  return <LeadDiagnosisView d={d} failed={failed} t={t} lang={lang} />;
}

/** Pure view (tested with every state in EN and FR). d: undefined = loading, null = no stored diagnosis. */
export function LeadDiagnosisView({ d, failed, t, lang }: { d: DiagnosisListItem | null | undefined; failed: boolean; t: (k: string) => string; lang: "en" | "fr" }) {
  const copy = RX[lang];
  const kind = d === undefined ? null : cardKind(d);
  const note = (text: string, tone = "var(--os-text-soft)") => <p className="text-[13px]" style={{ color: tone }}>{text}</p>;

  return (
    <FormCard title={t("lv.title")} subtitle={t("lv.subtitle")} icon={<Gauge className="w-4 h-4" />}>
      <div data-lead-v3={kind ?? "loading"} className="space-y-4">
        {failed && note(t("lv.unavailable"))}
        {kind === "missing" && note(t("lv.missing"))}
        {d && (
          <>
            <p className="text-[13px] text-[var(--os-text-muted)] break-all">
              <a href={d.siteUrl} target="_blank" rel="noopener noreferrer nofollow" className="font-medium text-[var(--os-text)] hover:underline" dir="ltr">{d.siteUrl}</a>
              {d.analysedAt && <span className="text-[var(--os-text-faint)]"> · {t("lv.analysedOn")} {new Date(d.analysedAt).toLocaleDateString(lang === "fr" ? "fr-FR" : "en-GB", { day: "numeric", month: "short", year: "numeric" })}</span>}
            </p>
            {kind === "historical" && note(t("lv.historical"))}
            {kind === "pending" && note(t("lv.pending"))}
            {kind === "failed" && note(t("lv.failed"), "var(--os-danger-fg)")}
            {kind === "unverifiable" && note(`${t(`wd.${d.status}`)}. ${t("lv.unverifiableNote")}`, "var(--os-warning-fg)")}
            {kind === "partial" && note(t("lv.partialNote"), "var(--os-warning-fg)")}
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <Stat label={t("wd.score")}>
                {d.score === null ? <span className="text-[var(--os-text-faint)]">{t("wd.noScore")}</span> : <span className="text-[20px] font-semibold tabular-nums" style={{ color: scoreTone(d.score) }}>{d.score}/100</span>}
              </Stat>
              <Stat label={t("lv.quality")}>
                {kind === "partial" || kind === "complete" || kind === "unverifiable"
                  ? <span style={{ color: kind === "complete" ? "var(--os-success-fg)" : "var(--os-warning-fg)" }} className="font-medium">{t(`lv.${kind}`)}</span>
                  : <span className="text-[var(--os-text-faint)]">—</span>}
              </Stat>
              <Stat label={t("lv.coverage")}>
                {d.coverage ? <span className="tabular-nums">{d.coverage.known}/{d.coverage.total}</span> : <span className="text-[var(--os-text-faint)]">—</span>}
              </Stat>
              <Stat label={t("lv.version")}>
                {kind === "historical" || kind === "pending" || kind === "failed" ? <span className="text-[var(--os-text-faint)]">—</span> : d.scoringVersion < 2 ? t("lv.v1") : `v${d.scoringVersion}`}
              </Stat>
            </div>
            {(kind === "partial" || kind === "complete") && (
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--os-text-faint)]">{t("lv.findings")}</p>
                {d.findings.length === 0 ? note(t("lv.noFindings")) : (
                  <ul className="mt-1.5 space-y-1">
                    {d.findings.map((f) => (
                      <li key={f.id} className="flex flex-wrap items-baseline gap-x-2 text-[13px]">
                        <span className="text-[11.5px] font-semibold" style={{ color: sevTone[f.severity] }}>{copy.severity[f.severity] ?? f.severity}</span>
                        <span className="text-[var(--os-text)]">{copy.checks[f.id]?.label ?? f.id}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
            <p className="text-[13px] text-[var(--os-text-muted)]">
              {t("lv.telegram")}: <span className="font-medium" style={{ color: d.notifyStatus === "FAILED" ? "var(--os-danger-fg)" : d.notifyStatus === "SENT" ? "var(--os-success-fg)" : undefined }}>{t(notifyKey(d.notifyStatus))}</span>
            </p>
          </>
        )}
      </div>
    </FormCard>
  );
}

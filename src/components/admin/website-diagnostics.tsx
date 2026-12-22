"use client";

/**
 * Today page: free website-diagnosis requests (table website_diagnoses). Loads on its own so a failure here
 * never blocks the rest of Today. A request without a measured result shows "Not analysed", never 0/100.
 */
import { useEffect, useState } from "react";
import Link from "next/link";
import { Globe } from "lucide-react";
import { useLang } from "@/components/admin/lang";
import { FilterTabs } from "@/components/admin/filter-tabs";
import { EmptyState } from "@/components/admin/empty-state";
import type { DiagnosisListItem, DiagnosisStatus } from "@/lib/website-diagnosis";

type Data = { items: DiagnosisListItem[]; counts: Record<DiagnosisStatus | "ALL", number> };
const FILTERS = ["ALL", "NOT_ANALYSED", "ANALYSED", "INSUFFICIENT", "UNREADABLE"] as const;

const scoreTone = (n: number) => (n >= 80 ? "var(--os-success-fg)" : n >= 50 ? "var(--os-warning-fg)" : "var(--os-danger-fg)");

export function WebsiteDiagnostics() {
  const { t, lang } = useLang();
  const [d, setD] = useState<Data | null>(null);
  const [failed, setFailed] = useState(false);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("ALL");

  useEffect(() => {
    fetch("/api/admin/website-diagnoses")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then(setD)
      .catch(() => setFailed(true));
  }, []);

  const date = (iso: string) => new Date(iso).toLocaleDateString(lang === "fr" ? "fr-FR" : "en-GB", { day: "numeric", month: "short", year: "numeric" });
  const label = (k: string) => (t(k) === k ? k.split(".").pop()! : t(k));
  const items = d ? d.items.filter((x) => filter === "ALL" || x.status === filter) : [];

  return (
    <section data-website-diagnostics className="rounded-xl border border-[var(--os-border)] bg-[var(--os-surface)]">
      <div className="flex flex-wrap items-center gap-2 px-4 pb-2 pt-3.5">
        <h2 className="text-[14px] font-semibold text-[var(--os-text)]">{t("wd.title")}</h2>
        {d && <span className="text-[13px] tabular-nums text-[var(--os-text-muted)]">{d.counts.ALL}</span>}
        {d && d.counts.ALL > 0 && (
          <FilterTabs
            className="ml-auto"
            items={FILTERS.map((f) => ({ value: f, label: f === "ALL" ? t("wd.all") : t(`wd.${f}`), count: d.counts[f] }))}
            active={filter}
            onChange={(v) => setFilter(v as (typeof FILTERS)[number])}
          />
        )}
      </div>
      <div className="px-2 pb-2">
        {failed ? (
          <p className="px-2 py-3 text-[13px] text-[var(--os-text-faint)]">{t("wd.unavailable")}</p>
        ) : !d ? null : items.length === 0 ? (
          <EmptyState icon={<Globe className="h-6 w-6" />} title={t("wd.empty")} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-[13px]">
              <thead className="text-[12px] text-[var(--os-text-muted)]">
                <tr>
                  {["wd.site", "wd.score", "wd.contact", "wd.diag", "wd.lead", "wd.date"].map((k) => (
                    <th key={k} className="px-2 py-1.5 font-medium">{t(k)}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {items.map((x) => (
                  <tr key={x.id} className="border-t border-[var(--os-border)] align-top hover:bg-[var(--os-hover)]">
                    <td className="max-w-[220px] px-2 py-2">
                      <Link href={`/admin/leads/${x.leadId}`} className="block truncate font-medium text-[var(--os-text)] hover:underline">{x.siteHost || x.siteUrl}</Link>
                      <div className="truncate text-[12px] text-[var(--os-text-faint)]" dir="ltr">{x.siteUrl}</div>
                    </td>
                    <td className="px-2 py-2 tabular-nums">
                      {x.score === null ? (
                        <span className="text-[var(--os-text-faint)]">{t(x.status === "NOT_ANALYSED" ? "wd.NOT_ANALYSED" : "wd.noScore")}</span>
                      ) : (
                        <span className="font-semibold" style={{ color: scoreTone(x.score) }}>{x.score}/100</span>
                      )}
                      {x.coverage && <div className="text-[11.5px] text-[var(--os-text-faint)]">{x.coverage.known}/{x.coverage.total} {t("wd.coverage")}</div>}
                    </td>
                    <td className="max-w-[200px] px-2 py-2">
                      <div className="truncate text-[var(--os-text)]">{x.contact.name}</div>
                      <div className="truncate text-[12px] text-[var(--os-text-muted)]" dir="ltr">{x.contact.email}{x.contact.phone ? ` · ${x.contact.phone}` : ""}</div>
                    </td>
                    <td className="px-2 py-2 text-[var(--os-text-muted)]">{t(`wd.${x.status}`)}</td>
                    <td className="px-2 py-2 text-[var(--os-text-muted)]">{label(`lead.${x.leadStatus}`)}</td>
                    <td className="whitespace-nowrap px-2 py-2 text-[var(--os-text-muted)]">{date(x.submittedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}

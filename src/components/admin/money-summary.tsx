"use client";

/** V2 Money figures: received (with cash), outstanding, expenses, profit, for a period. Owner/admin only (the API refuses others). */
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

type Summary = { received: number; cash: number; legacyReceived: number; legacyCount: number; outstanding: number; overdue: number; partialCount: number; expenses: number; vatCollected: number; profit: number };
const mad = (n: number) => `${Math.round(n).toLocaleString("fr-FR")} MAD`;

export function MoneySummary({ refreshKey = 0 }: { refreshKey?: number }) {
  const [period, setPeriod] = useState<"month" | "quarter" | "year">("month");
  const [data, setData] = useState<Summary | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    fetch(`/api/admin/money/summary?period=${period}`).then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d: Summary) => { if (live) { setData(d); setFailed(false); } }).catch(() => { if (live) setFailed(true); });
    return () => { live = false; };
  }, [period, refreshKey]);

  const label = { month: "this month", quarter: "last 3 months", year: "last 12 months" }[period];
  const figs: [string, string, string, string][] = data ? [
    ["Money received", mad(data.received + data.legacyReceived), `${mad(data.cash)} in cash · ${label}`, "var(--os-accent)"],
    ["Money to receive", mad(data.outstanding), `${mad(data.overdue)} overdue · ${data.partialCount} part-paid`, "var(--os-warning-fg)"],
    ["Expenses", mad(data.expenses), label, "var(--os-text-faint)"],
    ["Profit", mad(data.profit), `received − ${mad(data.vatCollected)} VAT − expenses`, "var(--os-success-fg)"],
  ] : [];

  return (
    <section aria-label="Money summary" className="mb-5">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <div role="group" aria-label="Period" className="inline-flex gap-0.5 rounded-[10px] bg-[var(--os-hover)] p-[3px]">
          {(["month", "quarter", "year"] as const).map((p) => (
            <button key={p} onClick={() => setPeriod(p)} aria-pressed={period === p}
              className={cn("h-[30px] rounded-[7px] px-3 text-[13px] font-medium", period === p ? "bg-[var(--os-surface)] text-[var(--os-text)] shadow-sm" : "text-[var(--os-text-muted)]")}>
              {p === "month" ? "This month" : p === "quarter" ? "Quarter" : "12 months"}
            </button>
          ))}
        </div>
      </div>
      {failed && <p className="text-[13px] text-[var(--os-text-muted)]">Money figures are not available.</p>}
      {data && (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(190px,1fr))] overflow-hidden rounded-xl border border-[var(--os-border)] bg-[var(--os-surface)]">
          {figs.map(([l, v, n, dot]) => (
            <div key={l} className="border-l border-[var(--os-border)] px-[18px] py-3.5 first:border-l-0 max-sm:border-l-0 max-sm:border-t max-sm:first:border-t-0">
              <div className="flex items-center gap-[7px] text-[12.5px] text-[var(--os-text-muted)]"><span className="h-[7px] w-[7px] rounded-full" style={{ background: dot }} />{l}</div>
              <div className={cn("mt-1 text-[26px] font-semibold tabular-nums tracking-[-0.02em]", l === "Profit" && data.profit < 0 ? "text-[var(--os-danger-fg)]" : "text-[var(--os-text)]")}>{v}</div>
              <div className="mt-0.5 text-[12px] text-[var(--os-text-faint)]">{n}</div>
            </div>
          ))}
        </div>
      )}
      {data && data.legacyCount > 0 && (
        <p className="mt-2 text-[11.5px] text-[var(--os-text-faint)]">
          Includes {mad(data.legacyReceived)} from {data.legacyCount} invoice{data.legacyCount === 1 ? "" : "s"} marked paid before payment tracking (no payment details recorded; none were invented).
        </p>
      )}
    </section>
  );
}

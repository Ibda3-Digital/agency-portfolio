"use client";

/**
 * V2 Marketing › Advertising: spend, conversations, qualified leads, conversions and revenue per campaign,
 * entered weekly from Meta / Instagram / Google / TikTok. Tracking only: nothing is sent to ad platforms.
 * Spend is money, so the API serves this to the owner and admins only.
 */
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, Plus, X } from "lucide-react";
import { PageHeader } from "@/components/admin/page-header";
import { AD_PLATFORMS, adTotals } from "@/lib/ads";
import { cn } from "@/lib/utils";

type Result = { id: string; weekStart: string; spend: number; conversations: number; qualified: number; conversions: number; revenue: number };
type Campaign = { id: string; platform: string; name: string; status: string; dailyBudget: number; results: Result[] };
const mad = (n: number | null) => (n === null ? "—" : `${Math.round(n).toLocaleString("fr-FR")} MAD`);
const pct = (a: number, b: number) => (b > 0 ? `${Math.round((100 * a) / b)}%` : "—");
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

export default function AdsPage() {
  const router = useRouter();
  const [campaigns, setCampaigns] = useState<Campaign[] | null>(null);
  const [denied, setDenied] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [entry, setEntry] = useState<Campaign | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    fetch("/api/admin/ads").then((r) => {
      if (r.status === 401) { router.push("/admin/login"); return null; }
      if (r.status === 403) { setDenied(true); return null; }
      return r.ok ? r.json() : null;
    }).then((d) => { if (d) setCampaigns(d.campaigns); }).catch(() => setCampaigns([]));
  }, [router]);
  useEffect(() => { const t = setTimeout(load, 0); return () => clearTimeout(t); }, [load]);

  if (denied) return (
    <div className="mx-auto mt-16 max-w-md text-center"><Lock className="mx-auto mb-3 h-7 w-7 text-[var(--os-text-faint)]" /><h1 className="text-[16px] font-semibold text-[var(--os-text)]">Advertising is restricted</h1><p className="mt-1 text-[13.5px] text-[var(--os-text-muted)]">Ad spend is part of Money: only the owner and admins see it.</p></div>
  );

  const all = adTotals((campaigns ?? []).flatMap((c) => c.results));
  async function toggle(c: Campaign) {
    const r = await fetch(`/api/admin/ads/${c.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: c.status === "ACTIVE" ? "PAUSED" : "ACTIVE" }) });
    if (r.ok) load();
  }
  async function create(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setError("");
    const f = new FormData(e.currentTarget);
    const r = await fetch("/api/admin/ads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ platform: f.get("platform"), name: f.get("name"), dailyBudget: Number(f.get("dailyBudget") || 0) }) });
    if (!r.ok) { setError("Could not add the campaign."); return; }
    setShowNew(false); load();
  }
  async function saveWeek(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setError("");
    const f = new FormData(e.currentTarget);
    const n = (k: string) => Number(String(f.get(k) || 0).replace(",", "."));
    const r = await fetch(`/api/admin/ads/${entry!.id}/results`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ weekOf: f.get("weekOf"), spend: n("spend"), conversations: n("conversations"), qualified: n("qualified"), conversions: n("conversions"), revenue: n("revenue") }) });
    if (!r.ok) { const d = await r.json().catch(() => null); setError(d?.error ?? "Could not save the results."); return; }
    setEntry(null); load();
  }
  const field = "h-9 w-full rounded-lg border border-[var(--os-control-border)] bg-[var(--os-control-bg)] px-2.5 text-[14px] text-[var(--os-text)]";
  const lbl = "flex flex-col gap-1.5 text-[12.5px] font-medium text-[var(--os-text-muted)]";
  const figs: [string, string, string][] = [
    ["Ad spend", mad(all.spend), `${(campaigns ?? []).filter((c) => c.status === "ACTIVE").length} live campaigns`],
    ["Messages", String(all.conversations), `${mad(all.costPerConversation)} each`],
    ["Interested businesses", String(all.qualified), `${pct(all.qualified, all.conversations)} of messages · ${mad(all.costPerQualified)} each`],
    ["New clients", String(all.conversions), `${pct(all.conversions, all.qualified)} of interested · ${mad(all.costPerConversion)} acquisition cost each`],
    ["Revenue received", mad(all.revenue), all.roas === null ? "—" : `${all.roas}× return on spend`],
  ];

  return (
    <div>
      <PageHeader title="Advertising" subtitle="Results entered by hand each week. Nothing is sent to the ad platforms. To count ad costs in profit, record what you paid as an expense (category Ads) — the spend here is not added again."
        actions={<button onClick={() => setShowNew(true)} className="flex h-9 items-center gap-1.5 rounded-[9px] bg-[#00AAFF] px-3.5 text-[13.5px] font-medium text-[#0a0a0a]"><Plus className="h-4 w-4" /> Track a campaign</button>} />
      <div className="mb-5 grid grid-cols-[repeat(auto-fit,minmax(170px,1fr))] overflow-hidden rounded-xl border border-[var(--os-border)] bg-[var(--os-surface)]">
        {figs.map(([l, v, n]) => (
          <div key={l} className="border-l border-[var(--os-border)] px-[18px] py-3.5 first:border-l-0 max-sm:border-l-0 max-sm:border-t max-sm:first:border-t-0">
            <div className="text-[12.5px] text-[var(--os-text-muted)]">{l}</div>
            <div className="mt-1 text-[26px] font-semibold tabular-nums tracking-[-0.02em] text-[var(--os-text)]">{v}</div>
            <div className="mt-0.5 text-[12px] text-[var(--os-text-faint)]">{n}</div>
          </div>
        ))}
      </div>
      <section className="mb-5 overflow-hidden rounded-xl border border-[var(--os-border)] bg-[var(--os-surface)]">
        <div className="overflow-x-auto">
          <table className="w-full text-[13.5px]">
            <thead><tr className="border-b border-[var(--os-border)] bg-[var(--os-surface-2)] text-left text-[12px] text-[var(--os-text-muted)]">
              <th className="px-4 py-2.5 font-medium">Campaign</th><th className="px-4 py-2.5 font-medium">Status</th><th className="px-4 py-2.5 text-right font-medium">Spend</th><th className="px-4 py-2.5 text-right font-medium">Messages</th><th className="px-4 py-2.5 text-right font-medium">Interested</th><th className="px-4 py-2.5 text-right font-medium">New clients</th><th className="px-4 py-2.5 text-right font-medium">Cost / interested</th><th />
            </tr></thead>
            <tbody>
              {campaigns === null ? <tr><td colSpan={8} className="px-4 py-6 text-[var(--os-text-faint)]">Loading…</td></tr> : campaigns.length === 0 ? <tr><td colSpan={8} className="px-4 py-7 text-center text-[var(--os-text-muted)]">No campaigns tracked yet.</td></tr> : campaigns.map((c) => {
                const t = adTotals(c.results);
                return (
                  <tr key={c.id} className="border-b border-[var(--os-border)] last:border-0">
                    <td className="px-4 py-2.5"><div className="font-semibold text-[var(--os-text)]">{c.name}</div><div className="text-[12.5px] text-[var(--os-text-muted)]">{c.platform} · {mad(c.dailyBudget)}/day</div></td>
                    <td className="px-4 py-2.5"><button onClick={() => toggle(c)} aria-label={`Mark ${c.status === "ACTIVE" ? "paused" : "live"}: ${c.name}`} className={cn("rounded-full px-2 py-0.5 text-[12px] font-medium", c.status === "ACTIVE" ? "bg-[var(--os-success-bg)] text-[var(--os-success-fg)]" : "bg-[var(--os-hover)] text-[var(--os-text-muted)]")}>{c.status === "ACTIVE" ? "Live" : c.status === "PAUSED" ? "Paused" : "Ended"}</button></td>
                    <td className="px-4 py-2.5 text-right tabular-nums">{mad(t.spend)}</td>
                    <td className="px-4 py-2.5 text-right tabular-nums">{t.conversations}<div className="text-[12px] text-[var(--os-text-faint)]">{mad(t.costPerConversation)}</div></td>
                    <td className="px-4 py-2.5 text-right tabular-nums">{t.qualified}<div className="text-[12px] text-[var(--os-text-faint)]">{pct(t.qualified, t.conversations)}</div></td>
                    <td className="px-4 py-2.5 text-right tabular-nums">{t.conversions}</td>
                    <td className="px-4 py-2.5 text-right tabular-nums">{mad(t.costPerQualified)}</td>
                    <td className="px-3 py-2.5 text-right"><button onClick={() => setEntry(c)} className="rounded-lg border border-[var(--os-border-hover)] px-2.5 py-1 text-[12.5px] font-medium text-[var(--os-text)]">Enter week</button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
      {all.conversations > 0 && (
        <section className="rounded-xl border border-[var(--os-border)] bg-[var(--os-surface)] p-4">
          <h2 className="mb-3 text-[14px] font-semibold text-[var(--os-text)]">Funnel</h2>
          {([["Messages", all.conversations, "#00AAFF"], ["Interested businesses", all.qualified, "var(--os-success-fg)"], ["New clients", all.conversions, "var(--os-text)"]] as const).map(([l, v, c]) => (
            <div key={l} className="mb-2 grid grid-cols-[130px_minmax(0,1fr)_60px] items-center gap-2.5 text-[13px]">
              <span className="text-[var(--os-text-muted)]">{l}</span>
              <span className="h-2 overflow-hidden rounded-full bg-[var(--os-hover)]"><span className="block h-full rounded-full" style={{ width: `${Math.max(2, Math.round((100 * v) / all.conversations))}%`, background: c }} /></span>
              <span className="text-right tabular-nums text-[var(--os-text)]">{v}</span>
            </div>
          ))}
        </section>
      )}
      {(showNew || entry) && (
        <>
          <div className="fixed inset-0 z-50 bg-[var(--os-overlay)]" onClick={() => { setShowNew(false); setEntry(null); }} />
          <form onSubmit={showNew ? create : saveWeek} role="dialog" aria-modal="true" aria-label={showNew ? "Track a campaign" : `Results for ${entry?.name}`}
            className="fixed left-1/2 top-[7vh] z-50 flex max-h-[86vh] w-[min(520px,94vw)] -translate-x-1/2 flex-col overflow-hidden rounded-2xl border border-[var(--os-border)] bg-[var(--os-surface)] shadow-2xl">
            <div className="flex flex-none items-center border-b border-[var(--os-border)] px-5 py-4"><h2 className="text-[16px] font-semibold text-[var(--os-text)]">{showNew ? "Track a campaign" : `Enter week · ${entry?.name}`}</h2><button type="button" onClick={() => { setShowNew(false); setEntry(null); }} aria-label="Close" className="ml-auto rounded-lg p-1.5 text-[var(--os-text-muted)] hover:bg-[var(--os-hover)]"><X className="h-5 w-5" /></button></div>
            <div className="grid flex-1 grid-cols-2 gap-3.5 overflow-y-auto px-5 py-4">
              {showNew ? (<>
                <label className={lbl}>Platform<select name="platform" className={field}>{AD_PLATFORMS.map((p) => <option key={p}>{p}</option>)}</select></label>
                <label className={lbl}>Daily budget (MAD)<input name="dailyBudget" inputMode="decimal" className={field} defaultValue="30" /></label>
                <label className={cn(lbl, "col-span-2")}>Name<input name="name" required className={field} placeholder="e.g. Restaurants · Gueliz" /></label>
              </>) : (<>
                <label className={cn(lbl, "col-span-2")}>Any day of the week<input name="weekOf" type="date" required defaultValue={today()} className={field} /></label>
                <label className={lbl}>Spend (MAD)<input name="spend" inputMode="decimal" required className={field} /></label>
                <label className={lbl}>Messages received<input name="conversations" inputMode="numeric" required className={field} /></label>
                <label className={lbl}>Interested businesses<input name="qualified" inputMode="numeric" required className={field} /></label>
                <label className={lbl}>New clients<input name="conversions" inputMode="numeric" required className={field} /></label>
                <label className={cn(lbl, "col-span-2")}>Money received from those clients (MAD)<input name="revenue" inputMode="decimal" defaultValue="0" className={field} /></label>
                <p className="col-span-2 text-[12px] text-[var(--os-text-faint)]">Entering the same week again corrects it.</p>
              </>)}
              {error && <p role="alert" className="col-span-2 text-[13px] text-[var(--os-danger-fg)]">{error}</p>}
            </div>
            <div className="flex flex-none justify-end gap-2 border-t border-[var(--os-border)] bg-[var(--os-surface-2)] px-5 py-3.5">
              <button type="button" onClick={() => { setShowNew(false); setEntry(null); }} className="h-9 rounded-[9px] px-3.5 text-[13.5px] text-[var(--os-text-muted)]">Cancel</button>
              <button className="h-9 rounded-[9px] bg-[#00AAFF] px-3.5 text-[13.5px] font-medium text-[#0a0a0a]">{showNew ? "Add" : "Save week"}</button>
            </div>
          </form>
        </>
      )}
    </div>
  );
}

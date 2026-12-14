"use client";

/**
 * V2 contact sales details: business need, price offered, next step, follow-up date, source and ad
 * campaign, plus Create offer and Archive / Restore. Saves through PATCH /api/admin/prospecting/[id].
 */
import { useEffect, useState } from "react";
import { FileText, Archive, RotateCcw } from "lucide-react";
import { useLang } from "@/components/admin/lang";
import { ProposalBuilder } from "@/components/admin/proposal-builder";
import { PICKABLE_SOURCES, SALES_SOURCES, sourceLabel, type SalesSource } from "@/lib/sales-stages";

export type ContactSalesFields = {
  id: string; name: string; sector: string; businessNeed?: string; nextStep?: string; proposalAmount?: number | null;
  followUpDate?: string | null; source?: string | null; adCampaignId?: string | null; archivedAt?: string | null;
};
const input = "h-9 w-full rounded-lg border border-[var(--os-control-border)] bg-[var(--os-control-bg)] px-2.5 text-[14px] text-[var(--os-text)]";
const lbl = "mb-1 block text-[12px] font-semibold text-[var(--os-text-muted)]";

export function ContactDetails({ contact, onChanged }: { contact: ContactSalesFields; onChanged: () => void }) {
  const { t, lang } = useLang();
  const [f, setF] = useState({
    businessNeed: contact.businessNeed ?? "", nextStep: contact.nextStep ?? "",
    proposalAmount: contact.proposalAmount != null ? String(contact.proposalAmount) : "",
    followUpDate: contact.followUpDate ? contact.followUpDate.slice(0, 10) : "", source: contact.source ?? "MANUAL", adCampaignId: contact.adCampaignId ?? "",
  });
  const [campaigns, setCampaigns] = useState<{ id: string; name: string }[]>([]);
  const [state, setState] = useState<"" | "saving" | "saved" | "error">("");
  const [offer, setOffer] = useState(false);
  useEffect(() => { fetch("/api/admin/ads/options").then((r) => (r.ok ? r.json() : [])).then(setCampaigns).catch(() => {}); }, []);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => { setF((p) => ({ ...p, [k]: e.target.value })); setState(""); };
  const sources: readonly string[] = PICKABLE_SOURCES.includes(f.source as SalesSource) ? PICKABLE_SOURCES : [f.source, ...PICKABLE_SOURCES];

  async function patch(body: Record<string, unknown>) {
    setState("saving");
    const r = await fetch(`/api/admin/prospecting/${contact.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    setState(r.ok ? "saved" : "error");
    if (r.ok) onChanged();
  }

  function save(e: React.FormEvent) {
    e.preventDefault();
    patch({
      businessNeed: f.businessNeed, nextStep: f.nextStep,
      proposalAmount: f.proposalAmount === "" ? null : Number(f.proposalAmount),
      followUpDate: f.followUpDate || null,
      ...((SALES_SOURCES as readonly string[]).includes(f.source) ? { source: f.source } : {}),
      adCampaignId: f.source === "INSTAGRAM_ADS" && f.adCampaignId ? f.adCampaignId : null,
    });
  }

  return (
    <section className="mb-4 rounded-2xl border border-[var(--os-border)] bg-[var(--os-surface)] p-5" data-testid="sales-details">
      {contact.archivedAt && (
        <div role="status" className="mb-4 flex flex-wrap items-center gap-2 rounded-lg bg-[var(--os-surface-2)] p-3 text-[13px] text-[var(--os-text)]">
          <Archive className="h-4 w-4 text-[var(--os-text-muted)]" /> {t("s.archived")} · {t("s.archiveIntro")}
          <button onClick={() => patch({ archived: false })} className="ml-auto inline-flex h-8 items-center gap-1 rounded-lg border border-[var(--os-border-hover)] px-2.5 font-medium"><RotateCcw className="h-3.5 w-3.5" /> {t("c.restore")}</button>
        </div>
      )}
      <form onSubmit={save} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2"><label htmlFor="cd-need" className={lbl}>{t("s.need")}</label><textarea id="cd-need" rows={2} value={f.businessNeed} onChange={set("businessNeed")} className={`${input} h-auto py-2`} /></div>
        <div><label htmlFor="cd-price" className={lbl}>{t("s.price")}</label><input id="cd-price" type="number" min={0} value={f.proposalAmount} onChange={set("proposalAmount")} className={input} /></div>
        <div><label htmlFor="cd-fu" className={lbl}>{t("s.followUp")}</label><input id="cd-fu" type="date" value={f.followUpDate} onChange={set("followUpDate")} className={input} /></div>
        <div className="sm:col-span-2"><label htmlFor="cd-next" className={lbl}>{t("s.nextStep")}</label><input id="cd-next" value={f.nextStep} onChange={set("nextStep")} className={input} /></div>
        <div><label htmlFor="cd-src" className={lbl}>{t("s.source")}</label>
          <select id="cd-src" value={f.source} onChange={set("source")} className={input}>{sources.map((s) => <option key={s} value={s}>{sourceLabel(s, lang)}</option>)}</select></div>
        {f.source === "INSTAGRAM_ADS" ? (
          <div><label htmlFor="cd-camp" className={lbl}>{t("s.campaign")}</label>
            <select id="cd-camp" value={f.adCampaignId} onChange={set("adCampaignId")} className={input}><option value="">{t("c.none")}</option>{campaigns.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
        ) : <div />}
        <div className="flex flex-wrap items-center gap-2 sm:col-span-2">
          <button type="submit" disabled={state === "saving"} className="h-9 rounded-lg bg-[var(--os-accent)] px-4 text-[13px] font-semibold text-white disabled:opacity-50">{t("c.save")}</button>
          <button type="button" onClick={() => setOffer(true)} className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--os-border-hover)] px-3 text-[13px] font-medium text-[var(--os-text)]"><FileText className="h-4 w-4" /> {t("t.createOffer")}</button>
          {!contact.archivedAt && <button type="button" onClick={() => patch({ archived: true })} className="ml-auto inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-[13px] font-medium text-[var(--os-text-muted)] hover:bg-[var(--os-hover)]"><Archive className="h-4 w-4" /> {t("c.archive")}</button>}
          {state === "saved" && <span role="status" className="text-[13px] text-[var(--os-success-fg)]">{t("set.saved")}</span>}
          {state === "error" && <span role="alert" className="text-[13px] text-[var(--os-danger-fg)]">{t("c.error")}</span>}
        </div>
      </form>
      {offer && <ProposalBuilder prospectId={contact.id} prospectName={contact.name} sector={contact.sector} onClose={() => setOffer(false)} onCreated={() => { setOffer(false); onChanged(); }} />}
    </section>
  );
}

"use client";

/**
 * Add a contact (V2). Only the business name and one way to reach them are required.
 * Live duplicate check by phone or Instagram, archived contacts included: an archived match is restored
 * instead of creating a second record. Creating a contact never marks anything as sent.
 */
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { useDialog } from "@/components/admin/dialog";
import { useLang } from "@/components/admin/lang";
import { PICKABLE_SOURCES, sourceLabel } from "@/lib/sales-stages";

type Dup = { id: string; name: string; status: string; archivedAt?: string | null };
const input = "h-9 w-full rounded-lg border border-[var(--os-control-border)] bg-[var(--os-control-bg)] px-2.5 text-[14px] text-[var(--os-text)]";
const lbl = "mb-1 block text-[12px] font-semibold text-[var(--os-text-muted)]";

export function ContactDialog({ onClose, onSaved }: { onClose: () => void; onSaved: (id: string) => void }) {
  const { t, lang } = useLang();
  const { dialogProps } = useDialog({ open: true, onClose, label: t("s.addContact") });
  const [f, setF] = useState({ name: "", phone: "", instagram: "", email: "", website: "", source: "INSTAGRAM", adCampaignId: "", businessNeed: "", proposalAmount: "", nextStep: "", followUpDate: "", notes: "", inbound: false });
  const [campaigns, setCampaigns] = useState<{ id: string; name: string }[]>([]);
  const [dups, setDups] = useState<Dup[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setF((p) => ({ ...p, [k]: e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value }));

  useEffect(() => { fetch("/api/admin/ads/options").then((r) => (r.ok ? r.json() : [])).then(setCampaigns).catch(() => {}); }, []);
  useEffect(() => {
    const phone = f.phone.trim(), ig = f.instagram.trim().replace(/^@/, "");
    if (phone.length < 6 && ig.length < 3) { const id = setTimeout(() => setDups([]), 0); return () => clearTimeout(id); }
    const id = setTimeout(() => {
      const q = new URLSearchParams(); if (phone.length >= 6) q.set("phone", phone); if (ig.length >= 3) q.set("instagram", ig);
      fetch(`/api/admin/duplicates?${q}`).then((r) => (r.ok ? r.json() : { duplicates: [] })).then((d) => setDups(d.duplicates ?? [])).catch(() => {});
    }, 350);
    return () => clearTimeout(id);
  }, [f.phone, f.instagram]);

  async function restore(id: string) {
    setBusy(true);
    const r = await fetch(`/api/admin/prospecting/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ archived: false }) });
    setBusy(false);
    if (r.ok) onSaved(id); else setError(t("c.error"));
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!f.name.trim()) return;
    if (!f.phone.trim() && !f.instagram.trim()) { setError(t("s.needPhoneOrIg")); return; }
    setBusy(true);
    const body = {
      name: f.name.trim(), phone: f.phone.trim(), instagram: f.instagram.trim(), email: f.email.trim(), website: f.website.trim(),
      source: f.source, adCampaignId: f.source === "INSTAGRAM_ADS" && f.adCampaignId ? f.adCampaignId : null,
      businessNeed: f.businessNeed.trim(), nextStep: f.nextStep.trim(),
      proposalAmount: f.proposalAmount ? Number(f.proposalAmount) : null,
      followUpDate: f.followUpDate || null,
      status: f.inbound ? "REPONDU" : "A_ENVOYER",
    };
    const r = await fetch("/api/admin/prospecting", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const d = await r.json().catch(() => ({}));
    if (r.status === 409 && d.duplicate) { setBusy(false); setDups([d.duplicate]); return; }
    if (!r.ok) { setBusy(false); setError(d.error || t("c.error")); return; }
    if (f.notes.trim()) {
      await fetch(`/api/admin/prospecting/${d.id}/notes`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ content: f.notes.trim() }) }).catch(() => null);
    }
    setBusy(false);
    onSaved(d.id);
  }

  return (
    <>
      <div className="fixed inset-0 z-50 bg-[var(--os-overlay)]" onClick={onClose} />
      <div {...dialogProps} className="fixed inset-x-3 top-[6vh] z-50 mx-auto flex max-h-[88vh] max-w-[620px] flex-col rounded-2xl border border-[var(--os-border)] bg-[var(--os-surface)] shadow-2xl">
        <div className="flex items-center border-b border-[var(--os-border)] px-5 py-4">
          <h2 className="text-[17px] font-semibold text-[var(--os-text)]">{t("s.addContact")}</h2>
          <button onClick={onClose} aria-label={t("c.close")} className="ml-auto rounded-lg p-1.5 text-[var(--os-text-muted)] hover:bg-[var(--os-hover)]"><X className="h-5 w-5" /></button>
        </div>
        <form id="contact-form" onSubmit={save} className="grid flex-1 grid-cols-1 gap-3 overflow-y-auto px-5 py-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><label htmlFor="c-name" className={lbl}>{t("s.businessName")} *</label><input id="c-name" required value={f.name} onChange={set("name")} className={input} /></div>
          <div><label htmlFor="c-phone" className={lbl}>{t("s.phone")}</label><input id="c-phone" value={f.phone} onChange={set("phone")} inputMode="tel" className={input} /></div>
          <div><label htmlFor="c-ig" className={lbl}>{t("s.instagram")}</label><input id="c-ig" value={f.instagram} onChange={set("instagram")} placeholder="@" className={input} /></div>
          {dups.length > 0 && (
            <div role="alert" className="rounded-lg border border-[var(--os-warning-border,#FDE68A)] bg-[var(--os-warning-bg,#FFFBEB)] p-3 text-[13px] text-[var(--os-text)] sm:col-span-2">
              <b>{t("s.dupFound")}</b>
              {dups.map((d) => (
                <div key={d.id} className="mt-1 flex items-center gap-2">
                  <a href={`/admin/prospecting/${d.id}`} className="font-medium underline">{d.name}</a>
                  {d.archivedAt ? <><span className="text-[var(--os-text-muted)]">{t("s.dupArchived")}</span>
                    <button type="button" disabled={busy} onClick={() => restore(d.id)} className="ml-auto rounded-md border border-[var(--os-border-hover)] px-2 py-1 text-[12.5px] font-medium">{t("c.restore")}</button></> : null}
                </div>
              ))}
            </div>
          )}
          <div><label htmlFor="c-email" className={lbl}>{t("s.email")}</label><input id="c-email" type="email" value={f.email} onChange={set("email")} className={input} /></div>
          <div><label htmlFor="c-web" className={lbl}>{t("s.website")}</label><input id="c-web" value={f.website} onChange={set("website")} className={input} /></div>
          <div><label htmlFor="c-src" className={lbl}>{t("s.source")}</label>
            <select id="c-src" value={f.source} onChange={set("source")} className={input}>{PICKABLE_SOURCES.map((s) => <option key={s} value={s}>{sourceLabel(s, lang)}</option>)}</select></div>
          {f.source === "INSTAGRAM_ADS" ? (
            <div><label htmlFor="c-camp" className={lbl}>{t("s.campaign")}</label>
              <select id="c-camp" value={f.adCampaignId} onChange={set("adCampaignId")} className={input}>
                <option value="">{t("c.none")}</option>{campaigns.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select></div>
          ) : <div />}
          <label className="flex items-center gap-2 text-[13px] text-[var(--os-text)] sm:col-span-2">
            <input type="checkbox" checked={f.inbound} onChange={set("inbound")} /> {t("s.inboundHint")} → {t("s.inboundStart")} “{lang === "fr" ? "A répondu" : "Replied"}”
          </label>
          <div className="sm:col-span-2"><label htmlFor="c-need" className={lbl}>{t("s.need")}</label><textarea id="c-need" rows={2} value={f.businessNeed} onChange={set("businessNeed")} className={`${input} h-auto py-2`} /></div>
          <div><label htmlFor="c-price" className={lbl}>{t("s.price")}</label><input id="c-price" type="number" min={0} value={f.proposalAmount} onChange={set("proposalAmount")} className={input} /></div>
          <div><label htmlFor="c-fu" className={lbl}>{t("s.followUp")}</label><input id="c-fu" type="date" value={f.followUpDate} onChange={set("followUpDate")} className={input} /></div>
          <div className="sm:col-span-2"><label htmlFor="c-next" className={lbl}>{t("s.nextStep")}</label><input id="c-next" value={f.nextStep} onChange={set("nextStep")} className={input} /></div>
          <div className="sm:col-span-2"><label htmlFor="c-notes" className={lbl}>{t("s.conversation")}</label><textarea id="c-notes" rows={3} value={f.notes} onChange={set("notes")} className={`${input} h-auto py-2`} /></div>
          {error && <p role="alert" className="text-[13px] text-[var(--os-danger-fg)] sm:col-span-2">{error}</p>}
        </form>
        <div className="flex justify-end gap-2 border-t border-[var(--os-border)] px-5 py-3">
          <button type="button" onClick={onClose} className="h-9 rounded-lg border border-[var(--os-border-hover)] px-3 text-[13px] font-medium text-[var(--os-text)]">{t("c.cancel")}</button>
          <button type="submit" form="contact-form" disabled={busy || !f.name.trim()} className="h-9 rounded-lg bg-[var(--os-accent)] px-4 text-[13px] font-semibold text-white disabled:opacity-50">{t("c.save")}</button>
        </div>
      </div>
    </>
  );
}

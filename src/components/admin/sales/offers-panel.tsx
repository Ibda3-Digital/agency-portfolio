"use client";

/**
 * V2 Offers (proposals) on the "Offers & contracts" tab: every offer with its contact, price and status,
 * Create offer (pick a contact, then the existing offer builder), and the next step of the workflow:
 * Mark sent → Accepted → Make client. Accepting stays admin-only on the server. PDFs remain optional.
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Plus, X, FileDown } from "lucide-react";
import { useLang } from "@/components/admin/lang";
import { useDialog } from "@/components/admin/dialog";
import { ProposalBuilder } from "@/components/admin/proposal-builder";
import { cn } from "@/lib/utils";

type Offer = { id: string; amount: number; currency: string; status: string; packageName: string | null; services: string; createdAt: string; sentAt: string | null; clientId: string | null;
  prospect: { id: string; name: string; sector: string; status: string } };
type Pick = { id: string; name: string; sector: string };

const STATUS: Record<string, [string, string, string]> = {
  DRAFT: ["Draft", "Brouillon", "bg-[var(--os-hover)] text-[var(--os-text-muted)]"],
  SENT: ["Sent", "Envoyée", "bg-[var(--os-accent-soft)] text-[var(--os-accent-ink)]"],
  ACCEPTED: ["Accepted", "Acceptée", "bg-[var(--os-success-bg)] text-[var(--os-success-fg)]"],
  REJECTED: ["Not accepted", "Refusée", "bg-[var(--os-hover)] text-[var(--os-text-faint)]"],
};
const mad = (n: number, c = "MAD") => `${new Intl.NumberFormat("fr-MA", { maximumFractionDigits: 0 }).format(n)} ${c}`;

function PickContact({ onPick, onClose }: { onPick: (p: Pick) => void; onClose: () => void }) {
  const { t } = useLang();
  const { dialogProps } = useDialog({ open: true, onClose, label: t("t.createOffer") });
  const [all, setAll] = useState<Pick[]>([]);
  const [q, setQ] = useState("");
  useEffect(() => { fetch("/api/admin/sales/contacts").then((r) => (r.ok ? r.json() : { contacts: [] })).then((d) => setAll(d.contacts ?? [])).catch(() => {}); }, []);
  const list = all.filter((c) => !q.trim() || c.name.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 30);
  return (
    <>
      <div className="fixed inset-0 z-50 bg-[var(--os-overlay)]" onClick={onClose} />
      <div {...dialogProps} className="fixed inset-x-3 top-[10vh] z-50 mx-auto flex max-h-[75vh] max-w-[480px] flex-col rounded-2xl border border-[var(--os-border)] bg-[var(--os-surface)] shadow-2xl">
        <div className="flex items-center border-b border-[var(--os-border)] px-5 py-4">
          <h2 className="text-[16px] font-semibold text-[var(--os-text)]">{t("t.createOffer")}</h2>
          <button onClick={onClose} aria-label={t("c.close")} className="ml-auto rounded-lg p-1.5 text-[var(--os-text-muted)] hover:bg-[var(--os-hover)]"><X className="h-5 w-5" /></button>
        </div>
        <div className="p-4"><input autoFocus aria-label={t("s.searchContacts")} value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("s.searchContacts")} className="h-9 w-full rounded-lg border border-[var(--os-control-border)] bg-[var(--os-control-bg)] px-3 text-[14px] text-[var(--os-text)]" /></div>
        <ul className="flex-1 overflow-y-auto px-2 pb-3">
          {list.map((c) => <li key={c.id}><button onClick={() => onPick(c)} className="w-full rounded-lg px-3 py-2 text-left text-[14px] text-[var(--os-text)] hover:bg-[var(--os-hover)]">{c.name}<span className="ml-2 text-[12px] text-[var(--os-text-faint)]">{c.sector}</span></button></li>)}
          {!list.length && <li className="px-3 py-4 text-[13px] text-[var(--os-text-muted)]">{t("s.noContacts")}</li>}
        </ul>
      </div>
    </>
  );
}

export function OffersPanel() {
  const { t, lang } = useLang();
  const router = useRouter();
  const params = useSearchParams();
  const [offers, setOffers] = useState<Offer[] | null>(null);
  const [picking, setPicking] = useState(params.get("new") === "offer");
  const [builder, setBuilder] = useState<Pick | null>(null);
  const [msg, setMsg] = useState("");
  const load = useCallback(() => { fetch("/api/admin/proposals").then((r) => (r.ok ? r.json() : [])).then((d) => setOffers(Array.isArray(d) ? d : d.proposals ?? [])).catch(() => setOffers([])); }, []);
  useEffect(() => { load(); }, [load]);
  const open = useMemo(() => (offers ?? []).filter((o) => o.status !== "REJECTED"), [offers]);

  async function setStatus(o: Offer, status: string) {
    setMsg("");
    const r = await fetch(`/api/admin/proposals/${o.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
    if (!r.ok) { const d = await r.json().catch(() => ({})); setMsg(d.error || t("c.error")); return; }
    load();
  }
  async function makeClient(o: Offer) {
    const r = await fetch(`/api/admin/prospecting/${o.prospect.id}/convert-to-client`, { method: "POST" });
    if (!r.ok) { setMsg(t("c.error")); return; }
    const d = await r.json();
    router.push(`/admin/clients/${d.clientId}`);
  }

  return (
    <section className="mb-6" aria-labelledby="offers-h">
      <div className="mb-2.5 flex items-center gap-2">
        <h2 id="offers-h" className="text-[15px] font-semibold text-[var(--os-text)]">{lang === "fr" ? "Offres" : "Offers"}</h2>
        <span className="text-[13px] tabular-nums text-[var(--os-text-muted)]">{open.length}</span>
        <button onClick={() => setPicking(true)} className="ml-auto flex h-9 items-center gap-1.5 rounded-lg bg-[var(--os-accent)] px-3 text-[13px] font-semibold text-white"><Plus className="h-4 w-4" /> {t("t.createOffer")}</button>
      </div>
      {msg && <p role="alert" className="mb-2 text-[13px] text-[var(--os-danger-fg)]">{msg}</p>}
      <div className="overflow-x-auto rounded-xl border border-[var(--os-border)] bg-[var(--os-surface)]">
        {offers === null ? <p className="px-4 py-6 text-[13px] text-[var(--os-text-muted)]">{t("c.loading")}</p> : !offers.length ? <p className="px-4 py-8 text-center text-[13px] text-[var(--os-text-muted)]">{lang === "fr" ? "Aucune offre pour l'instant." : "No offers yet."}</p> : (
          <table className="w-full min-w-[720px] text-left text-[13.5px]">
            <tbody>
              {offers.map((o) => {
                const st = STATUS[o.status] ?? STATUS.DRAFT;
                return (
                  <tr key={o.id} className="border-b border-[var(--os-border)] last:border-0">
                    <td className="px-3 py-2.5"><Link href={`/admin/prospecting/${o.prospect.id}`} className="font-semibold text-[var(--os-text)]">{o.prospect.name}</Link>
                      <div className="line-clamp-1 text-[12px] text-[var(--os-text-muted)]">{o.packageName || o.services}</div></td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-[var(--os-text)]">{mad(o.amount, o.currency)}</td>
                    <td className="px-3 py-2.5"><span className={cn("rounded-full px-2 py-0.5 text-[12px] font-medium", st[2])}>{lang === "fr" ? st[1] : st[0]}</span></td>
                    <td className="px-3 py-2.5 text-right whitespace-nowrap">
                      <a href={`/api/admin/proposals/${o.id}/pdf`} target="_blank" rel="noopener noreferrer" title="PDF" aria-label={`PDF ${o.prospect.name}`} className="mr-1 inline-grid h-8 w-8 place-items-center rounded-lg text-[var(--os-text-muted)] hover:bg-[var(--os-hover)]"><FileDown className="h-4 w-4" /></a>
                      {o.status === "DRAFT" && <button onClick={() => window.confirm(lang === "fr" ? "Avez-vous envoyé cette offre au client ?" : "Did you send this offer to the client?") && setStatus(o, "SENT")} className="h-8 rounded-lg border border-[var(--os-border-hover)] px-2.5 text-[12.5px] font-medium text-[var(--os-text)]">{lang === "fr" ? "Marquer envoyée" : "Mark sent"}</button>}
                      {o.status === "SENT" && <>
                        <button onClick={() => setStatus(o, "ACCEPTED")} className="h-8 rounded-lg bg-[var(--os-accent)] px-2.5 text-[12.5px] font-semibold text-white">{lang === "fr" ? "Acceptée" : "Accepted"}</button>
                        <button onClick={() => setStatus(o, "REJECTED")} className="ml-1 h-8 rounded-lg px-2.5 text-[12.5px] font-medium text-[var(--os-text-muted)] hover:bg-[var(--os-hover)]">{lang === "fr" ? "Refusée" : "Not accepted"}</button>
                      </>}
                      {o.status === "ACCEPTED" && (o.clientId
                        ? <Link href={`/admin/clients/${o.clientId}`} className="text-[12.5px] font-medium text-[var(--os-accent-ink)]">{t("s.client")} →</Link>
                        : <button onClick={() => makeClient(o)} className="h-8 rounded-lg bg-[var(--os-accent)] px-2.5 text-[12.5px] font-semibold text-white">{lang === "fr" ? "Créer le client" : "Make client"}</button>)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
      {picking && <PickContact onClose={() => setPicking(false)} onPick={(p) => { setPicking(false); setBuilder(p); }} />}
      {builder && <ProposalBuilder prospectId={builder.id} prospectName={builder.name} sector={builder.sector} onClose={() => setBuilder(null)} onCreated={() => { setBuilder(null); load(); }} />}
    </section>
  );
}

"use client";

/** Marketing results: what the ads brought (entered by hand + contacts linked in Sales) and what was published. */
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { useLang } from "@/components/admin/lang";
import { CONTENT_CHANNEL_LABELS, type ContentChannel } from "@/lib/content-posts";

type Row = { id: string; name: string; platform: string; status: string; messages: number; interested: number; newClients: number; linkedContacts: number; linkedClients: number; spend?: number; revenue?: number; acquisitionCost?: number | null };
type Data = { finance: boolean; campaigns: Row[]; content: { channel: string; published: number }[] };
const mad = (n: number | null | undefined) => (n == null ? "—" : `${new Intl.NumberFormat("fr-MA", { maximumFractionDigits: 0 }).format(n)} MAD`);

export default function MarketingResultsPage() {
  const { lang } = useLang();
  const fr = lang === "fr";
  const [d, setD] = useState<Data | null>(null);
  useEffect(() => { fetch("/api/admin/marketing/results").then((r) => (r.ok ? r.json() : null)).then(setD).catch(() => setD(null)); }, []);
  if (!d) return <div className="grid place-items-center py-16"><Loader2 className="h-5 w-5 animate-spin text-[var(--os-text-faint)]" /></div>;
  const th = "px-3 py-2.5 text-right";
  return (
    <div className="flex flex-col gap-5">
      <p className="text-[13px] text-[var(--os-text-muted)]">{fr ? "Chiffres saisis à la main chaque semaine, et contacts réellement liés à une campagne dans les Ventes. Rien n'est importé des plateformes." : "Figures entered by hand each week, plus contacts actually linked to a campaign in Sales. Nothing is imported from the ad platforms."}</p>
      <section className="overflow-x-auto rounded-xl border border-[var(--os-border)] bg-[var(--os-surface)]">
        {d.campaigns.length === 0 ? <p className="px-4 py-10 text-center text-[13.5px] text-[var(--os-text-muted)]">{fr ? "Aucune campagne suivie. Ajoutez-en une dans Publicités." : "No campaigns tracked yet. Add one in Ads."}</p> : (
          <table className="w-full min-w-[760px] text-left text-[13.5px]">
            <thead><tr className="border-b border-[var(--os-border)] text-[12px] font-semibold text-[var(--os-text-muted)]">
              <th className="px-3 py-2.5">{fr ? "Campagne" : "Campaign"}</th>
              {d.finance && <th className={th}>{fr ? "Dépensé" : "Spent"}</th>}
              <th className={th}>{fr ? "Messages" : "Messages"}</th><th className={th}>{fr ? "Intéressés" : "Interested"}</th><th className={th}>{fr ? "Nouveaux clients" : "New clients"}</th>
              {d.finance && <><th className={th}>{fr ? "Reçu" : "Received"}</th><th className={th}>{fr ? "Coût par client" : "Cost per client"}</th></>}
              <th className={th}>{fr ? "Contacts liés" : "Linked contacts"}</th>
            </tr></thead>
            <tbody>{d.campaigns.map((c) => (
              <tr key={c.id} className="border-b border-[var(--os-border)] last:border-0">
                <td className="px-3 py-2.5"><b className="font-semibold text-[var(--os-text)]">{c.name}</b><div className="text-[12px] text-[var(--os-text-muted)]">{c.platform}</div></td>
                {d.finance && <td className="px-3 py-2.5 text-right tabular-nums">{mad(c.spend)}</td>}
                <td className="px-3 py-2.5 text-right tabular-nums">{c.messages}</td><td className="px-3 py-2.5 text-right tabular-nums">{c.interested}</td><td className="px-3 py-2.5 text-right tabular-nums">{c.newClients}</td>
                {d.finance && <><td className="px-3 py-2.5 text-right tabular-nums">{mad(c.revenue)}</td><td className="px-3 py-2.5 text-right tabular-nums">{mad(c.acquisitionCost)}</td></>}
                <td className="px-3 py-2.5 text-right tabular-nums">{c.linkedContacts}{c.linkedClients ? ` · ${c.linkedClients} ${fr ? "clients" : "won"}` : ""}</td>
              </tr>
            ))}</tbody>
          </table>
        )}
      </section>
      <section className="rounded-xl border border-[var(--os-border)] bg-[var(--os-surface)] p-4">
        <h2 className="mb-2 text-[14px] font-semibold text-[var(--os-text)]">{fr ? "Contenu publié" : "Content published"}</h2>
        {d.content.length ? <ul className="flex flex-wrap gap-4 text-[13.5px]">{d.content.map((c) => <li key={c.channel}><span className="text-[var(--os-text-muted)]">{CONTENT_CHANNEL_LABELS[c.channel as ContentChannel] ?? c.channel}</span> <b className="tabular-nums text-[var(--os-text)]">{c.published}</b></li>)}</ul>
          : <p className="text-[13px] text-[var(--os-text-muted)]">{fr ? "Rien de publié pour l'instant." : "Nothing published yet."}</p>}
      </section>
    </div>
  );
}

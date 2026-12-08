"use client";

/** V2 client page tabs: Money (owner/admin only), Conversation and Files. Read-only views over existing records. */
import { useEffect, useState } from "react";
import Link from "next/link";
import { Loader2, MessageSquare, StickyNote, Flag, FileText } from "lucide-react";
import { PAYMENT_METHOD_LABELS, type PaymentMethod } from "@/lib/money";

const mad = (n: number) => `${new Intl.NumberFormat("fr-MA", { maximumFractionDigits: 0 }).format(n)} MAD`;
const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
const empty = (text: string) => <p className="rounded-xl border border-[var(--os-border)] bg-[var(--os-surface)] px-4 py-10 text-center text-[13.5px] text-[var(--os-text-muted)]">{text}</p>;

export type ClientMoneyData = {
  agreed: number; agreedSource: "offers" | "manual"; received: number; receivedExVat: number; remaining: number; owedOnInvoices: number;
  invoices: { id: string; invoiceNumber: string; total: number; taxRate: number; status: string; dueDate: string | null; createdAt: string; projectId: string | null;
    payments: { id: string; amount: number; method: string; paidAt: string; reference: string }[] }[];
};

export function useClientMoney(clientId: string, enabled: boolean) {
  const [data, setData] = useState<ClientMoneyData | null>(null);
  useEffect(() => {
    if (!enabled) return;
    fetch(`/api/admin/clients/${clientId}/money`).then((r) => (r.ok ? r.json() : null)).then(setData).catch(() => setData(null));
  }, [clientId, enabled]);
  return data;
}

export function MoneyFigures({ m }: { m: ClientMoneyData }) {
  return (
    <div className="flex gap-6">
      {[["Agreed price (excl. VAT)", m.agreed], ["Received (incl. VAT)", m.received], ["Remaining (excl. VAT)", m.remaining]].map(([l, v]) => (
        <div key={l as string}><div className="text-[12px] text-[var(--os-text-muted)]">{l}</div>
          <div className={`text-[16px] font-semibold tabular-nums ${String(l).startsWith("Remaining") && (v as number) > 0 ? "text-[var(--os-warning-fg)]" : "text-[var(--os-text)]"}`}>{mad(v as number)}</div></div>
      ))}
    </div>
  );
}

export function MoneyTab({ clientId, m }: { clientId: string; m: ClientMoneyData | null }) {
  if (!m) return <div className="grid place-items-center py-10"><Loader2 className="h-5 w-5 animate-spin text-[var(--os-text-faint)]" /></div>;
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-[var(--os-border)] bg-[var(--os-surface)] p-4">
        <MoneyFigures m={m} />
        <p className="text-[12px] text-[var(--os-text-muted)]">{m.agreedSource === "offers" ? "Agreed price comes from accepted offers and signed contracts." : "Agreed price is the value entered on the client."} Received counts recorded payments only.</p>
        <Link href={`/admin/invoices?clientId=${clientId}`} className="ml-auto inline-flex h-9 items-center rounded-lg bg-[var(--os-accent)] px-3 text-[13px] font-semibold text-white">Create invoice</Link>
      </div>
      {m.invoices.length === 0 ? empty("No invoices linked to this client yet. Older invoices stay unlinked until you link them on the invoice.") : (
        <div className="overflow-x-auto rounded-xl border border-[var(--os-border)] bg-[var(--os-surface)]">
          <table className="w-full min-w-[640px] text-left text-[13.5px]">
            <thead><tr className="border-b border-[var(--os-border)] text-[12px] font-semibold text-[var(--os-text-muted)]"><th className="px-3 py-2.5">Invoice</th><th className="px-3 py-2.5">Status</th><th className="px-3 py-2.5 text-right">Total</th><th className="px-3 py-2.5">Payments</th></tr></thead>
            <tbody>
              {m.invoices.map((i) => (
                <tr key={i.id} className="border-b border-[var(--os-border)] align-top last:border-0">
                  <td className="px-3 py-2.5"><Link href="/admin/invoices" className="font-semibold text-[var(--os-text)]">{i.invoiceNumber}</Link><div className="text-[12px] text-[var(--os-text-muted)]">{day(i.createdAt)} · VAT {i.taxRate}%</div></td>
                  <td className="px-3 py-2.5 text-[var(--os-text)]">{i.status.charAt(0) + i.status.slice(1).toLowerCase()}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums text-[var(--os-text)]">{mad(i.total)}</td>
                  <td className="px-3 py-2.5 text-[12.5px] text-[var(--os-text-muted)]">
                    {i.payments.length ? i.payments.map((p) => <div key={p.id}>{mad(p.amount)} · {PAYMENT_METHOD_LABELS[p.method as PaymentMethod] ?? p.method} · {day(p.paidAt)}</div>)
                      : i.status === "PAID" ? "Marked paid (no payment details recorded)" : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

type Item = { id: string; kind: "message" | "note" | "step"; at: string; who: string | null; text: string; meta: string };
export function ConversationTab({ clientId }: { clientId: string }) {
  const [d, setD] = useState<{ items: Item[]; prospectId: string | null } | null>(null);
  useEffect(() => { fetch(`/api/admin/clients/${clientId}/conversation`).then((r) => (r.ok ? r.json() : { items: [], prospectId: null })).then(setD).catch(() => setD({ items: [], prospectId: null })); }, [clientId]);
  if (!d) return <div className="grid place-items-center py-10"><Loader2 className="h-5 w-5 animate-spin text-[var(--os-text-faint)]" /></div>;
  if (!d.items.length) return empty(d.prospectId ? "No messages or notes were recorded before this client was won." : "This client was not created from a Sales contact, so there is no earlier conversation.");
  const Icon = { message: MessageSquare, note: StickyNote, step: Flag };
  return (
    <div className="rounded-xl border border-[var(--os-border)] bg-[var(--os-surface)]">
      {d.items.map((i) => { const I = Icon[i.kind]; return (
        <div key={i.id} className="flex gap-3 border-b border-[var(--os-border)] px-4 py-3 last:border-0">
          <I className="mt-0.5 h-4 w-4 shrink-0 text-[var(--os-text-faint)]" />
          <div className="min-w-0 flex-1">
            <p className="whitespace-pre-wrap text-[13.5px] text-[var(--os-text)]">{i.text}</p>
            <p className="mt-0.5 text-[12px] text-[var(--os-text-muted)]">{[day(i.at), i.who, i.meta].filter(Boolean).join(" · ")}</p>
          </div>
        </div>
      ); })}
      {d.prospectId && <div className="px-4 py-2.5"><Link href={`/admin/prospecting/${d.prospectId}`} className="text-[12.5px] font-medium text-[var(--os-accent-ink)]">Open the original contact →</Link></div>}
    </div>
  );
}

export function FilesTab({ query }: { query: string }) {
  const [docs, setDocs] = useState<{ id: string; title: string; fileName: string | null; createdAt: string }[] | null>(null);
  useEffect(() => { fetch(`/api/admin/documents?${query}&limit=100`).then((r) => (r.ok ? r.json() : { documents: [] })).then((d) => setDocs(d.documents ?? [])).catch(() => setDocs([])); }, [query]);
  if (!docs) return <div className="grid place-items-center py-10"><Loader2 className="h-5 w-5 animate-spin text-[var(--os-text-faint)]" /></div>;
  return (
    <div className="rounded-xl border border-[var(--os-border)] bg-[var(--os-surface)]">
      {docs.length ? docs.map((d) => (
        <Link key={d.id} href="/admin/documents" className="flex items-center gap-3 border-b border-[var(--os-border)] px-4 py-3 last:border-0 hover:bg-[var(--os-hover)]">
          <FileText className="h-4 w-4 text-[var(--os-text-faint)]" /><span className="flex-1 text-[13.5px] text-[var(--os-text)]">{d.title || d.fileName}</span><span className="text-[12px] text-[var(--os-text-muted)]">{day(d.createdAt)}</span>
        </Link>
      )) : <p className="px-4 py-8 text-center text-[13.5px] text-[var(--os-text-muted)]">No files yet.</p>}
      <div className="border-t border-[var(--os-border)] px-4 py-2.5"><Link href="/admin/documents" className="text-[12.5px] font-medium text-[var(--os-accent-ink)]">Upload in Documents →</Link></div>
    </div>
  );
}

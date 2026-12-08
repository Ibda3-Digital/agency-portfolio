"use client";

/**
 * Record partial or full payments for one invoice (any method, with a reference), and remove one
 * recorded by mistake. The server locks the invoice, re-checks the balance and ignores a repeated
 * submit of the same form (idempotency key), so a double click never records two payments.
 */
import { useEffect, useState } from "react";
import { X, Trash2, Loader2 } from "lucide-react";
import { useDialog } from "@/components/admin/dialog";
import { PAYMENT_METHODS, PAYMENT_METHOD_LABELS, type PaymentMethod } from "@/lib/money";

type Payment = { id: string; amount: number; method: PaymentMethod; paidAt: string; reference: string };
const mad = (n: number) => `${n.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MAD`;
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const newKey = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`);

export function PaymentsDialog({ invoice, onClose, onChanged }: {
  invoice: { id: string; invoiceNumber: string; clientName: string; total: number; status: string; taxRate: number };
  onClose: () => void; onChanged: () => void;
}) {
  const { dialogProps } = useDialog({ open: true, onClose, label: `Payments for ${invoice.invoiceNumber}` });
  const [payments, setPayments] = useState<Payment[] | null>(null);
  const [balance, setBalance] = useState(0);
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState<PaymentMethod>("BANK_TRANSFER");
  const [date, setDate] = useState(today());
  const [reference, setReference] = useState("");
  const [key, setKey] = useState(newKey);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const payable = invoice.status === "SENT" || invoice.status === "OVERDUE";

  async function load() {
    const r = await fetch(`/api/admin/invoices/${invoice.id}/payments`);
    if (!r.ok) { setError("Could not load payments."); setPayments([]); return; }
    const d = await r.json();
    setPayments(d.payments); setBalance(d.balance);
    setAmount((a) => (a === "" ? String(d.balance) : a));
  }
  useEffect(() => {
    const t = setTimeout(() => { void load(); }, 0);
    return () => clearTimeout(t);
    // load reads only invoice.id
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [invoice.id]);

  async function record(e: React.FormEvent) {
    e.preventDefault();
    const value = Number(String(amount).replace(/\s/g, "").replace(",", "."));
    setBusy(true); setError("");
    const r = await fetch(`/api/admin/invoices/${invoice.id}/payments`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount: value, method, paidAt: date, reference, idempotencyKey: key }),
    }).catch(() => null);
    setBusy(false);
    if (!r || !r.ok) { const d = await r?.json().catch(() => null); setError(d?.error ?? "Could not record the payment."); return; }
    setKey(newKey()); setReference(""); setAmount("");
    await load(); onChanged();
  }

  async function remove(p: Payment) {
    if (!confirm(`Remove the ${mad(p.amount)} payment of ${new Date(p.paidAt).toLocaleDateString("fr-FR")}?`)) return;
    const r = await fetch(`/api/admin/invoices/${invoice.id}/payments/${p.id}`, { method: "DELETE" });
    if (!r.ok) { setError("Could not remove the payment."); return; }
    setAmount(""); await load(); onChanged();
  }

  const paid = (payments ?? []).reduce((s, p) => s + p.amount, 0);
  const field = "h-9 w-full rounded-lg border border-[var(--os-control-border)] bg-[var(--os-control-bg)] px-2.5 text-[14px] text-[var(--os-text)]";
  return (
    <>
      <div className="fixed inset-0 z-50 bg-[var(--os-overlay)]" onClick={onClose} />
      <div {...dialogProps} className="fixed left-1/2 top-[7vh] z-50 flex max-h-[86vh] w-[min(560px,94vw)] -translate-x-1/2 flex-col overflow-hidden rounded-2xl border border-[var(--os-border)] bg-[var(--os-surface)] shadow-2xl">
        <div className="flex flex-none items-center gap-2.5 border-b border-[var(--os-border)] px-5 py-4">
          <h2 className="text-[16px] font-semibold text-[var(--os-text)]">Payments · {invoice.invoiceNumber}</h2>
          <button onClick={onClose} aria-label="Close" className="ml-auto rounded-lg p-1.5 text-[var(--os-text-muted)] hover:bg-[var(--os-hover)]"><X className="h-5 w-5" /></button>
        </div>
        <form onSubmit={record} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
            <div className="flex flex-wrap gap-5 rounded-[10px] bg-[var(--os-surface-2)] px-3.5 py-3 text-[13px]">
              <div><div className="text-[12px] text-[var(--os-text-muted)]">{invoice.clientName}</div><div className="font-semibold tabular-nums text-[var(--os-text)]">{mad(invoice.total)} <span className="font-normal text-[var(--os-text-faint)]">incl. VAT {invoice.taxRate}%</span></div></div>
              <div><div className="text-[12px] text-[var(--os-text-muted)]">Paid</div><div className="tabular-nums text-[var(--os-text)]">{mad(paid)}</div></div>
              <div><div className="text-[12px] text-[var(--os-text-muted)]">Balance</div><div className="font-semibold tabular-nums text-[var(--os-text)]">{mad(balance)}</div></div>
            </div>
            {payments === null ? <Loader2 className="h-4 w-4 animate-spin text-[var(--os-text-faint)]" /> : payments.length > 0 && (
              <ul className="divide-y divide-[var(--os-border)] rounded-[10px] border border-[var(--os-border)]">
                {payments.map((p) => (
                  <li key={p.id} className="flex items-center gap-3 px-3 py-2 text-[13px]">
                    <span className="tabular-nums text-[var(--os-text-muted)]">{new Date(p.paidAt).toLocaleDateString("fr-FR")}</span>
                    <span className="rounded-full bg-[var(--os-hover)] px-2 py-0.5 text-[12px] text-[var(--os-text-muted)]">{PAYMENT_METHOD_LABELS[p.method]}</span>
                    <span className="truncate text-[var(--os-text-faint)]">{p.reference}</span>
                    <span className="ml-auto font-semibold tabular-nums text-[var(--os-text)]">{mad(p.amount)}</span>
                    <button type="button" onClick={() => remove(p)} aria-label="Remove this payment" className="rounded p-1 text-[var(--os-text-faint)] hover:text-[var(--os-danger-fg)]"><Trash2 className="h-3.5 w-3.5" /></button>
                  </li>
                ))}
              </ul>
            )}
            {payable ? (
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <label className="flex flex-col gap-1.5 text-[12.5px] font-medium text-[var(--os-text-muted)]">Amount received (MAD)<input className={field} inputMode="decimal" required value={amount} onChange={(e) => setAmount(e.target.value)} /></label>
                <label className="flex flex-col gap-1.5 text-[12.5px] font-medium text-[var(--os-text-muted)]">Method<select className={field} value={method} onChange={(e) => setMethod(e.target.value as PaymentMethod)}>{PAYMENT_METHODS.map((m) => <option key={m} value={m}>{PAYMENT_METHOD_LABELS[m]}</option>)}</select></label>
                <label className="flex flex-col gap-1.5 text-[12.5px] font-medium text-[var(--os-text-muted)]">Date<input className={field} type="date" required value={date} onChange={(e) => setDate(e.target.value)} /></label>
                <label className="flex flex-col gap-1.5 text-[12.5px] font-medium text-[var(--os-text-muted)]">Reference / receipt no.<input className={field} value={reference} onChange={(e) => setReference(e.target.value)} placeholder="Transfer ref. or cash receipt" /></label>
                <p className="text-[12px] text-[var(--os-text-faint)] sm:col-span-2">Less than the balance is a partial payment; the rest stays outstanding. Cash counts as revenue on the day it is received.</p>
              </div>
            ) : <p className="text-[13px] text-[var(--os-text-muted)]">{invoice.status === "PAID" ? "This invoice is fully paid." : "Only a sent or overdue invoice can receive a payment."}</p>}
            {error && <p role="alert" className="text-[13px] text-[var(--os-danger-fg)]">{error}</p>}
          </div>
          <div className="flex flex-none justify-end gap-2 border-t border-[var(--os-border)] bg-[var(--os-surface-2)] px-5 py-3.5">
            <button type="button" onClick={onClose} className="h-9 rounded-[9px] px-3.5 text-[13.5px] text-[var(--os-text-muted)] hover:bg-[var(--os-hover)]">Close</button>
            {payable && <button disabled={busy} className="h-9 rounded-[9px] bg-[#00AAFF] px-3.5 text-[13.5px] font-medium text-[#0a0a0a] disabled:opacity-60">{busy ? "Recording…" : "Record payment"}</button>}
          </div>
        </form>
      </div>
    </>
  );
}

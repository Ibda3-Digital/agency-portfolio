"use client";

/** V2 Money › Expenses: what the agency spent, by category. Owner/admin only (the API refuses others). */
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2, Plus, Lock } from "lucide-react";
import { PageHeader } from "@/components/admin/page-header";
import { MoneySummary } from "@/components/admin/money-summary";
import { EXPENSE_CATEGORIES, EXPENSE_CATEGORY_LABELS, PAYMENT_METHODS, PAYMENT_METHOD_LABELS } from "@/lib/money";

type Expense = { id: string; spentAt: string; category: (typeof EXPENSE_CATEGORIES)[number]; vendor: string; amount: number; method: (typeof PAYMENT_METHODS)[number]; notes: string };
const mad = (n: number) => `${Math.round(n).toLocaleString("fr-FR")} MAD`;
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

export default function ExpensesPage() {
  const router = useRouter();
  const [rows, setRows] = useState<Expense[] | null>(null);
  const [denied, setDenied] = useState(false);
  const [form, setForm] = useState({ spentAt: today(), category: "SOFTWARE", vendor: "", amount: "", method: "CARD", notes: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [refresh, setRefresh] = useState(0);

  const load = useCallback(() => {
    fetch("/api/admin/expenses?period=year").then((r) => {
      if (r.status === 401) { router.push("/admin/login"); return null; }
      if (r.status === 403) { setDenied(true); return null; }
      return r.ok ? r.json() : null;
    }).then((d) => { if (d) setRows(d.expenses); }).catch(() => setRows([]));
  }, [router]);
  useEffect(() => { const t = setTimeout(load, 0); return () => clearTimeout(t); }, [load]);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError("");
    const r = await fetch("/api/admin/expenses", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, amount: Number(form.amount.replace(",", ".")) }) }).catch(() => null);
    setBusy(false);
    if (!r || !r.ok) { setError("Could not save the expense. Check the amount and date."); return; }
    setForm((f) => ({ ...f, vendor: "", amount: "", notes: "" }));
    load(); setRefresh((k) => k + 1);
  }
  async function remove(x: Expense) {
    if (!confirm(`Delete the ${mad(x.amount)} expense (${x.vendor || EXPENSE_CATEGORY_LABELS[x.category]})?`)) return;
    const r = await fetch(`/api/admin/expenses/${x.id}`, { method: "DELETE" });
    if (r.ok) { load(); setRefresh((k) => k + 1); }
  }

  if (denied) return (
    <div className="mx-auto mt-16 max-w-md text-center"><Lock className="mx-auto mb-3 h-7 w-7 text-[var(--os-text-faint)]" /><h1 className="text-[16px] font-semibold text-[var(--os-text)]">Money is restricted</h1><p className="mt-1 text-[13.5px] text-[var(--os-text-muted)]">Only the owner and admins see revenue, payments and expenses.</p></div>
  );
  const byCat = EXPENSE_CATEGORIES.map((c) => [c, (rows ?? []).filter((r) => r.category === c).reduce((s, r) => s + r.amount, 0)] as const).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
  const max = Math.max(1, ...byCat.map(([, v]) => v));
  const field = "h-9 w-full rounded-lg border border-[var(--os-control-border)] bg-[var(--os-control-bg)] px-2.5 text-[14px] text-[var(--os-text)]";

  return (
    <div>
      <PageHeader title="Expenses" subtitle="What the agency spent. Profit = revenue received − expenses." />
      <MoneySummary refreshKey={refresh} />
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
        <section className="overflow-hidden rounded-xl border border-[var(--os-border)] bg-[var(--os-surface)]">
          <div className="overflow-x-auto">
            <table className="w-full text-[13.5px]">
              <thead><tr className="border-b border-[var(--os-border)] bg-[var(--os-surface-2)] text-left text-[12px] text-[var(--os-text-muted)]"><th className="px-4 py-2.5 font-medium">Date</th><th className="px-4 py-2.5 font-medium">Category</th><th className="px-4 py-2.5 font-medium">Vendor</th><th className="px-4 py-2.5 font-medium">Paid by</th><th className="px-4 py-2.5 text-right font-medium">Amount</th><th className="px-2" /></tr></thead>
              <tbody>
                {rows === null ? <tr><td colSpan={6} className="px-4 py-6 text-[var(--os-text-faint)]">Loading…</td></tr> : rows.length === 0 ? <tr><td colSpan={6} className="px-4 py-7 text-center text-[var(--os-text-muted)]">No expenses in the last 12 months yet.</td></tr> : rows.map((x) => (
                  <tr key={x.id} className="border-b border-[var(--os-border)] last:border-0">
                    <td className="px-4 py-2.5 tabular-nums text-[var(--os-text-muted)]">{new Date(x.spentAt).toLocaleDateString("fr-FR")}</td>
                    <td className="px-4 py-2.5"><span className="rounded-full bg-[var(--os-hover)] px-2 py-0.5 text-[12px] text-[var(--os-text-muted)]">{EXPENSE_CATEGORY_LABELS[x.category]}</span></td>
                    <td className="px-4 py-2.5 text-[var(--os-text)]">{x.vendor || "—"}</td>
                    <td className="px-4 py-2.5 text-[var(--os-text-muted)]">{PAYMENT_METHOD_LABELS[x.method]}</td>
                    <td className="px-4 py-2.5 text-right font-semibold tabular-nums text-[var(--os-text)]">{mad(x.amount)}</td>
                    <td className="px-2"><button onClick={() => remove(x)} aria-label="Delete expense" className="rounded p-1 text-[var(--os-text-faint)] hover:text-[var(--os-danger-fg)]"><Trash2 className="h-3.5 w-3.5" /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <div className="flex flex-col gap-5">
          <form onSubmit={add} className="space-y-3 rounded-xl border border-[var(--os-border)] bg-[var(--os-surface)] p-4">
            <h2 className="text-[14px] font-semibold text-[var(--os-text)]">Add expense</h2>
            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1.5 text-[12.5px] font-medium text-[var(--os-text-muted)]">Date<input type="date" required className={field} value={form.spentAt} onChange={(e) => setForm({ ...form, spentAt: e.target.value })} /></label>
              <label className="flex flex-col gap-1.5 text-[12.5px] font-medium text-[var(--os-text-muted)]">Amount (MAD)<input required inputMode="decimal" className={field} value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} /></label>
              <label className="flex flex-col gap-1.5 text-[12.5px] font-medium text-[var(--os-text-muted)]">Category<select className={field} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{EXPENSE_CATEGORIES.map((c) => <option key={c} value={c}>{EXPENSE_CATEGORY_LABELS[c]}</option>)}</select></label>
              <label className="flex flex-col gap-1.5 text-[12.5px] font-medium text-[var(--os-text-muted)]">Paid by<select className={field} value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })}>{PAYMENT_METHODS.map((m) => <option key={m} value={m}>{PAYMENT_METHOD_LABELS[m]}</option>)}</select></label>
              <label className="col-span-2 flex flex-col gap-1.5 text-[12.5px] font-medium text-[var(--os-text-muted)]">Vendor<input className={field} value={form.vendor} onChange={(e) => setForm({ ...form, vendor: e.target.value })} placeholder="Who was paid" /></label>
            </div>
            {error && <p role="alert" className="text-[13px] text-[var(--os-danger-fg)]">{error}</p>}
            <button disabled={busy} className="flex h-9 items-center gap-1.5 rounded-[9px] bg-[#00AAFF] px-3.5 text-[13.5px] font-medium text-[#0a0a0a] disabled:opacity-60"><Plus className="h-4 w-4" /> Add expense</button>
          </form>
          {byCat.length > 0 && (
            <section className="rounded-xl border border-[var(--os-border)] bg-[var(--os-surface)] p-4">
              <h2 className="mb-3 text-[14px] font-semibold text-[var(--os-text)]">By category · 12 months</h2>
              <div className="space-y-2.5">{byCat.map(([c, v]) => (
                <div key={c} className="grid grid-cols-[110px_minmax(0,1fr)_100px] items-center gap-2.5 text-[13px]">
                  <span className="text-[var(--os-text-muted)]">{EXPENSE_CATEGORY_LABELS[c]}</span>
                  <span className="h-2 overflow-hidden rounded-full bg-[var(--os-hover)]"><span className="block h-full rounded-full bg-[var(--os-text)]" style={{ width: `${Math.round((100 * v) / max)}%` }} /></span>
                  <span className="text-right tabular-nums text-[var(--os-text)]">{mad(v)}</span>
                </div>
              ))}</div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

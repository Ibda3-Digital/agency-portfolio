"use client";

/**
 * V2 Today: six blocks of real, actionable information (archived contacts excluded) and four quick
 * actions. Money appears only for the owner and admins; the server leaves it out for everyone else.
 */
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { UserPlus, FileText, Wallet, CheckSquare, Check, ArrowRight, Loader2 } from "lucide-react";
import { useLang } from "@/components/admin/lang";
import type { TodayV2 } from "@/lib/dal/today-extras";
import { salesStageOf } from "@/lib/sales-stages";
import { cn } from "@/lib/utils";
import { WebsiteDiagnostics } from "@/components/admin/website-diagnostics";

type Data = Omit<TodayV2, never>;
const mad = (n: number) => `${new Intl.NumberFormat("fr-MA", { maximumFractionDigits: 0 }).format(n)} MAD`;

function Block({ title, count, href, children }: { title: string; count?: number | string; href?: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col rounded-xl border border-[var(--os-border)] bg-[var(--os-surface)]">
      <div className="flex items-center gap-2 px-4 pb-2 pt-3.5">
        <h2 className="text-[14px] font-semibold text-[var(--os-text)]">{title}</h2>
        {count !== undefined && <span className="text-[13px] tabular-nums text-[var(--os-text-muted)]">{count}</span>}
        {href && <Link href={href} aria-label={title} className="ml-auto text-[var(--os-text-faint)] hover:text-[var(--os-text)]"><ArrowRight className="h-4 w-4" /></Link>}
      </div>
      <div className="flex-1 px-2 pb-2">{children}</div>
    </section>
  );
}
function Row({ href, title, sub, late, right }: { href: string; title: string; sub?: string; late?: boolean; right?: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-[var(--os-hover)]">
      <Link href={href} className="min-w-0 flex-1">
        <div className="truncate text-[13.5px] font-medium text-[var(--os-text)]">{title}</div>
        {sub && <div className={cn("truncate text-[12px]", late ? "font-semibold text-[var(--os-danger-fg)]" : "text-[var(--os-text-muted)]")}>{sub}</div>}
      </Link>
      {right}
    </div>
  );
}

export default function TodayPage() {
  const { t, lang } = useLang();
  const router = useRouter();
  const [d, setD] = useState<Data | null>(null);
  const [done, setDone] = useState<Record<string, boolean>>({});
  const [error, setError] = useState(false);
  const load = useCallback(() => {
    fetch("/api/admin/today/v2")
      .then((r) => { if (r.status === 401) { router.push("/admin/login"); return null; } if (!r.ok) throw new Error(); return r.json(); })
      .then((x) => { if (x) setD(x); }).catch(() => setError(true));
  }, [router]);
  useEffect(() => { load(); }, [load]);

  const fmt = (iso: string | Date, time = false) => new Date(iso).toLocaleString(lang === "fr" ? "fr-FR" : "en-GB", time ? { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" } : { day: "numeric", month: "short" });
  const startOfToday = new Date(new Date().setHours(0, 0, 0, 0));
  const empty = <p className="px-2 py-3 text-[13px] text-[var(--os-text-faint)]">{t("t.nothing")}</p>;

  async function complete(id: string) {
    setDone((p) => ({ ...p, [id]: true }));
    const r = await fetch(`/api/admin/tasks/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: "DONE" }) }).catch(() => null);
    if (!r?.ok) setDone((p) => ({ ...p, [id]: false }));
  }

  const actions = [
    { href: "/admin/sales/contacts?new=1", label: t("s.addContact"), Icon: UserPlus },
    { href: "/admin/contracts?new=offer", label: t("t.createOffer"), Icon: FileText },
    ...(d?.money ? [{ href: "/admin/invoices", label: t("t.recordPayment"), Icon: Wallet }] : []),
    { href: "/admin/tasks?new=1", label: t("t.addTask"), Icon: CheckSquare },
  ];

  const dateLabel = new Date().toLocaleDateString(lang === "fr" ? "fr-FR" : "en-GB", { weekday: "long", day: "numeric", month: "long" });
  if (error) return <p role="alert" className="text-[13px] text-[var(--os-danger-fg)]">{t("c.error")}</p>;
  if (!d) return <div className="grid place-items-center py-20"><Loader2 className="h-5 w-5 animate-spin text-[var(--os-text-faint)]" /></div>;

  const tasks = d.tasks.filter((x) => !done[x.id]);
  const todoCount = tasks.length + d.replied.length + d.waitingDue.length + d.requests.length;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="mr-auto flex items-center gap-3 text-[13px] text-[var(--os-text-muted)]">
          <span className="capitalize">{dateLabel}</span>
          <Link href="/admin/command-center" className="flex items-center gap-1 text-xs text-[var(--os-text-soft)] hover:text-[var(--os-text)]">
            {lang === "fr" ? t("t.report") : "Business report"} <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
        {actions.map(({ href, label, Icon }) => (
          <Link key={href} href={href} className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--os-border-hover)] bg-[var(--os-surface)] px-3 text-[13px] font-medium text-[var(--os-text)] hover:bg-[var(--os-hover)]">
            <Icon className="h-4 w-4 text-[var(--os-accent-ink)]" /> {label}
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-2 overflow-hidden rounded-xl border border-[var(--os-border)] bg-[var(--os-surface)] sm:grid-cols-3 lg:grid-cols-6">
        {[
          [t("t.newLeads"), String(d.newCount), "/admin/sales"],
          [t("t.waiting"), String(d.waitingCount), "/admin/sales"],
          [t("t.offers"), String(d.offersTotal), "/admin/contracts"],
          ...(d.money ? [[t("t.received"), mad(d.money.received + d.money.legacyPaid), "/admin/invoices"]] : []),
          [t("t.todo"), String(todoCount), "#todo"],
          [t("t.meetings"), String(d.meetings.length), "/admin/meetings"],
        ].map(([label, value, href]) => (
          <Link key={label} href={href} className="border-b border-l border-[var(--os-border)] px-4 py-3 hover:bg-[var(--os-hover)] [&:nth-child(-n+0)]:border-l-0">
            <div className="text-[12px] text-[var(--os-text-muted)]">{label}</div>
            <div className="mt-0.5 text-[20px] font-semibold tabular-nums text-[var(--os-text)]">{value}</div>
          </Link>
        ))}
      </div>

      <WebsiteDiagnostics />

      <div className="grid gap-4 lg:grid-cols-3">
        <div id="todo" className="lg:col-span-2">
          <Block title={t("t.todo")} count={todoCount}>
            {todoCount === 0 ? empty : <>
              {tasks.map((x) => {
                const late = !!x.dueDate && new Date(x.dueDate) < startOfToday;
                return <Row key={x.id} href="/admin/tasks" title={x.title} sub={`${x.parentLabel ? `${x.parentLabel} · ` : ""}${x.dueDate ? fmt(x.dueDate) : ""}${late ? ` · ${t("s.overdue")}` : ""}`} late={late}
                  right={<button onClick={() => complete(x.id)} aria-label={`Done: ${x.title}`} className="grid h-7 w-7 place-items-center rounded-md border border-[var(--os-border-hover)] text-[var(--os-text-muted)] hover:text-[var(--os-text)]"><Check className="h-3.5 w-3.5" /></button>} />;
              })}
              {d.replied.map((c) => <Row key={`r-${c.id}`} href={`/admin/prospecting/${c.id}`} title={`${lang === "fr" ? "Répondre à" : "Reply to"} ${c.name}`} sub={c.nextStep || c.businessNeed || (lang === "fr" ? "Ils ont répondu" : "They replied")} />)}
              {d.waitingDue.map((c) => {
                const late = !!c.followUpDate && new Date(c.followUpDate) < startOfToday;
                return <Row key={c.id} href={`/admin/prospecting/${c.id}`} title={`${t("t.followUps")}: ${c.name}`} sub={`${c.nextStep || (lang === "fr" ? salesStageOf(c.status).fr : salesStageOf(c.status).en)}${c.followUpDate ? ` · ${fmt(c.followUpDate)}` : ""}${late ? ` · ${t("s.overdue")}` : ""}`} late={late} />;
              })}
              {d.requests.map((l) => <Row key={l.id} href={`/admin/leads/${l.id}`} title={`${lang === "fr" ? "Demande du site" : "Website request"}: ${l.fullName}`} sub={`${l.subject} · ${fmt(l.createdAt)}`} />)}
            </>}
          </Block>
        </div>
        <Block title={t("t.meetings")} count={d.meetings.length} href="/admin/meetings">
          {d.meetings.length ? d.meetings.map((m) => <Row key={m.id} href={m.client ? `/admin/clients/${m.client.id}` : m.prospect ? `/admin/prospecting/${m.prospect.id}` : "/admin/meetings"} title={m.title} sub={`${fmt(m.startAt, true)}${m.client ? ` · ${m.client.companyName}` : m.prospect ? ` · ${m.prospect.name}` : ""}`} />) : empty}
        </Block>
        <Block title={t("t.newLeads")} count={d.newCount} href="/admin/sales">
          {d.newLeads.length ? d.newLeads.map((c) => <Row key={c.id} href={`/admin/prospecting/${c.id}`} title={c.name} sub={c.businessNeed || `${lang === "fr" ? salesStageOf(c.status).fr : salesStageOf(c.status).en} · ${fmt(c.createdAt)}`} />) : empty}
        </Block>
        <Block title={t("t.offers")} count={d.offersTotal} href="/admin/contracts">
          {d.offers.length ? d.offers.map((o) => <Row key={o.id} href={`/admin/prospecting/${o.prospect.id}`} title={o.prospect.name} sub={`${mad(o.amount)}${o.sentAt ? ` · ${fmt(o.sentAt)}` : ""}`} />) : empty}
        </Block>
        {d.money && (
          <Block title={t("t.received")} href="/admin/invoices">
            <div className="px-2 py-2">
              <div className="text-[22px] font-semibold tabular-nums text-[var(--os-text)]">{mad(d.money.received + d.money.legacyPaid)}</div>
              <p className="mt-1 text-[12.5px] text-[var(--os-text-muted)]">
                {d.money.paymentsCount} {lang === "fr" ? "paiement(s) enregistré(s)" : `recorded payment${d.money.paymentsCount === 1 ? "" : "s"}`}
                {d.money.legacyPaid > 0 ? ` · ${mad(d.money.legacyPaid)} ${lang === "fr" ? "de factures marquées payées" : "from invoices marked paid"}` : ""}
              </p>
            </div>
          </Block>
        )}
      </div>
    </div>
  );
}

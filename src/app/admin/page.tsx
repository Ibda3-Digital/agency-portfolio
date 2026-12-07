"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Reply, CalendarClock, Inbox, Calendar, Send, ShieldCheck, ShieldAlert, FileQuestion, History, CheckSquare, Receipt, FileText, PenLine, Check } from "lucide-react";
import { PageHeader } from "@/components/admin/page-header";
import { TodaysLeads } from "@/components/admin/todays-leads";
import { GlassCard } from "@/components/admin/glass-card";
import { Badge } from "@/components/admin/badge";
import { cn } from "@/lib/utils";
import { STAGES, stageStatusParam, type StageKey } from "@/lib/prospect-stages";
import type { LeadQueue } from "@/lib/next-action";
import type { TodayExtras } from "@/lib/dal/today-extras";

// TODAY — the admin home. One question: what should I do right now?
// The previous all-metrics dashboard lives on, unchanged, at /admin/overview.

type ProspectRow = { id: string; name: string; sector: string; followUpDate: string | null; lastActionAt: string | null };

type Today = {
  enquiries: { new: number; latest: { id: string; fullName: string; subject: string; createdAt: string }[]; markedTest: number };
  replies: { count: number; list: ProspectRow[] };
  followUps: {
    dueToday: number; overdue: number; list: ProspectRow[];
    recorded: { dueToday: number; overdue: number };
    /** Not backed by a send since the July 2026 cleanup: old send records only, or none. */
    unbacked: { dueToday: number; overdue: number; legacy: number };
  };
  readyToContact: { verified: number; unverified: number };
  meetingsToday: { id: string; title: string; type: string; startAt: string; client: { companyName: string } | null; prospect: { id: string; name: string } | null }[];
  stages: Record<StageKey, number> & { other: number };
  outreach: { contacted: number; sendRecorded: number; legacySendOnly: number; noSendRecord: number; channelVerified: number };
};

function shortDate(iso: string | null): string {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("fr-FR", { day: "2-digit", month: "short" });
}

const mad = (n: number, cur = "MAD") => `${Math.round(n).toLocaleString("fr-FR")} ${cur}`;
const hhmm = (iso: string) => new Date(iso).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
const dayWord = (iso: string) => {
  const d = new Date(iso); const t = new Date(); t.setHours(0, 0, 0, 0);
  const n = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() - t.getTime()) / 86400000);
  return n === 0 ? "Today" : n === 1 ? "Tomorrow" : shortDate(iso);
};

type DoItem = { key: string; icon: React.ReactNode; title: string; sub: string; late?: boolean; href?: string; action?: string; onDone?: () => void };

function DoRow({ item }: { item: DoItem }) {
  return (
    <div className="flex items-center gap-3 border-t border-[var(--os-border)] px-4 py-[11px] hover:bg-[var(--os-surface-2)]">
      {item.onDone ? (
        <button onClick={item.onDone} aria-label={`Mark done: ${item.title}`} className="grid h-5 w-5 shrink-0 place-items-center rounded-md border-[1.5px] border-[var(--os-border-hover)] bg-[var(--os-surface)] hover:border-[var(--os-text)]">
          <Check className="h-3 w-3 opacity-0 hover:opacity-60" />
        </button>
      ) : <span className="w-5 shrink-0" />}
      <span className={cn("grid h-[30px] w-[30px] shrink-0 place-items-center rounded-lg", item.late ? "bg-[var(--os-danger-bg)] text-[var(--os-danger-fg)]" : "bg-[var(--os-hover)] text-[var(--os-text-muted)]")}>{item.icon}</span>
      <div className="min-w-0 flex-1">
        <div className="truncate text-[13.5px] font-medium text-[var(--os-text)]">{item.title}</div>
        <div className="truncate text-[12.5px] text-[var(--os-text-muted)]">{item.sub}{item.late && <span className="text-[var(--os-danger-fg)]"> · late</span>}</div>
      </div>
      {item.href && item.action && (
        <Link href={item.href} className={cn("shrink-0 rounded-lg border px-2.5 py-1.5 text-[12.5px] font-medium", item.late ? "border-[var(--os-text)] bg-[var(--os-text)] text-[var(--os-surface)]" : "border-[var(--os-border-hover)] text-[var(--os-text)] hover:border-[var(--os-text-faint)]")}>{item.action}</Link>
      )}
    </div>
  );
}

function Panel({ title, right, children }: { title: string; right?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-[var(--os-border)] bg-[var(--os-surface)]">
      <div className="flex items-center gap-2.5 px-4 pb-2.5 pt-3.5"><h2 className="text-[14px] font-semibold text-[var(--os-text)]">{title}</h2><div className="ml-auto">{right}</div></div>
      {children}
    </section>
  );
}

export default function TodayPage() {
  const router = useRouter();
  const [data, setData] = useState<Today | null>(null);
  const [error, setError] = useState(false);
  const [queue, setQueue] = useState<LeadQueue | null | undefined>(undefined);
  const [extras, setExtras] = useState<TodayExtras | null>(null);
  const [doneTasks, setDoneTasks] = useState<Record<string, boolean>>({});

  useEffect(() => {
    fetch("/api/admin/today")
      .then((r) => {
        if (r.status === 401) { router.push("/admin/login"); return null; }
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then((d) => { if (d) setData(d); })
      .catch(() => setError(true));
    // The Replies and Follow-ups cards use the queue's rules. If it fails they say so instead of showing old dates.
    fetch("/api/admin/lead-queue")
      .then((r) => (r.ok ? r.json() : null))
      .then(setQueue)
      .catch(() => setQueue(null));
    fetch("/api/admin/today/extras").then((r) => (r.ok ? r.json() : null)).then(setExtras).catch(() => setExtras(null));
  }, [router]);

  /** Real action: marks the task done through the existing tasks API. */
  async function completeTask(id: string) {
    setDoneTasks((d) => ({ ...d, [id]: true }));
    const r = await fetch(`/api/admin/tasks/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: "DONE" }) }).catch(() => null);
    if (!r || !r.ok) setDoneTasks((d) => ({ ...d, [id]: false }));
  }

  const dateLabel = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

  if (error) {
    return (
      <div>
        <PageHeader title="Today" subtitle={dateLabel} />
        <GlassCard padding="lg"><p className="text-sm text-[var(--os-text-soft)]">Could not load today&apos;s summary. Refresh to try again.</p></GlassCard>
      </div>
    );
  }

  if (!data) {
    return (
      <div>
        <PageHeader title="Today" subtitle={dateLabel} />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => <div key={i} className="os-skeleton h-40 rounded-xl" />)}
        </div>
      </div>
    );
  }

  // Recorded replies only. A possible old reply is a check for Leads, not someone waiting for an answer.
  const replyItems = queue?.items.filter((i) => i.kind === "reply") ?? [];
  const followUpItems = queue?.items.filter((i) => i.group === "followUps") ?? [];
  const fuUnbacked = data.followUps.unbacked;
  const unbackedTotal = fuUnbacked.dueToday + fuUnbacked.overdue;
  const unbackedNone = unbackedTotal - fuUnbacked.legacy;

  const money = extras?.money ?? null;
  const tasks = (extras?.tasks ?? []).filter((t) => !doneTasks[t.id]);
  const doItems: DoItem[] = [
    ...replyItems.slice(0, 4).map((i) => ({ key: `r-${i.key}`, icon: <Reply className="h-[15px] w-[15px]" />, title: `Answer ${i.name}`, sub: i.detail, href: "/admin/lead-queue?view=replies", action: "Answer" })),
    ...followUpItems.slice(0, 4).map((i) => ({ key: `f-${i.key}`, icon: <CalendarClock className="h-[15px] w-[15px]" />, title: `Follow up ${i.name}`, sub: i.detail, href: "/admin/lead-queue?view=followUps", action: "Follow up" })),
    ...data.enquiries.latest.slice(0, 3).map((l) => ({ key: `e-${l.id}`, icon: <Inbox className="h-[15px] w-[15px]" />, title: `Reply to ${l.fullName}`, sub: `Website enquiry · ${shortDate(l.createdAt)}`, href: `/admin/leads/${l.id}`, action: "Open" })),
    ...(money?.overdueList ?? []).map((v) => ({ key: `i-${v.id}`, icon: <Receipt className="h-[15px] w-[15px]" />, title: `Payment reminder · ${mad(v.total, v.currency)}`, sub: `${v.clientName} · ${v.invoiceNumber}${v.dueDate ? ` · due ${shortDate(v.dueDate as unknown as string)}` : ""}`, late: true, href: "/admin/invoices", action: "Open invoices" })),
    ...tasks.map((t) => ({ key: `t-${t.id}`, icon: <CheckSquare className="h-[15px] w-[15px]" />, title: t.title, sub: `Task${t.parentLabel ? ` · ${t.parentLabel}` : ""}${t.dueDate ? ` · due ${shortDate(t.dueDate as unknown as string)}` : ""}`, late: !!t.dueDate && new Date(t.dueDate) < new Date(new Date().setHours(0, 0, 0, 0)), onDone: () => completeTask(t.id) })),
  ];
  const inTalks = data.stages.IN_TALKS ?? 0;
  const figures: [string, string, string, string][] = [
    ["Due now", String(doItems.length), `${replyItems.length} repl${replyItems.length === 1 ? "y" : "ies"} · ${followUpItems.length} follow-up${followUpItems.length === 1 ? "" : "s"} · ${data.enquiries.new} enquir${data.enquiries.new === 1 ? "y" : "ies"}`, ""],
    ["In talks", String(inTalks), `${extras?.proposals.length ?? 0} proposal${extras?.proposals.length === 1 ? "" : "s"} out · ${extras?.contracts.length ?? 0} awaiting signature`, "var(--os-accent)"],
    ["Meetings", String(data.meetingsToday.length), "today", "var(--os-success-fg)"],
  ];
  if (money) {
    figures.push(["Received this month", mad(money.receivedThisMonth), `${money.receivedCount} paid invoice${money.receivedCount === 1 ? "" : "s"}`, "var(--os-success-fg)"]);
    figures.push(["Waiting to be paid", mad(money.owed), `${mad(money.overdue)} overdue`, "var(--os-warning-fg)"]);
  }

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-end gap-3">
        <div>
          <div className="text-[12.5px] text-[var(--os-text-muted)]">{dateLabel}</div>
          <h1 className="mt-0.5 text-[16px] font-semibold text-[var(--os-text)]">{doItems.length ? `${doItems.length} thing${doItems.length === 1 ? "" : "s"} need you today.` : "You are all caught up."}</h1>
        </div>
        <Link href="/admin/command-center" className="ml-auto flex items-center gap-1 text-xs text-[var(--os-text-soft)] hover:text-[var(--os-text)]">
          Business report <ArrowRight className="w-3 h-3" />
        </Link>
      </div>

      <div className="mb-5 grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] overflow-hidden rounded-xl border border-[var(--os-border)] bg-[var(--os-surface)]">
        {figures.map(([label, value, note, dot]) => (
          <div key={label} className="border-l border-[var(--os-border)] px-[18px] py-3.5 first:border-l-0 max-sm:border-l-0 max-sm:border-t max-sm:first:border-t-0">
            <div className="flex items-center gap-[7px] text-[12.5px] text-[var(--os-text-muted)]">{dot && <span className="h-[7px] w-[7px] rounded-full" style={{ background: dot }} />}{label}</div>
            <div className="mt-1 text-[26px] font-semibold tabular-nums tracking-[-0.02em] text-[var(--os-text)]">{value}</div>
            <div className="mt-0.5 text-[12px] text-[var(--os-text-faint)]">{note}</div>
          </div>
        ))}
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
        <Panel title="Do now" right={<Link href="/admin/prospecting" className="flex items-center gap-1 text-[12.5px] text-[var(--os-text-muted)] hover:text-[var(--os-text)]">Open pipeline <ArrowRight className="w-3 h-3" /></Link>}>
          {queue === null && <p className="border-t border-[var(--os-border)] px-4 py-3 text-[12.5px] text-[var(--os-text-muted)]">Couldn&apos;t load the queue. Open Leads to try again.</p>}
          {doItems.length ? doItems.map((i) => <DoRow key={i.key} item={i} />) : <p className="border-t border-[var(--os-border)] px-4 py-7 text-center text-[13px] text-[var(--os-text-muted)]">Nothing due. Enjoy the quiet.</p>}
          {/* Nothing guesses which enquiries are tests; only ones marked "Internal test" by hand are left out. */}
          <p className="border-t border-[var(--os-border)] px-4 py-2.5 text-[11.5px] text-[var(--os-text-faint)]">
            If one of these is an internal test, open it and set its status to &ldquo;Internal test&rdquo; to stop counting it.
            {data.enquiries.markedTest > 0 && <> {data.enquiries.markedTest} already marked as internal test{data.enquiries.markedTest === 1 ? "" : "s"} {data.enquiries.markedTest === 1 ? "is" : "are"} not counted.</>}
          </p>
        </Panel>
        <div className="flex flex-col gap-5">
          <Panel title="Agenda" right={<Link href="/admin/meetings" className="text-[12.5px] text-[var(--os-text-muted)] hover:text-[var(--os-text)]">All meetings</Link>}>
            {(extras?.meetings ?? data.meetingsToday).length === 0 && <p className="border-t border-[var(--os-border)] px-4 py-5 text-[13px] text-[var(--os-text-muted)]">No meetings today or tomorrow.</p>}
            {(extras?.meetings ?? data.meetingsToday).map((m) => (
              <Link key={m.id} href="/admin/meetings" className="flex items-center gap-3 border-t border-[var(--os-border)] px-4 py-[11px] hover:bg-[var(--os-surface-2)]">
                <div className="w-14 shrink-0"><div className="text-[15px] font-semibold tabular-nums text-[var(--os-text)]">{hhmm(m.startAt as unknown as string)}</div><div className="text-[12px] text-[var(--os-text-muted)]">{dayWord(m.startAt as unknown as string)}</div></div>
                <div className="min-w-0"><div className="truncate text-[13.5px] font-medium text-[var(--os-text)]">{m.title}</div><div className="truncate text-[12.5px] text-[var(--os-text-muted)]"><Calendar className="mr-1 inline h-3 w-3" />{m.client?.companyName ?? m.prospect?.name ?? m.type}</div></div>
              </Link>
            ))}
          </Panel>
          <Panel title="Waiting on clients">
            {extras && extras.proposals.length + extras.contracts.length === 0 && <p className="border-t border-[var(--os-border)] px-4 py-5 text-[13px] text-[var(--os-text-muted)]">No proposals or contracts waiting.</p>}
            {extras?.proposals.map((p) => (
              <Link key={p.id} href={p.prospect ? `/admin/prospecting/${p.prospect.id}` : "/admin/contracts"} className="flex items-center gap-3 border-t border-[var(--os-border)] px-4 py-[11px] hover:bg-[var(--os-surface-2)]">
                <span className="grid h-[30px] w-[30px] shrink-0 place-items-center rounded-lg bg-[var(--os-hover)] text-[var(--os-text-muted)]"><FileText className="h-[15px] w-[15px]" /></span>
                <div className="min-w-0 flex-1"><div className="truncate text-[13.5px] font-medium text-[var(--os-text)]">{p.prospect?.name ?? p.client?.companyName ?? "Proposal"}</div><div className="truncate text-[12.5px] text-[var(--os-text-muted)]">Proposal{p.packageName ? ` · ${p.packageName}` : ""}{p.sentAt ? ` · sent ${shortDate(p.sentAt as unknown as string)}` : ""}</div></div>
                <span className="shrink-0 text-[13px] font-medium tabular-nums text-[var(--os-text)]">{mad(p.amount, p.currency)}</span>
              </Link>
            ))}
            {extras?.contracts.map((c) => (
              <Link key={c.id} href="/admin/contracts" className="flex items-center gap-3 border-t border-[var(--os-border)] px-4 py-[11px] hover:bg-[var(--os-surface-2)]">
                <span className="grid h-[30px] w-[30px] shrink-0 place-items-center rounded-lg bg-[var(--os-hover)] text-[var(--os-text-muted)]"><PenLine className="h-[15px] w-[15px]" /></span>
                <div className="min-w-0 flex-1"><div className="truncate text-[13.5px] font-medium text-[var(--os-text)]">{c.client?.companyName ?? c.prospect?.name ?? c.title}</div><div className="truncate text-[12.5px] text-[var(--os-text-muted)]">Contract · awaiting signature</div></div>
                <span className="shrink-0 text-[13px] font-medium tabular-nums text-[var(--os-text)]">{mad(c.amount, c.currency)}</span>
              </Link>
            ))}
          </Panel>
        </div>
      </div>

      {/* Follow-up dates without current evidence — shown, never presented as confirmed work */}
      {unbackedTotal > 0 && (
        <Link href={fuUnbacked.overdue > 0 ? "/admin/prospecting?due=overdue&evidence=unbacked" : "/admin/prospecting?due=today&evidence=unbacked"}
          className="mt-4 flex items-start gap-3 rounded-2xl border border-dashed border-[var(--os-border)] bg-[var(--os-surface)]/40 px-5 py-4 hover:border-[#CBD5E1] os-dark:hover:border-[var(--os-border)] hover:bg-[var(--os-surface)] transition-colors">
          <History className="w-4 h-4 text-[var(--os-text-faint)] mt-0.5 shrink-0" />
          <div className="min-w-0">
            <div className="text-[13px] text-[var(--os-text-muted)]">
              <span className="font-semibold text-[var(--os-text)] tabular-nums">{unbackedTotal}</span> historical follow-up date{unbackedTotal === 1 ? "" : "s"}
              {fuUnbacked.overdue > 0 && <> ({fuUnbacked.overdue} past due)</>} — not enough evidence to act on as follow-ups
            </div>
            <p className="text-[12px] text-[var(--os-text-faint)] mt-0.5">
              {fuUnbacked.legacy > 0 && <>{fuUnbacked.legacy} only have send records from before the 7 July 2026 cleanup, when send buttons opened unconfirmed WhatsApp links. </>}
              {unbackedNone > 0 && <>{unbackedNone} have no send record at all. </>}
              The first message may never have arrived, so treat these as prospects to re-check, not overdue follow-ups.
            </p>
          </div>
          <ArrowRight className="w-3.5 h-3.5 text-[var(--os-text-faint)] ml-auto mt-1 shrink-0" />
        </Link>
      )}

      {/* Prepared by the Daily Lead Agent: review and import by hand */}
      <TodaysLeads />

      {/* 2. Ready to contact */}
      <h2 className="text-[11px] font-bold text-[var(--os-text-faint)] uppercase tracking-[0.14em] mt-8 mb-3">Ready to contact</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link href="/admin/prospecting?status=A_ENVOYER&channel=verified" className="group rounded-2xl border border-[var(--os-border)] bg-[var(--os-surface)] p-5 hover:border-emerald-200 os-dark:hover:border-emerald-500/30 transition-colors">
          <div className="flex items-center gap-2 text-emerald-700 os-dark:text-emerald-300 text-[13px] font-medium"><ShieldCheck className="w-4 h-4" /> Channel verified</div>
          <div className="text-2xl font-bold text-[var(--os-text)] mt-1 tabular-nums">{data.readyToContact.verified}</div>
          <p className="text-[12px] text-[var(--os-text-soft)] mt-1">Not contacted yet, with a confirmed WhatsApp or Instagram.</p>
        </Link>
        <Link href="/admin/prospecting?status=A_ENVOYER&channel=unverified" className="group rounded-2xl border border-[var(--os-border)] bg-[var(--os-surface)] p-5 hover:border-amber-200 os-dark:hover:border-amber-500/30 transition-colors">
          <div className="flex items-center gap-2 text-amber-700 os-dark:text-amber-300 text-[13px] font-medium"><ShieldAlert className="w-4 h-4" /> Channel unverified</div>
          <div className="text-2xl font-bold text-[var(--os-text)] mt-1 tabular-nums">{data.readyToContact.unverified}</div>
          <p className="text-[12px] text-[var(--os-text-soft)] mt-1">Not contacted yet, and no channel confirmed. Confirm WhatsApp or Instagram before sending.</p>
        </Link>
      </div>

      {/* 3. Where prospects are */}
      <h2 className="text-[11px] font-bold text-[var(--os-text-faint)] uppercase tracking-[0.14em] mt-8 mb-3">Where your prospects are</h2>
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
        {STAGES.map((s) => (
          <Link key={s.key} href={`/admin/prospecting?status=${stageStatusParam(s)}`} title={s.hint}
            className="rounded-xl border border-[var(--os-border)] bg-[var(--os-surface)]/60 px-3 py-2.5 hover:border-[#CBD5E1] os-dark:hover:border-[var(--os-border)] hover:bg-[var(--os-surface)] transition-all">
            <Badge variant={s.badge} size="sm" dot>{s.label}</Badge>
            <div className="text-[18px] font-semibold text-[var(--os-text)] tabular-nums mt-1.5">{data.stages[s.key]}</div>
          </Link>
        ))}
      </div>
      {data.stages.other > 0 && (
        <p className="text-[11px] text-[var(--os-text-faint)] mt-2">{data.stages.other} prospect(s) have a status outside these stages and are not counted above.</p>
      )}

      {/* 4. Outreach evidence — two separate facts, never combined */}
      <h2 className="text-[11px] font-bold text-[var(--os-text-faint)] uppercase tracking-[0.14em] mt-8 mb-3">Outreach so far</h2>
      <GlassCard padding="lg">
        <p className="text-[13px] text-[var(--os-text-muted)]">
          <span className="font-semibold text-[var(--os-text)] tabular-nums">{data.outreach.contacted}</span> prospects are marked as contacted.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
          <div>
            <div className="text-[10px] font-bold text-[var(--os-text-faint)] uppercase tracking-[0.14em] mb-2">Outreach recorded</div>
            <Link href="/admin/prospecting?evidence=recorded" className="flex items-center gap-2 py-1 group">
              <Send className="w-4 h-4 text-blue-600 os-dark:text-blue-400" />
              <span className="text-[13px] text-[var(--os-text-muted)] group-hover:text-[var(--os-text)]">Send recorded</span>
              <span className="text-[15px] font-semibold text-[var(--os-text)] tabular-nums ml-auto">{data.outreach.sendRecorded}</span>
            </Link>
            <Link href="/admin/prospecting?evidence=legacy" className="flex items-center gap-2 py-1 group">
              <History className="w-4 h-4 text-[var(--os-text-faint)]" />
              <span className="text-[13px] text-[var(--os-text-muted)] group-hover:text-[var(--os-text)]">Old send, unconfirmed</span>
              <span className="text-[15px] font-semibold text-[var(--os-text)] tabular-nums ml-auto">{data.outreach.legacySendOnly}</span>
            </Link>
            <Link href="/admin/prospecting?evidence=none" className="flex items-center gap-2 py-1 group">
              <FileQuestion className="w-4 h-4 text-amber-600 os-dark:text-amber-400" />
              <span className="text-[13px] text-[var(--os-text-muted)] group-hover:text-[var(--os-text)]">No send record</span>
              <span className="text-[15px] font-semibold text-[var(--os-text)] tabular-nums ml-auto">{data.outreach.noSendRecord}</span>
            </Link>
            <p className="text-[11px] text-[var(--os-text-faint)] mt-2">
              &ldquo;Send recorded&rdquo; means the app logged a send button or saved message since the 7 July 2026 cleanup. It does not confirm delivery.
              &ldquo;Old send&rdquo; records predate the cleanup and are not treated as evidence.
            </p>
          </div>
          <div>
            <div className="text-[10px] font-bold text-[var(--os-text-faint)] uppercase tracking-[0.14em] mb-2">Contact channel</div>
            <div className="flex items-center gap-2 py-1">
              <ShieldCheck className="w-4 h-4 text-emerald-600 os-dark:text-emerald-400" />
              <span className="text-[13px] text-[var(--os-text-muted)]">Channel verified</span>
              <span className="text-[15px] font-semibold text-[var(--os-text)] tabular-nums ml-auto">{data.outreach.channelVerified}</span>
            </div>
            <div className="flex items-center gap-2 py-1">
              <ShieldAlert className="w-4 h-4 text-[var(--os-text-faint)]" />
              <span className="text-[13px] text-[var(--os-text-muted)]">Channel unverified</span>
              <span className="text-[15px] font-semibold text-[var(--os-text)] tabular-nums ml-auto">{data.outreach.contacted - data.outreach.channelVerified}</span>
            </div>
            <p className="text-[11px] text-[var(--os-text-faint)] mt-2">
              A verified channel means a WhatsApp or Instagram was confirmed by hand. It does not show that a message was sent.
            </p>
          </div>
        </div>
      </GlassCard>
    </div>
  );
}

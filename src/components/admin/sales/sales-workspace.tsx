"use client";

/**
 * V2 Sales: the board (seven stages), the Contacts list and the Archive, over one API.
 * Moving a card to Contacted asks for confirmation first: a contact is only marked contacted once a
 * message really went out. Quick-contact links open WhatsApp, Instagram, the phone or email; nothing is
 * sent automatically. Archived contacts are only shown in the Archive.
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Plus, MessageCircle, AtSign, Phone, Mail, Loader2, RotateCcw, Archive } from "lucide-react";
import { useLang } from "@/components/admin/lang";
import { ContactDialog } from "@/components/admin/sales/contact-dialog";
import { SALES_STAGES, salesStageOf, stageNeedsSendConfirmation, sourceLabel, type SalesStageKey } from "@/lib/sales-stages";
import { cn } from "@/lib/utils";

export type SalesContact = {
  id: string; name: string; phone: string; whatsappLink: string; instagram: string; email: string; website: string; sector: string;
  source: string | null; status: string; businessNeed: string; nextStep: string; proposalAmount: number | null; followUpDate: string | null;
  createdAt: string; updatedAt: string; archivedAt: string | null; archivedReason: string | null; archivedByName: string | null;
  owner: { id: string; fullName: string; avatarInitials: string } | null; adCampaign: { id: string; name: string } | null;
  spawnedClients: { id: string }[];
};

const mad = (n: number) => `${new Intl.NumberFormat("fr-MA", { maximumFractionDigits: 0 }).format(n)} MAD`;
const day = (iso: string, lang: string) => new Date(iso).toLocaleDateString(lang === "fr" ? "fr-FR" : "en-GB", { day: "numeric", month: "short" });
const overdue = (iso: string | null) => !!iso && new Date(iso) < new Date(new Date().toDateString());

function Quick({ c }: { c: SalesContact }) {
  // Only a confirmed WhatsApp link is used: a phone number is not assumed to be on WhatsApp.
  const wa = c.whatsappLink;
  const items = [
    wa && { href: wa, Icon: MessageCircle, label: "WhatsApp", ext: true },
    c.instagram && { href: `https://instagram.com/${c.instagram.replace(/^@/, "")}`, Icon: AtSign, label: "Instagram", ext: true },
    c.phone && { href: `tel:${c.phone.replace(/\s/g, "")}`, Icon: Phone, label: "Call", ext: false },
    c.email && { href: `mailto:${c.email}`, Icon: Mail, label: "Email", ext: false },
  ].filter(Boolean) as { href: string; Icon: typeof Phone; label: string; ext: boolean }[];
  return (
    <div className="flex gap-1">
      {items.map(({ href, Icon, label, ext }) => (
        <a key={label} href={href} title={label} aria-label={`${label} ${c.name}`} onClick={(e) => e.stopPropagation()} {...(ext ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          className="grid h-7 w-7 place-items-center rounded-md border border-[var(--os-border)] text-[var(--os-text-muted)] hover:text-[var(--os-text)]"><Icon className="h-3.5 w-3.5" /></a>
      ))}
    </div>
  );
}

export function SalesWorkspace({ mode }: { mode: "board" | "contacts" | "archive" }) {
  const { t, lang } = useLang();
  const router = useRouter();
  const params = useSearchParams();
  const [rows, setRows] = useState<SalesContact[] | null>(null);
  const [total, setTotal] = useState(0);
  const [q, setQ] = useState("");
  const [stage, setStage] = useState<SalesStageKey | "ALL">("ALL");
  const [page, setPage] = useState(1);
  const [adding, setAdding] = useState(params.get("new") === "1");
  const [msg, setMsg] = useState("");
  const archive = mode === "archive";

  const load = useCallback(() => {
    const qs = new URLSearchParams();
    if (archive) { qs.set("archive", "1"); qs.set("page", String(page)); }
    if (archive && q.trim()) qs.set("q", q.trim());
    fetch(`/api/admin/sales/contacts?${qs}`)
      .then((r) => { if (r.status === 401) { router.push("/admin/login"); return null; } return r.ok ? r.json() : { contacts: [], total: 0 }; })
      .then((d) => { if (d) { setRows(d.contacts); setTotal(d.total); } })
      .catch(() => setRows([]));
  }, [archive, page, q, router]);
  useEffect(() => { const id = setTimeout(load, archive ? 250 : 0); return () => clearTimeout(id); }, [load, archive]);

  const shown = useMemo(() => {
    if (!rows) return [];
    if (archive) return rows;
    const s = q.trim().toLowerCase().replace(/^@/, "");
    return rows.filter((c) => (stage === "ALL" || salesStageOf(c.status).key === stage) &&
      (!s || [c.name, c.phone, c.instagram, c.email, c.businessNeed, c.sector].some((v) => v?.toLowerCase().includes(s))));
  }, [rows, q, stage, archive]);

  async function move(c: SalesContact, to: SalesStageKey) {
    const target = SALES_STAGES.find((s) => s.key === to)!;
    if (salesStageOf(c.status).key === to) return;
    if (stageNeedsSendConfirmation(to) && !window.confirm(t("s.confirmSent"))) return;
    const body: Record<string, unknown> = { status: target.writeStatus };
    if (to === "CONTACTED") body.actionType = "STATUS_ENVOYE";
    const r = await fetch(`/api/admin/prospecting/${c.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (!r.ok) { setMsg(t("c.error")); return; }
    load();
  }

  async function setArchived(c: SalesContact, archived: boolean) {
    const r = await fetch(`/api/admin/prospecting/${c.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ archived }) });
    if (!r.ok) { setMsg(t("c.error")); return; }
    setMsg(archived ? `${c.name}: ${t("s.archived")}` : `${c.name}: ${t("s.restoreDone")}`);
    load();
  }

  const stageSelect = (c: SalesContact) => (
    <select aria-label={`${t("s.moveTo")} — ${c.name}`} value={salesStageOf(c.status).key} onClick={(e) => e.stopPropagation()}
      onChange={(e) => move(c, e.target.value as SalesStageKey)}
      className="h-7 max-w-[140px] rounded-md border border-[var(--os-control-border)] bg-[var(--os-control-bg)] px-1.5 text-[12px] text-[var(--os-text)]">
      {SALES_STAGES.map((s) => <option key={s.key} value={s.key}>{lang === "fr" ? s.fr : s.en}</option>)}
    </select>
  );

  const followUp = (c: SalesContact) => c.followUpDate
    ? <span className={cn("tabular-nums", overdue(c.followUpDate) ? "font-semibold text-[var(--os-danger-fg)]" : "text-[var(--os-text-muted)]")}>{day(c.followUpDate, lang)}{overdue(c.followUpDate) ? ` · ${t("s.overdue")}` : ""}</span>
    : null;

  const toolbar = (
    <div className="flex flex-wrap items-center gap-2.5">
      <div className="flex-[0_1_320px]">
        <label htmlFor="sales-q" className="sr-only">{t("c.search")}</label>
        <input id="sales-q" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder={archive ? t("s.searchArchive") : t("s.searchContacts")}
          className="h-9 w-full rounded-lg border border-[var(--os-control-border)] bg-[var(--os-control-bg)] px-3 text-[14px] text-[var(--os-text)]" />
      </div>
      {mode === "contacts" && (
        <select aria-label={t("s.stage")} value={stage} onChange={(e) => setStage(e.target.value as SalesStageKey | "ALL")}
          className="h-9 rounded-lg border border-[var(--os-control-border)] bg-[var(--os-control-bg)] px-2 text-[13.5px] text-[var(--os-text)]">
          <option value="ALL">{t("c.all")}</option>
          {SALES_STAGES.map((s) => <option key={s.key} value={s.key}>{lang === "fr" ? s.fr : s.en}</option>)}
        </select>
      )}
      <span className="text-[13px] tabular-nums text-[var(--os-text-muted)]">{archive ? total : shown.length}</span>
      {!archive && (
        <button onClick={() => setAdding(true)} className="ml-auto flex h-9 items-center gap-1.5 rounded-lg bg-[var(--os-accent)] px-3 text-[13px] font-semibold text-white">
          <Plus className="h-4 w-4" /> {t("s.addContact")}
        </button>
      )}
    </div>
  );

  let body: React.ReactNode;
  if (rows === null) body = <div className="grid place-items-center py-16"><Loader2 className="h-5 w-5 animate-spin text-[var(--os-text-faint)]" /></div>;
  else if (mode === "board") {
    body = (
      <div className="flex gap-3 overflow-x-auto pb-2">
        {SALES_STAGES.map((s) => {
          const list = shown.filter((c) => salesStageOf(c.status).key === s.key);
          return (
            <section key={s.key} aria-label={lang === "fr" ? s.fr : s.en} className="flex w-[260px] shrink-0 flex-col gap-2 rounded-xl bg-[var(--os-surface-2)] p-2">
              <div className="flex items-center justify-between px-1.5 pt-1 text-[12.5px] font-semibold text-[var(--os-text-muted)]">
                <span>{lang === "fr" ? s.fr : s.en}</span><span className="tabular-nums">{list.length}</span>
              </div>
              {list.map((c) => (
                <article key={c.id} onClick={() => router.push(`/admin/prospecting/${c.id}`)} className="cursor-pointer rounded-lg border border-[var(--os-border)] bg-[var(--os-surface)] p-2.5 hover:border-[var(--os-border-hover)]">
                  <div className="flex items-start gap-2">
                    <Link href={`/admin/prospecting/${c.id}`} onClick={(e) => e.stopPropagation()} className="min-w-0 flex-1 truncate text-[13.5px] font-semibold text-[var(--os-text)]">{c.name}</Link>
                    {c.proposalAmount ? <span className="text-[12px] tabular-nums text-[var(--os-text)]">{mad(c.proposalAmount)}</span> : null}
                  </div>
                  {c.businessNeed && <p className="mt-0.5 line-clamp-2 text-[12.5px] text-[var(--os-text-muted)]">{c.businessNeed}</p>}
                  {(c.nextStep || c.followUpDate) && <p className="mt-1 text-[12px] text-[var(--os-text)]">{c.nextStep}{c.nextStep && c.followUpDate ? " · " : ""}{followUp(c)}</p>}
                  <div className="mt-2 flex items-center gap-1.5">
                    <Quick c={c} />
                    <span className="ml-auto">{stageSelect(c)}</span>
                  </div>
                  {c.source === "INSTAGRAM_ADS" && <p className="mt-1.5 text-[11.5px] text-[var(--os-accent-ink)]">{sourceLabel(c.source, lang)}{c.adCampaign ? ` · ${c.adCampaign.name}` : ""}</p>}
                </article>
              ))}
            </section>
          );
        })}
      </div>
    );
  } else if (shown.length === 0) {
    body = <div className="rounded-xl border border-[var(--os-border)] bg-[var(--os-surface)] px-4 py-14 text-center text-[13.5px] text-[var(--os-text-muted)]">{t("s.noContacts")}</div>;
  } else {
    body = (
      <div className="overflow-x-auto rounded-xl border border-[var(--os-border)] bg-[var(--os-surface)]">
        <table className="w-full min-w-[820px] text-left text-[13.5px]">
          <thead><tr className="border-b border-[var(--os-border)] text-[12px] font-semibold text-[var(--os-text-muted)]">
            <th className="px-3 py-2.5">{t("s.businessName")}</th>
            {archive ? <><th className="px-3 py-2.5">{t("s.phone")}</th><th className="px-3 py-2.5">{t("s.source")}</th><th className="px-3 py-2.5">{t("s.archivedOn")}</th><th className="px-3 py-2.5" /></>
              : <><th className="px-3 py-2.5">{t("s.stage")}</th><th className="px-3 py-2.5">{t("s.need")}</th><th className="px-3 py-2.5 text-right">{t("s.price")}</th><th className="px-3 py-2.5">{t("s.nextStep")}</th><th className="px-3 py-2.5">{t("s.source")}</th><th className="px-3 py-2.5" /></>}
          </tr></thead>
          <tbody>
            {shown.map((c) => (
              <tr key={c.id} className="border-b border-[var(--os-border)] align-top last:border-0">
                <td className="px-3 py-2.5">
                  <Link href={`/admin/prospecting/${c.id}`} className="font-semibold text-[var(--os-text)]">{c.name}</Link>
                  <div className="text-[12px] text-[var(--os-text-muted)]">{[c.instagram && `@${c.instagram.replace(/^@/, "")}`, c.sector].filter(Boolean).join(" · ")}</div>
                  {!archive && <div className="mt-1"><Quick c={c} /></div>}
                </td>
                {archive ? (
                  <>
                    <td className="px-3 py-2.5 text-[var(--os-text)]">{c.phone || "—"}</td>
                    <td className="px-3 py-2.5 text-[var(--os-text-muted)]">{sourceLabel(c.source, lang)}</td>
                    <td className="px-3 py-2.5 text-[var(--os-text-muted)]">{c.archivedAt ? day(c.archivedAt, lang) : "—"}</td>
                    <td className="px-3 py-2.5 text-right"><button onClick={() => setArchived(c, false)} className="inline-flex h-8 items-center gap-1 rounded-lg border border-[var(--os-border-hover)] px-2.5 text-[12.5px] font-medium text-[var(--os-text)]"><RotateCcw className="h-3.5 w-3.5" /> {t("c.restore")}</button></td>
                  </>
                ) : (
                  <>
                    <td className="px-3 py-2.5">{stageSelect(c)}</td>
                    <td className="max-w-[240px] px-3 py-2.5 text-[var(--os-text-muted)]"><span className="line-clamp-2">{c.businessNeed || "—"}</span></td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-[var(--os-text)]">{c.proposalAmount ? mad(c.proposalAmount) : "—"}</td>
                    <td className="px-3 py-2.5 text-[var(--os-text)]">{c.nextStep || (c.followUpDate ? "" : "—")}{c.nextStep && c.followUpDate ? <br /> : null}{followUp(c)}</td>
                    <td className="px-3 py-2.5 text-[var(--os-text-muted)]">{sourceLabel(c.source, lang)}{c.adCampaign ? ` · ${c.adCampaign.name}` : ""}</td>
                    <td className="px-3 py-2.5 text-right">
                      {c.spawnedClients.length ? <Link href={`/admin/clients/${c.spawnedClients[0].id}`} className="text-[12.5px] font-medium text-[var(--os-accent-ink)]">{t("s.client")} →</Link>
                        : <button onClick={() => setArchived(c, true)} aria-label={`${t("c.archive")} ${c.name}`} title={t("c.archive")} className="rounded-md p-1.5 text-[var(--os-text-faint)] hover:bg-[var(--os-hover)] hover:text-[var(--os-text)]"><Archive className="h-4 w-4" /></button>}
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3.5">
      {archive && <p className="text-[13px] text-[var(--os-text-muted)]">{t("s.archiveIntro")}</p>}
      {toolbar}
      {msg && <p role="status" className="text-[13px] text-[var(--os-text)]">{msg}</p>}
      {body}
      {archive && total > 50 && (
        <div className="flex items-center justify-end gap-2 text-[13px]">
          <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="h-8 rounded-lg border border-[var(--os-border-hover)] px-3 disabled:opacity-40">{t("c.previous")}</button>
          <span className="tabular-nums text-[var(--os-text-muted)]">{page} / {Math.ceil(total / 50)}</span>
          <button disabled={page * 50 >= total} onClick={() => setPage((p) => p + 1)} className="h-8 rounded-lg border border-[var(--os-border-hover)] px-3 disabled:opacity-40">{t("c.next")}</button>
        </div>
      )}
      {adding && <ContactDialog onClose={() => setAdding(false)} onSaved={(id) => { setAdding(false); router.push(`/admin/prospecting/${id}`); }} />}
    </div>
  );
}

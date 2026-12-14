"use client";

/**
 * V2 Clients directory (approved prototype): one searchable table with contact shortcuts, status,
 * open projects and account manager. Contract value appears only for roles with finance access
 * (the API returns it as null otherwise). Contact shortcuts only open WhatsApp, the phone or email:
 * nothing is sent automatically.
 */
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Plus, Phone, Mail, MessageCircle, AtSign, Globe, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type Client = {
  id: string; companyName: string; contactPerson: string; phone: string; whatsapp: string; email: string;
  website: string; industry: string; contractValue: number | null; status: string; createdAt: string;
  accountManager: { id: string; fullName: string; avatarInitials: string } | null;
  projects?: { id: string; name: string }[];
  prospect?: { instagram: string } | null;
};

const STATUS: Record<string, { label: string; cls: string }> = {
  ACTIVE: { label: "Active", cls: "bg-[var(--os-success-bg)] text-[var(--os-success-fg)]" },
  PAUSED: { label: "Paused", cls: "bg-[var(--os-hover)] text-[var(--os-text-muted)]" },
  ARCHIVED: { label: "Archived", cls: "bg-[var(--os-hover)] text-[var(--os-text-faint)]" },
};
const FILTERS = [["ACTIVE", "Active"], ["PAUSED", "Paused"], ["ARCHIVED", "Archived"], ["ALL", "All"]] as const;

const initials = (n: string) => n.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("") || "?";
const digits = (s: string) => s.replace(/[^\d+]/g, "").replace(/^\+/, "");
const since = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { month: "short", year: "numeric" });
const mad = (n: number) => `${new Intl.NumberFormat("fr-MA", { maximumFractionDigits: 0 }).format(n)} MAD`;

function QuickContact({ c }: { c: Client }) {
  const ig = c.prospect?.instagram?.replace(/^@/, "");
  const wa = digits(c.whatsapp || c.phone);
  const site = c.website ? (c.website.startsWith("http") ? c.website : `https://${c.website}`) : "";
  const items = [
    wa && { href: `https://wa.me/${wa}`, label: "WhatsApp", Icon: MessageCircle, ext: true },
    ig && { href: `https://instagram.com/${ig}`, label: "Instagram", Icon: AtSign, ext: true },
    c.phone && { href: `tel:${c.phone.replace(/\s/g, "")}`, label: "Call", Icon: Phone, ext: false },
    c.email && { href: `mailto:${c.email}`, label: "Email", Icon: Mail, ext: false },
    site && { href: site, label: "Website", Icon: Globe, ext: true },
  ].filter(Boolean) as { href: string; label: string; Icon: typeof Phone; ext: boolean }[];
  if (!items.length) return null;
  return (
    <div className="mt-1 flex gap-1">
      {items.map(({ href, label, Icon, ext }) => (
        <a key={label} href={href} onClick={(e) => e.stopPropagation()} aria-label={`${label} ${c.companyName}`} title={label}
          {...(ext ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          className="grid h-7 w-7 place-items-center rounded-md border border-[var(--os-border)] text-[var(--os-text-muted)] hover:border-[var(--os-border-hover)] hover:text-[var(--os-text)]">
          <Icon className="h-3.5 w-3.5" />
        </a>
      ))}
    </div>
  );
}

export default function ClientsPage() {
  const router = useRouter();
  const [clients, setClients] = useState<Client[] | null>(null);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number][0]>("ACTIVE");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/admin/clients")
      .then((r) => { if (r.status === 401) { router.push("/admin/login"); return null; } if (!r.ok) throw new Error(); return r.json(); })
      .then((d) => { if (d) setClients(d); })
      .catch(() => { setError("Clients could not be loaded. Reload to try again."); setClients([]); });
  }, [router]);

  const finance = useMemo(() => (clients ?? []).some((c) => c.contractValue !== null && c.contractValue !== undefined), [clients]);
  const counts = useMemo(() => {
    const m: Record<string, number> = { ALL: clients?.length ?? 0 };
    for (const c of clients ?? []) m[c.status] = (m[c.status] ?? 0) + 1;
    return m;
  }, [clients]);
  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return (clients ?? []).filter((c) => (filter === "ALL" || c.status === filter) && (!t ||
      [c.companyName, c.contactPerson, c.email, c.phone, c.industry, c.prospect?.instagram ?? ""].some((v) => v?.toLowerCase().includes(t))));
  }, [clients, q, filter]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex-[0_1_300px]">
          <label htmlFor="cq" className="sr-only">Search clients</label>
          <input id="cq" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search clients…"
            className="h-9 w-full rounded-lg border border-[var(--os-control-border)] bg-[var(--os-control-bg)] px-3 text-[14px] text-[var(--os-text)]" />
        </div>
        <div role="tablist" aria-label="Client status" className="flex gap-1">
          {FILTERS.map(([k, l]) => (
            <button key={k} role="tab" aria-selected={filter === k} onClick={() => setFilter(k)}
              className={cn("h-8 rounded-md px-2.5 text-[13px]", filter === k ? "bg-[var(--os-hover)] font-semibold text-[var(--os-text)]" : "text-[var(--os-text-muted)] hover:text-[var(--os-text)]")}>
              {l} <span className="tabular-nums text-[var(--os-text-faint)]">{counts[k] ?? 0}</span>
            </button>
          ))}
        </div>
        <Link href="/admin/clients/new" className="ml-auto flex h-9 items-center gap-1.5 rounded-lg bg-[var(--os-accent)] px-3 text-[13px] font-semibold text-white">
          <Plus className="h-4 w-4" /> New client
        </Link>
      </div>

      {error && <p role="alert" className="text-[13px] text-[var(--os-danger-fg)]">{error}</p>}

      <div className="overflow-x-auto rounded-xl border border-[var(--os-border)] bg-[var(--os-surface)]">
        {clients === null ? (
          <div className="grid place-items-center py-16"><Loader2 className="h-5 w-5 animate-spin text-[var(--os-text-faint)]" /></div>
        ) : list.length === 0 ? (
          <div className="px-4 py-14 text-center text-[13.5px] text-[var(--os-text-muted)]">
            {clients.length === 0 ? <>No clients yet. Convert a won lead from Sales, or <Link href="/admin/clients/new" className="font-medium text-[var(--os-accent-ink)] underline">add one</Link>.</> : "No client matches."}
          </div>
        ) : (
          <table className="w-full min-w-[760px] text-left text-[13.5px]">
            <thead>
              <tr className="border-b border-[var(--os-border)] text-[12px] font-semibold text-[var(--os-text-muted)]">
                <th className="px-4 py-2.5">Client</th><th className="px-4 py-2.5">Contact</th><th className="px-4 py-2.5">Status</th>
                <th className="px-4 py-2.5">Open projects</th>
                {finance && <th className="px-4 py-2.5 text-right">Contract value</th>}
                <th className="px-4 py-2.5">Manager</th>
              </tr>
            </thead>
            <tbody>
              {list.map((c) => {
                const st = STATUS[c.status] ?? STATUS.ARCHIVED;
                return (
                  <tr key={c.id} onClick={() => router.push(`/admin/clients/${c.id}`)} className="cursor-pointer border-b border-[var(--os-border)] last:border-0 hover:bg-[var(--os-hover)]">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[var(--os-hover)] text-[12px] font-semibold text-[var(--os-text)]">{initials(c.companyName)}</span>
                        <div className="min-w-0">
                          <Link href={`/admin/clients/${c.id}`} onClick={(e) => e.stopPropagation()} className="font-semibold text-[var(--os-text)]">{c.companyName}</Link>
                          <div className="text-[12.5px] text-[var(--os-text-muted)]">{c.industry ? `${c.industry} · ` : ""}client since {since(c.createdAt)}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[var(--os-text)]">{c.contactPerson || <span className="text-[var(--os-text-faint)]">—</span>}<QuickContact c={c} /></td>
                    <td className="px-4 py-3"><span className={cn("rounded-full px-2 py-0.5 text-[12px] font-medium", st.cls)}>{st.label}</span></td>
                    <td className="px-4 py-3 text-[var(--os-text)]">{c.projects?.length ? c.projects.map((p) => p.name).join(", ") : <span className="text-[var(--os-text-faint)]">—</span>}</td>
                    {finance && <td className="px-4 py-3 text-right tabular-nums text-[var(--os-text)]">{c.contractValue ? mad(c.contractValue) : "—"}</td>}
                    <td className="px-4 py-3">{c.accountManager ? <span title={c.accountManager.fullName} className="grid h-6 w-6 place-items-center rounded-full bg-[var(--os-accent-soft)] text-[10.5px] font-semibold text-[var(--os-accent-ink)]">{c.accountManager.avatarInitials}</span> : <span className="text-[var(--os-text-faint)]">—</span>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

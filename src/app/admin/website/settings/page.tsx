"use client";

/** Website › Settings: the public details the site and documents use, from Settings › Agency. */
import { useEffect, useState } from "react";
import Link from "next/link";
import type { Settings } from "@/lib/app-settings";

export default function WebsiteSettingsPage() {
  const [s, setS] = useState<Settings | null>(null);
  useEffect(() => { fetch("/api/admin/app-settings").then((r) => (r.ok ? r.json() : null)).then((d) => setS(d?.settings ?? null)).catch(() => {}); }, []);
  const a = s?.agency;
  return (
    <div className="flex max-w-3xl flex-col gap-4">
      <dl className="grid grid-cols-1 gap-x-6 gap-y-3 rounded-xl border border-[var(--os-border)] bg-[var(--os-surface)] p-5 text-[13.5px] sm:grid-cols-[200px_1fr]">
        {([["Agency name", a?.name], ["Address", a?.address], ["Phone", a?.phone], ["Email", a?.email], ["Tax ID (ICE)", a?.taxId], ["Public languages", "Français, English, العربية"]] as const).map(([k, v]) => (
          <div key={k} className="contents"><dt className="text-[var(--os-text-muted)]">{k}</dt><dd className="text-[var(--os-text)]">{v || "—"}</dd></div>
        ))}
      </dl>
      <p className="text-[13px] text-[var(--os-text-muted)]">Change these in <Link href="/admin/settings" className="font-medium text-[var(--os-accent-ink)] underline">Settings › Agency</Link>. Public pages, translations and web addresses are not changed from here.</p>
    </div>
  );
}

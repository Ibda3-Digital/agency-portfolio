"use client";

import Link from "next/link";
import { activeTab, sectionForPath } from "@/lib/admin-nav";
import { cn } from "@/lib/utils";
import { useLang } from "@/components/admin/lang";

/** Tabs for the current section. Renders nothing on pages that have no tab. */
export function SectionTabs({ pathname, search = "" }: { pathname: string; search?: string }) {
  const { t } = useLang();
  const current = activeTab(pathname, search);
  if (!current) return null;
  const section = sectionForPath(pathname, search);

  return (
    <nav aria-label={section.label} className="flex gap-[22px] mb-5 overflow-x-auto scrollbar-none border-b border-[var(--os-border)]">
      {section.tabs.map((tab) => {
        const active = tab.href === current.href;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "py-2.5 -mb-px text-[14px] font-medium whitespace-nowrap border-b-2 transition-colors",
              active
                ? "border-[var(--os-text)] text-[var(--os-text)]"
                : "border-transparent text-[var(--os-text-muted)] hover:text-[var(--os-text)]"
            )}
          >
            {tab.tkey ? t(tab.tkey) : tab.label}
          </Link>
        );
      })}
    </nav>
  );
}

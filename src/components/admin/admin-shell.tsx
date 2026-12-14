"use client";

/**
 * Ibda3 OS V2 shell: sidebar (logo, six main sections, Website/Tools/Settings, account),
 * top bar (title, search with Ctrl K / ⌘K, Create menu, notifications, light/dark),
 * section tabs, phone menu and bottom bar. Navigation comes from src/lib/admin-nav.ts.
 * Money is listed only when /api/admin/me reports finance access; the server enforces it too.
 */
import { useDialog } from "@/components/admin/dialog";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState, useCallback, Suspense } from "react";
import {
  Sun, Moon, TrendingUp, Building2, Columns3, Wallet, Megaphone, Globe, LayoutGrid, Settings,
  Search, Plus, Bell, LogOut, Menu, X, Lock,
} from "lucide-react";
import { CommandPalette } from "@/components/admin/command-palette";
import { SectionTabs } from "@/components/admin/section-tabs";
import { LangProvider, useLang } from "@/components/admin/lang";
import { visibleSections, activeTab, sectionForPath, searchShortcutLabel, type SectionKey, type MainSection } from "@/lib/admin-nav";
import { cn } from "@/lib/utils";

type Me = { fullName?: string; role?: string; avatarInitials?: string; canSeeFinance?: boolean };

export const SECTION_ICONS: Record<SectionKey, React.ComponentType<{ className?: string }>> = {
  today: Sun, sales: TrendingUp, clients: Building2, projects: Columns3, money: Wallet, marketing: Megaphone,
  website: Globe, tools: LayoutGrid, settings: Settings,
};

/** Create menu: each entry opens the existing page where that record is created. */
const CREATE_ITEMS: { href: string; tkey: string; finance?: boolean }[] = [
  { href: "/admin/sales/contacts?new=1", tkey: "create.contact" },
  { href: "/admin/contracts?new=offer", tkey: "create.offer" },
  { href: "/admin/clients/new", tkey: "create.client" },
  { href: "/admin/meetings", tkey: "create.meeting" },
  { href: "/admin/pipeline", tkey: "create.project" },
  { href: "/admin/invoices?new=1", tkey: "create.invoice", finance: true },
  { href: "/admin/tasks?new=1", tkey: "create.task" },
  { href: "/admin/content", tkey: "create.post" },
];

/** Keeps the shell told about the query string, so tabs that share a page light up correctly. */
function SearchSync({ onChange }: { onChange: (search: string) => void }) {
  const search = useSearchParams().toString();
  useEffect(() => { onChange(search); }, [search, onChange]);
  return null;
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  return <LangProvider><Shell>{children}</Shell></LangProvider>;
}

function Shell({ children }: { children: React.ReactNode }) {
  const { t, lang, setLang } = useLang();
  const pathname = usePathname();
  const router = useRouter();
  const mainRef = useRef<HTMLElement>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [osDark, setOsDark] = useState(false);
  const [me, setMe] = useState<Me | null>(null);
  const [unread, setUnread] = useState(0);
  const [toContact, setToContact] = useState(0);
  const [search, setSearch] = useState("");
  const [shortcut, setShortcut] = useState("Ctrl K");
  const isLogin = pathname === "/admin/login";

  useEffect(() => {
    try { if (localStorage.getItem("os-dark") === "true") setOsDark(true); } catch { /* private mode */ }
    const nav = navigator as Navigator & { userAgentData?: { platform?: string } };
    setShortcut(searchShortcutLabel(nav.userAgentData?.platform || navigator.platform || ""));
  }, []);

  // A new page starts at the top, and the phone menu and Create menu close.
  useEffect(() => {
    setMobileOpen(false);
    setCreateOpen(false);
    mainRef.current?.scrollTo({ top: 0 });
  }, [pathname]);

  useEffect(() => {
    const mac = /mac|iphone|ipad/i.test(navigator.platform || "");
    function onKey(e: KeyboardEvent) {
      if ((mac ? e.metaKey : e.ctrlKey) && !e.altKey && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (isLogin) return;
    fetch("/api/admin/me").then((r) => (r.ok ? r.json() : null)).then((d: Me | null) => { if (d) setMe(d); }).catch(() => {});
  }, [isLogin]);

  useEffect(() => {
    if (isLogin) return;
    fetch("/api/admin/notifications/count").then((r) => (r.ok ? r.json() : { unread: 0 })).then((d: { unread?: number }) => setUnread(d.unread || 0)).catch(() => {});
    fetch("/api/admin/prospecting?status=A_ENVOYER").then((r) => (r.ok ? r.json() : null)).then((d: { total?: number } | null) => setToContact(d?.total || 0)).catch(() => {});
  }, [pathname, isLogin]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  const closeMobile = useCallback(() => setMobileOpen(false), []);
  const { dialogProps: menuDialogProps } = useDialog({ open: mobileOpen, onClose: closeMobile, label: "Menu" });

  if (isLogin) return <>{children}</>;

  const finance = !!me?.canSeeFinance;
  const sections = visibleSections(finance);
  const current = sectionForPath(pathname, search);
  const tab = activeTab(pathname, search);
  const title = t(`nav.${current.key}`);
  const badges: Partial<Record<SectionKey, number>> = { sales: toContact };

  function toggleDark() {
    const next = !osDark;
    setOsDark(next);
    try { localStorage.setItem("os-dark", next ? "true" : "false"); } catch { /* private mode */ }
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
  }

  const navItem = (s: MainSection, small = false) => {
    const Icon = SECTION_ICONS[s.key];
    const active = current.key === s.key;
    const badge = badges[s.key] ?? 0;
    return (
      <Link
        key={s.key}
        href={s.href}
        aria-current={active ? "page" : undefined}
        className={cn(
          "flex items-center gap-[11px] rounded-lg px-2.5 font-medium transition-colors",
          small ? "h-8 text-[13px]" : "h-9 text-[14px]",
          active
            ? "bg-[var(--os-accent-soft)] text-[var(--os-text)] [&>svg]:text-[var(--os-accent-ink)]"
            : "text-[var(--os-text-muted)] hover:bg-[var(--os-hover)] hover:text-[var(--os-text)]",
        )}
      >
        <Icon className={small ? "w-4 h-4 shrink-0" : "w-[17px] h-[17px] shrink-0"} />
        <span className="truncate">{t(`nav.${s.key}`)}</span>
        {s.finance ? <Lock aria-label="Owner and admins only" className="ml-auto w-3 h-3 text-[var(--os-text-faint)]" />
          : badge > 0 ? <span className="ml-auto text-[12px] tabular-nums text-[var(--os-text-faint)]">{badge}</span> : null}
      </Link>
    );
  };

  const sidebar = (inDrawer: boolean) => (
    <div className="flex h-full flex-col gap-0.5 px-3 py-4">
      <div className="flex items-center px-2 pb-[18px] pt-1">
        <Link href="/admin" aria-label="Ibda3 OS home" className="block">
          <Image src={osDark ? "/brand/os-logo-dark.png" : "/brand/os-logo-light.png"} alt="Ibda3 Digital" width={osDark ? 164 : 163} height={34} priority className="h-[34px] w-auto" />
        </Link>
        {inDrawer && (
          <button onClick={closeMobile} aria-label="Close menu" className="ml-auto rounded-lg p-1.5 text-[var(--os-text-muted)] hover:bg-[var(--os-hover)]"><X className="h-5 w-5" /></button>
        )}
      </div>
      <nav aria-label="Main" className="flex flex-col gap-0.5">{sections.filter((s) => s.group === "main").map((s) => navItem(s))}</nav>
      <div className="mx-1.5 my-2.5 h-px bg-[var(--os-border)]" />
      <nav aria-label="More" className="flex flex-col gap-0.5">{sections.filter((s) => s.group === "secondary").map((s) => navItem(s, true))}</nav>
      <div className="mt-auto flex items-center gap-2.5 rounded-[10px] border border-[var(--os-border)] bg-[var(--os-surface-2)] p-2.5">
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[var(--os-text)] text-[11px] font-semibold text-[var(--os-surface)]">{me?.avatarInitials || (me?.fullName ?? "?").slice(0, 2).toUpperCase()}</span>
        <div className="min-w-0 flex-1 leading-tight">
          <div className="truncate text-[13.5px] font-semibold text-[var(--os-text)]">{me?.fullName ?? "…"}</div>
          <div className="text-[12px] capitalize text-[var(--os-text-faint)]">{me?.role ?? ""}{finance ? " · finance" : ""}</div>
        </div>
        <button onClick={handleLogout} aria-label="Log out" title="Log out" className="rounded-lg p-1.5 text-[var(--os-text-muted)] hover:bg-[var(--os-hover)] hover:text-[var(--os-danger-fg)]"><LogOut className="h-4 w-4" /></button>
      </div>
    </div>
  );

  return (
    <div className={cn("admin-os flex h-screen overflow-hidden", osDark && "os-dark")}>
      {/* Desktop sidebar */}
      <aside className="hidden w-[244px] shrink-0 border-r border-[var(--os-border)] bg-[var(--os-surface)] lg:block">{sidebar(false)}</aside>

      {/* Phone menu */}
      {mobileOpen && (
        <>
          <div className="fixed inset-0 z-50 bg-[var(--os-overlay)] lg:hidden" onClick={closeMobile} />
          <aside {...menuDialogProps} className="fixed bottom-0 left-0 top-0 z-50 w-[280px] border-r border-[var(--os-border)] bg-[var(--os-surface)] shadow-2xl lg:hidden">{sidebar(true)}</aside>
        </>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-[60px] shrink-0 items-center gap-2.5 border-b border-[var(--os-border)] bg-[color-mix(in_srgb,var(--os-bg)_88%,transparent)] px-4 backdrop-blur-md sm:px-6">
          <button onClick={() => setMobileOpen(true)} aria-label="Open menu" className="rounded-lg p-1.5 text-[var(--os-text-muted)] hover:bg-[var(--os-hover)] lg:hidden"><Menu className="h-5 w-5" /></button>
          <div className="truncate text-[16px] font-semibold tracking-[-0.01em] text-[var(--os-text)]">{title}</div>
          {tab && (tab.tkey ? t(tab.tkey) : tab.label) !== title && <span className="hidden truncate text-[13px] text-[var(--os-text-faint)] sm:inline">/ {tab.tkey ? t(tab.tkey) : tab.label}</span>}
          <button onClick={() => setSearchOpen(true)} aria-label={`Search (${shortcut})`}
            className="ml-auto flex h-9 items-center gap-2 rounded-[9px] border border-[var(--os-border)] bg-[var(--os-surface)] px-2.5 text-[var(--os-text-faint)] hover:border-[var(--os-border-hover)] sm:w-[300px]">
            <Search className="h-[15px] w-[15px]" />
            <span className="hidden text-[13.5px] sm:inline">{t("shell.search")}</span>
            <kbd className="ml-auto hidden rounded-[5px] border border-[var(--os-border-hover)] px-1.5 text-[11px] font-medium text-[var(--os-text-muted)] sm:inline">{shortcut}</kbd>
          </button>
          <div className="relative">
            <button onClick={() => setCreateOpen((o) => !o)} aria-haspopup="menu" aria-expanded={createOpen}
              className="flex h-9 items-center gap-1.5 rounded-[9px] bg-[#00AAFF] px-3 text-[13.5px] font-medium text-[#0a0a0a] hover:brightness-105">
              <Plus className="h-[15px] w-[15px]" /><span className="hidden sm:inline">{t("shell.create")}</span>
            </button>
            {createOpen && (
              <div role="menu" className="absolute right-0 top-[42px] z-40 min-w-[200px] rounded-xl border border-[var(--os-border)] bg-[var(--os-popover)] p-1.5 shadow-xl">
                {CREATE_ITEMS.filter((i) => !i.finance || finance).map((i) => (
                  <Link key={i.tkey} role="menuitem" href={i.href} onClick={() => setCreateOpen(false)}
                    className="flex h-9 items-center rounded-lg px-2.5 text-[13.5px] text-[var(--os-text)] hover:bg-[var(--os-hover)]">{t(i.tkey)}</Link>
                ))}
              </div>
            )}
          </div>
          <Link href="/admin/notifications" aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}
            className="relative grid h-9 w-9 place-items-center rounded-[9px] border border-[var(--os-border)] bg-[var(--os-surface)] text-[var(--os-text-muted)] hover:text-[var(--os-text)]">
            <Bell className="h-4 w-4" />
            {unread > 0 && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[var(--os-danger-fg)]" />}
          </Link>
          <button onClick={() => setLang(lang === "en" ? "fr" : "en")} aria-label={`${t("shell.language")}: ${lang === "en" ? "English" : "Français"}`} title={t("shell.language")}
            className="grid h-9 min-w-9 place-items-center rounded-[9px] border border-[var(--os-border)] bg-[var(--os-surface)] px-2 text-[12px] font-semibold text-[var(--os-text-muted)] hover:text-[var(--os-text)]">
            {lang === "en" ? "EN" : "FR"}
          </button>
          <button onClick={toggleDark} aria-label={osDark ? t("shell.light") : t("shell.dark")}
            className="grid h-9 w-9 place-items-center rounded-[9px] border border-[var(--os-border)] bg-[var(--os-surface)] text-[var(--os-text-muted)] hover:text-[var(--os-text)]">
            {osDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </header>

        <main ref={mainRef} className="relative flex-1 overflow-y-auto overflow-x-hidden pb-16 lg:pb-0">
          <div className="mx-auto max-w-[1440px] px-4 py-5 sm:px-6">
            <Suspense fallback={null}><SearchSync onChange={setSearch} /></Suspense>
            <SectionTabs pathname={pathname} search={search} />
            {children}
          </div>
        </main>
      </div>

      {/* Phone bottom bar */}
      <nav aria-label="Main" className="fixed bottom-0 left-0 right-0 z-40 flex border-t border-[var(--os-border)] bg-[var(--os-surface)] pb-[env(safe-area-inset-bottom)] lg:hidden">
        {sections.filter((s) => s.phone).map((s) => {
          const Icon = SECTION_ICONS[s.key];
          const active = current.key === s.key;
          return (
            <Link key={s.key} href={s.href} aria-current={active ? "page" : undefined}
              className={cn("flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] font-medium", active ? "text-[var(--os-accent-ink)]" : "text-[var(--os-text-muted)]")}>
              <Icon className="h-5 w-5" />{t(`nav.${s.key}`)}
            </Link>
          );
        })}
      </nav>

      <CommandPalette open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}

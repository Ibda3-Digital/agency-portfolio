"use client";

import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import Image from "next/image";
import LanguageSwitcher from "./LanguageSwitcher";
import ThemeToggle from "./ThemeToggle";
import { HiX } from "react-icons/hi";
import { motion, AnimatePresence } from "./motion";

// Redesign V2: official trimmed horizontal logo on a black tab, centred links with a blue active dot,
// black pill CTA and a round menu button. On the homepage it floats over the pre-rendered hero.
export default function Navbar() {
  const t = useTranslations("Nav");
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const home = pathname === "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = [
    { href: "/", label: t("home") },
    { href: "/services", label: t("services") },
    { href: "/portfolio", label: t("portfolio") },
    { href: "/blog", label: t("blog") },
    { href: "/about", label: t("about") },
    { href: "/contact", label: t("contact") },
  ] as const;

  const solid = !home || scrolled || open;

  return (
    <nav
      className={`${home ? "fixed inset-x-0" : "sticky"} top-0 z-50 transition-[background,box-shadow,backdrop-filter] duration-300 ${
        solid ? "backdrop-blur-xl shadow-[0_1px_0_rgba(10,10,11,0.06)]" : ""
      }`}
      style={{ background: solid ? "var(--nav-bg)" : "transparent" }}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex items-center justify-between h-[76px] gap-4">
          <Link href="/" className="flex items-center rounded-[14px] bg-[#0a0a0b] px-3 py-2 shrink-0" aria-label="Ibda3 Digital">
            <Image src="/homepage-v2/logo-horizontal.png" alt="Ibda3 Digital" width={150} height={34} priority style={{ width: "auto", height: 30 }} />
          </Link>

          <div className="hidden xl:flex items-center gap-8">
            {links.map((link) => {
              const active = pathname === link.href || (link.href !== "/" && pathname.startsWith(link.href));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative py-2 text-[15px] whitespace-nowrap transition-colors ${
                    active ? "text-foreground font-medium" : "text-foreground/70 hover:text-foreground"
                  }`}
                >
                  {link.label}
                  {active && <span className="absolute left-1/2 -bottom-1 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-[#0066FF]" />}
                </Link>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden xl:flex items-center gap-1">
              <LanguageSwitcher />
              <ThemeToggle />
            </div>
            <Link
              href="/contact"
              className="hidden sm:inline-flex items-center gap-2 h-11 px-5 whitespace-nowrap rounded-full bg-[#0a0a0b] text-white text-sm font-medium hover:bg-[#0066FF] transition-colors active:scale-95"
            >
              {t("cta")}
              <span aria-hidden>↗</span>
            </Link>
            <button
              onClick={() => setOpen(!open)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              className="xl:hidden grid place-items-center h-11 w-11 rounded-full border border-foreground/15 bg-background/60 text-foreground hover:border-foreground/40 transition-colors"
            >
              {open ? (
                <HiX size={20} />
              ) : (
                <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden>
                  <path d="M3 6h14M3 10h14M3 14h9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.25, 0.4, 0.25, 1] }}
            className="xl:hidden bg-background overflow-hidden border-t border-line-soft"
          >
            <div className="px-5 py-4 space-y-1">
              {links.map((link, i) => (
                <motion.div
                  key={link.href}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05, duration: 0.25 }}
                >
                  <Link
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className={`block px-2 py-3 text-lg border-b border-line-soft ${
                      pathname === link.href ? "text-[#0066FF] font-medium" : "text-foreground"
                    }`}
                  >
                    {link.label}
                  </Link>
                </motion.div>
              ))}
              <div className="pt-3 flex items-center gap-3">
                <LanguageSwitcher />
                <ThemeToggle />
              </div>
              <Link
                href="/contact"
                onClick={() => setOpen(false)}
                className="flex items-center justify-center gap-2 mt-3 h-12 rounded-full bg-[#0a0a0b] text-white text-sm font-medium"
              >
                {t("cta")} <span aria-hidden>↗</span>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}

"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { translate, type Lang } from "@/lib/admin-i18n";

type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: (key: string) => string };
const LangContext = createContext<Ctx>({ lang: "en", setLang: () => {}, t: (k) => translate("en", k) });

/** Interface language for Ibda3 OS, kept in this browser. English until the user picks French. */
export function LangProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");
  useEffect(() => {
    const id = setTimeout(() => { try { if (localStorage.getItem("os-lang") === "fr") setLangState("fr"); } catch { /* private mode */ } }, 0);
    return () => clearTimeout(id);
  }, []);
  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try { localStorage.setItem("os-lang", l); } catch { /* private mode */ }
    document.documentElement.lang = l;
  }, []);
  const t = useCallback((key: string) => translate(lang, key), [lang]);
  return <LangContext.Provider value={{ lang, setLang, t }}>{children}</LangContext.Provider>;
}

export function useLang(): Ctx {
  return useContext(LangContext);
}

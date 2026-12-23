import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { alexandria, tajawal } from "@/components/home-v2/fonts";
import { SD } from "@/components/service-detail-v2/service-detail-copy";
import { RX } from "@/components/diagnostic-v2/result-copy";
import { DX, type DxLocale } from "@/components/diagnostic-v2/diagnostic-copy";
import DiagnosisResult from "@/components/diagnostic-v2/DiagnosisResult";
import s from "@/components/service-detail-v2/service-detail.module.css";
import r from "@/components/diagnostic-v2/result.module.css";

const asLocale = (l: string) => (["fr", "en", "ar"].includes(l) ? l : "fr") as DxLocale;

// A private result link: never indexed, never cached.
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return { title: RX[asLocale(locale)].title, robots: { index: false, follow: false }, referrer: "no-referrer" };
}

export default async function DiagnosisResultPage({ params }: { params: Promise<{ locale: string; token: string }> }) {
  const { locale: raw, token } = await params;
  const locale = asLocale(raw);
  const rtl = locale === "ar";
  const c = RX[locale];
  const nav = await getTranslations({ locale, namespace: "Nav" });
  return (
    <div className={`${s.wrap} ${alexandria.variable} ${tajawal.variable}`} dir={rtl ? "rtl" : "ltr"} lang={locale}>
      <section className={`${s.hero} ${r.hero}`} aria-labelledby="rx-title">
        <div className={s.container}>
          <nav aria-label={SD[locale].breadcrumb} className={s.crumbs}>
            <ol>
              <li><Link href="/">{nav("home")}</Link></li>
              <li aria-hidden>/</li>
              <li><Link href="/diagnostic-gratuit">{DX[locale].crumb}</Link></li>
              <li aria-hidden>/</li>
              <li><span aria-current="page">{c.crumb}</span></li>
            </ol>
          </nav>
          <p className={s.eyebrow}><span className={s.sq} aria-hidden />{c.eyebrow}</p>
          <h1 id="rx-title" className={`${s.h1} ${r.h1}`}>{c.title}</h1>
        </div>
      </section>
      <DiagnosisResult token={token} locale={locale} />
    </div>
  );
}

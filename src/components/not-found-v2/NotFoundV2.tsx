import { Link } from "@/i18n/navigation";
import { alexandria, tajawal } from "@/components/home-v2/fonts";
import s from "./not-found.module.css";

// 404 V2 — design-references/404-v2. Rendered by app/[locale]/not-found.tsx inside the site layout
// (navbar + footer). Unknown locales fall back to French.
type NfLocale = "fr" | "en" | "ar";
const NF: Record<NfLocale, { title: string; text: string; home: string; services: string }> = {
  fr: { title: "Page introuvable", text: "Désolé, la page que vous recherchez n’existe pas ou a été déplacée.", home: "Retour à l’accueil", services: "Découvrir nos services" },
  en: { title: "Page not found", text: "Sorry, the page you are looking for does not exist or has been moved.", home: "Back to home", services: "Explore our services" },
  ar: { title: "الصفحة غير موجودة", text: "عذراً، الصفحة التي تبحث عنها غير موجودة أو تم نقلها.", home: "العودة إلى الرئيسية", services: "اكتشف خدماتنا" },
};

const Home = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={s.ico}>
    <path d="M3.5 11 12 4l8.5 7M5.5 9.5V20h4.5v-5.5h4V20h4.5V9.5" />
  </svg>
);
const Grid = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true" className={s.ico}>
    <rect x="3.5" y="3.5" width="7" height="7" rx="2" />
    <rect x="13.5" y="3.5" width="7" height="7" rx="2" />
    <rect x="3.5" y="13.5" width="7" height="7" rx="2" />
    <rect x="13.5" y="13.5" width="7" height="7" rx="2" />
  </svg>
);

export default function NotFoundV2({ locale }: { locale: string }) {
  const loc: NfLocale = locale === "en" || locale === "ar" ? locale : "fr";
  const c = NF[loc];
  return (
    <section dir={loc === "ar" ? "rtl" : "ltr"} lang={loc} className={`${s.root} ${alexandria.variable} ${tajawal.variable}`} data-nf-cine="" aria-labelledby="nf-title">
      <span className={s.accent} aria-hidden="true" />
      <div className={s.wrap}>
        <p className={s.code} dir="ltr" aria-hidden="true">
          404
          <span className={s.stroke} />
        </p>
        <div className={s.copy}>
          <h1 id="nf-title" className={s.h1}>{c.title}</h1>
          <p className={s.text}>{c.text}</p>
          <div className={s.ctas}>
            <Link href="/" className={s.btnBlue}>
              <Home />
              {c.home}
            </Link>
            <Link href="/services" className={s.btnLine}>
              <Grid />
              {c.services}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

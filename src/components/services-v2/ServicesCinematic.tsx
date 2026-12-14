import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { serviceHref, type ServiceId } from "@/lib/services-catalog";
import { alexandria, tajawal } from "@/components/home-v2/fonts";
import Reveal from "@/components/homepage-v2/Reveal";
import { SVC, type SvcLocale } from "./cinematic-copy";
import s from "./cinematic.module.css";

// Services V2 — cinematic sections from design-references/services-v2 (desktop.png, mobile.png).
// Artwork: qa/services-v2/blender/build_svc.py (hero, tiles) + the homepage finale mountain render.
const ART = "/services-v2/art";
const CARD_IDS: ServiceId[] = ["web", "mobile", "ai", "seo"];
const CARD_ICONS = ["web", "apps", "ai", "data"];
const STEP_ICONS = ["bulb", "layers", "code", "rocket"];

const Arrow = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden className={s.arrow}>
    <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Check = () => (
  <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden className={s.check}>
    <circle cx="11" cy="11" r="11" fill="#0066ff" />
    <path d="m6.5 11.2 3 3 6-6.4" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Eyebrow = ({ children }: { children: string }) => (
  <p className={s.eyebrow}>
    <span className={s.sq} aria-hidden />
    {children}
  </p>
);
const Tile = ({ name, className }: { name: string; className?: string }) => (
  <picture className={className}>
    <source srcSet={`${ART}/tile-${name}.avif`} type="image/avif" />
    <img src={`${ART}/tile-${name}.webp`} alt="" width={240} height={240} loading="lazy" decoding="async" />
  </picture>
);

function useCopy() {
  const locale = useLocale() as SvcLocale;
  return { c: SVC[locale] ?? SVC.fr, rtl: locale === "ar", locale };
}

/** Hero, expertise cards, approach and benefits banner (above the existing catalogue). */
export function ServicesCinematicTop() {
  const { c, rtl, locale } = useCopy();
  return (
    <div className={`${s.wrap} ${alexandria.variable} ${tajawal.variable}`} dir={rtl ? "rtl" : "ltr"} lang={locale} data-svc-cine="">
      <Reveal />
      <section className={s.hero} aria-labelledby="svc-hero-title">
        <picture className={s.heroArt}>
          <source media="(max-width: 760px)" srcSet={`${ART}/hero-1240.avif`} type="image/avif" />
          <source media="(max-width: 760px)" srcSet={`${ART}/hero-1240.webp`} type="image/webp" />
          <source srcSet={`${ART}/hero-2072.avif`} type="image/avif" />
          <img src={`${ART}/hero-2072.webp`} alt="" width={2072} height={1161} fetchPriority="high" decoding="async" />
        </picture>
        <div className={s.heroInner}>
          <Eyebrow>{c.eyebrow}</Eyebrow>
          <h1 className={s.h1} id="svc-hero-title">
            {c.h1[0]} <span className={s.blue}>{c.h1[1]}</span>
          </h1>
          <p className={s.lead}>{c.lead}</p>
          <div className={s.ctas}>
            <Link href="/contact" className={s.btnWhite}>
              {c.ctaTalk} <Arrow />
            </Link>
            <a href="#services" className={s.play}>
              <span className={s.playDot} aria-hidden>
                <svg width="12" height="12" viewBox="0 0 12 12"><path d="M3.5 2v8l6.5-4z" fill="currentColor" /></svg>
              </span>
              {c.ctaBrief}
            </a>
          </div>
        </div>
      </section>

      <section className={s.exp} aria-labelledby="svc-exp-title">
        <div className={s.container}>
          <div className={s.expHead} data-rv>
            <div>
              <Eyebrow>{c.expEyebrow}</Eyebrow>
              <h2 className={s.h2} id="svc-exp-title">
                {c.expTitle[0]} <span className={s.blue}>{c.expTitle[1]}</span>
              </h2>
            </div>
            <p className={s.expText}>{c.expText}</p>
          </div>
          <ul className={s.cards}>
            {c.cards.map((card, i) => (
              <li key={CARD_IDS[i]} data-rv>
                <Link href={serviceHref(CARD_IDS[i])} className={s.card}>
                  <Tile name={CARD_ICONS[i]} className={s.cardIcon} />
                  <span className={s.cardBody}>
                    <h3 className={s.cardTitle}>
                      {card.title[0]} <br className={s.brDesk} />
                      {card.title[1]}
                    </h3>
                    <span className={s.cardText}>{card.text}</span>
                    <span className={s.cardMore}>
                      {c.discover} <Arrow />
                    </span>
                  </span>
                  <span className={s.cardChevron} aria-hidden>
                    <Arrow />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={s.ap} aria-labelledby="svc-ap-title">
        <div className={`${s.container} ${s.apGrid}`}>
          <div data-rv>
            <Eyebrow>{c.apEyebrow}</Eyebrow>
            <h2 className={s.h2} id="svc-ap-title">
              {c.apTitle[0]} <span className={s.blue}>{c.apTitle[1]}</span>
            </h2>
          </div>
          <ol className={s.steps} data-rv>
            {c.steps.map((step, i) => (
              <li key={step} className={s.step}>
                <Tile name={STEP_ICONS[i]} className={s.stepIcon} />
                <span className={s.stepNum} dir="ltr">{String(i + 1).padStart(2, "0")}</span>
                <span className={s.stepName}>{step}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className={s.container}>
          <div className={s.why} data-rv>
            <h2 className={s.whyTitle}>
              {c.whyTitle[0]} <span className={s.blueLight}>{c.whyTitle[1]}</span>
            </h2>
            <ul className={s.whyList}>
              {c.why.map((w) => (
                <li key={w}>
                  <Check />
                  {w}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}

/** Mountain finale with the conversion CTAs (replaces the catalogue's plain CTA band). */
export function ServicesCinematicFinale() {
  const { c, rtl, locale } = useCopy();
  const wa = useTranslations("WhatsApp");
  return (
    <div className={`${s.wrap} ${alexandria.variable} ${tajawal.variable}`} dir={rtl ? "rtl" : "ltr"} lang={locale}>
      <section className={s.fin} id="contact" aria-labelledby="svc-fin-title">
        <picture className={s.finBg}>
          <source media="(max-width: 760px)" srcSet={`${ART}/finale-1240.avif`} type="image/avif" />
          <source media="(max-width: 760px)" srcSet={`${ART}/finale-1240.webp`} type="image/webp" />
          <source srcSet={`${ART}/finale-2072.avif`} type="image/avif" />
          <img src={`${ART}/finale-2072.webp`} alt="" width={2072} height={800} loading="lazy" decoding="async" />
        </picture>
        <div className={`${s.container} ${s.finInner}`} data-rv>
          <h2 className={s.finTitle} id="svc-fin-title">
            {c.finTitle[0]} <span className={s.blue}>{c.finTitle[1]}</span>
          </h2>
          <div className={s.ctas}>
            <Link href="/contact" className={s.btnWhite}>
              {c.finCta} <Arrow />
            </Link>
            <a href={buildWhatsAppUrl(wa("prefill_general"))} className={s.waBtn} target="_blank" rel="noopener noreferrer" aria-label={c.finWa} data-wa-placement="services_cta">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                <path d="M12 2.2A9.7 9.7 0 0 0 3.6 16.8L2.3 21.7l5-1.3A9.7 9.7 0 1 0 12 2.2Zm0 17.7a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 19.9Zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8 1c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6a2.6 2.6 0 0 0 1.7-1.2 2.1 2.1 0 0 0 .1-1.2c0-.1-.2-.2-.5-.3Z" />
              </svg>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

import { preconnect } from "react-dom";
import { getTranslations } from "next-intl/server";
import { alexandria, tajawal } from "@/components/home-v2/fonts";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { getService, type ServiceId } from "@/lib/services-catalog";
import ContactForm from "./ContactForm";
import { CONTACT, type ContactLocale } from "./contact-copy";
import s from "./contact.module.css";

// Contact V2 — design-references/contact-v2: navy hero with the three-step configurator.
// The earlier page is kept in src/components/contact-legacy/LegacyContact.tsx for rollback.
const ROOT_ID = "contact-v2";

const WA_ICON = (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M17.5 14.4c-.3-.1-1.8-.9-2-1s-.5-.1-.7.1-.8 1-.9 1.2-.3.2-.6.1a8.1 8.1 0 0 1-4-3.5c-.3-.5.3-.5.9-1.6.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6a1.1 1.1 0 0 0-.8.4 3.4 3.4 0 0 0-1 2.5 5.9 5.9 0 0 0 1.2 3.1 13.4 13.4 0 0 0 5.2 4.6c1.9.8 2.7.9 3.6.8a3.1 3.1 0 0 0 2-1.4 2.5 2.5 0 0 0 .2-1.4c-.1-.1-.3-.2-.6-.3zM12 21.8a9.8 9.8 0 0 1-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A9.8 9.8 0 1 1 12 21.8zm0-21.6A11.8 11.8 0 0 0 1.8 17.9L.2 23.8l6-1.6A11.8 11.8 0 1 0 12 .2z" />
  </svg>
);

export default async function ContactV2({ locale, initialService = null }: { locale: string; initialService?: ServiceId | null }) {
  preconnect("https://cdn.fontshare.com", { crossOrigin: "anonymous" });
  const wa = await getTranslations({ locale, namespace: "WhatsApp" });
  const sv = await getTranslations({ locale, namespace: "Services" });
  const c = CONTACT[locale as ContactLocale] ?? CONTACT.fr;
  const rtl = locale === "ar";
  // A visitor who arrived from a service keeps that context in WhatsApp too.
  const waUrl = buildWhatsAppUrl(
    initialService
      ? wa("prefill_service", { service: sv(`${getService(initialService).msg}_title`) })
      : wa("prefill_contact"),
  );
  const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  const trustIcons = [
    <svg key="b" viewBox="0 0 24 24" {...stroke} aria-hidden="true"><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></svg>,
    <svg key="t" viewBox="0 0 24 24" {...stroke} aria-hidden="true"><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /><path d="M12 12l7-7M16 4.5h3.5V8" /></svg>,
    <svg key="h" viewBox="0 0 24 24" {...stroke} aria-hidden="true"><path d="m11 17 2 2a1.4 1.4 0 0 0 2-2M14 14l2.5 2.5a1.4 1.4 0 0 0 2-2l-3.9-3.9a2 2 0 0 0-2.8 0l-.9.9a1.4 1.4 0 1 1-2-2l2.8-2.8a3.6 3.6 0 0 1 4.5-.5l.5.3a2 2 0 0 0 1.4.3L22 6.5M21 15l-2-2M3 6.5l3.2.4a2 2 0 0 0 1.4-.3L8.4 6M3 13l6.5 6.5a1.4 1.4 0 0 0 2-2" /></svg>,
  ];

  return (
    <div id={ROOT_ID} dir={rtl ? "rtl" : "ltr"} lang={locale} className={`${s.root} ${alexandria.variable} ${tajawal.variable}`} data-wa-service={initialService ?? undefined} data-contact-cine="">
      <section className={s.hero} aria-labelledby="contact-title">
        <span className={s.swoosh} aria-hidden="true" />
        <div className={s.heroGrid}>
          <div className={s.intro}>
            <p className={s.eyebrow}>
              <span className={s.sq} aria-hidden="true" />
              {c.eyebrow}
            </p>
            <h1 className={s.h1} id="contact-title">
              {c.h1[0]} <span className={s.accent}>{c.h1[1]}</span>
            </h1>
            <p className={s.lead}>{c.lead}</p>
          </div>
          <div className={s.side}>
            <div className={s.card} id="contact-form">
              <ContactForm waUrl={waUrl} initialService={initialService} />
            </div>
            <div className={s.waRow}>
              <p className={s.or}><span>{c.orChat}</span></p>
              <a href={waUrl} target="_blank" rel="noopener noreferrer" className={s.waBtn} data-wa-placement="contact_card">
                <span className={s.waIcon}>{WA_ICON}</span>
                {c.chat}
              </a>
              <p className={s.call}>
                {c.call}{" "}
                <a href="tel:+212625461645" dir="ltr">+212 625 461 645</a>
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className={s.trust} aria-label={c.eyebrow}>
        <ul className={s.trustList}>
          {c.trust.map((it, i) => (
            <li key={it.title}>
              <span className={s.trustIcon}>{trustIcons[i]}</span>
              <span>
                <strong>{it.title}</strong>
                <span>{it.sub}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

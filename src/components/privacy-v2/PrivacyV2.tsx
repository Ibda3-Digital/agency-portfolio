import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { alexandria, tajawal } from "@/components/home-v2/fonts";
import ConsentControls from "@/components/ConsentControls";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { PV, type PvLocale } from "./privacy-copy";
import s from "./privacy.module.css";

// Privacy V2 — design-references/privacy-v2. The approved policy text (messages Privacy.*) is
// rendered unchanged; the page adds navigation (contents, breadcrumb) and a contact card.
const PRIVACY_EMAIL = "ibda3.digital0@gmail.com";

type Section = { h: string; p?: string[]; items?: string[]; consent?: boolean };

// Approved text, unchanged; the privacy e-mail becomes a mailto link (its bidi isolates are
// dropped there because the link isolates itself).
function Text({ children }: { children: string }) {
  const parts = children.split(new RegExp(`\u2066?${PRIVACY_EMAIL.replace(/\./g, "\\.")}\u2069?`));
  return (
    <>
      {parts.map((part, i) => (
        <span key={i}>
          {part}
          {i < parts.length - 1 && (
            <a className={s.mail} href={`mailto:${PRIVACY_EMAIL}`} dir="ltr">
              {PRIVACY_EMAIL}
            </a>
          )}
        </span>
      ))}
    </>
  );
}

const Chevron = () => (
  <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" className={s.flip}>
    <path d="m4.5 2.5 3.5 3.5-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const ShieldIco = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={s.ico}>
    <path d="M12 2.5 4.5 5.4v5.9c0 4.6 3.1 8.6 7.5 10.2 4.4-1.6 7.5-5.6 7.5-10.2V5.4L12 2.5Z" fill="currentColor" opacity=".3" />
    <path d="M12 2.5v19c4.4-1.6 7.5-5.6 7.5-10.2V5.4L12 2.5Z" fill="currentColor" />
  </svg>
);
const Lock = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
    <rect x="4.5" y="10.5" width="15" height="10.5" rx="2.5" />
    <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3M12 14.5v2.5" />
  </svg>
);
const Mail = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={s.ico}>
    <rect x="3" y="5" width="18" height="14" rx="2.5" />
    <path d="m4 7 8 6 8-6" />
  </svg>
);
const ListIco = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true" className={s.ico}>
    <path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01" />
  </svg>
);
const Down = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className={s.down}>
    <path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const ICON_WA = (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={s.wa}>
    <path d="M17.5 14.4c-.3-.1-1.8-.9-2-1s-.5-.1-.7.1-.8 1-.9 1.2-.3.2-.6.1a8.1 8.1 0 0 1-4-3.5c-.3-.5.3-.5.9-1.6.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6a1.1 1.1 0 0 0-.8.4 3.4 3.4 0 0 0-1 2.5 5.9 5.9 0 0 0 1.2 3.1 13.4 13.4 0 0 0 5.2 4.6c1.9.8 2.7.9 3.6.8a3.1 3.1 0 0 0 2-1.4 2.5 2.5 0 0 0 .2-1.4c-.1-.1-.3-.2-.6-.3zM12 21.8a9.8 9.8 0 0 1-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A9.8 9.8 0 1 1 12 21.8zm0-21.6A11.8 11.8 0 0 0 1.8 17.9L.2 23.8l6-1.6A11.8 11.8 0 1 0 12 .2z" />
  </svg>
);

/** Shield illustration: inline SVG, no render. */
const ShieldArt = () => (
  <svg viewBox="0 0 240 260" aria-hidden="true" className={s.shield}>
    <defs>
      <linearGradient id="pv-edge" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#8fc2ff" />
        <stop offset=".5" stopColor="#2f86ff" />
        <stop offset="1" stopColor="#0047c2" />
      </linearGradient>
      <linearGradient id="pv-face" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#123a8f" />
        <stop offset="1" stopColor="#071a4a" />
      </linearGradient>
      <linearGradient id="pv-lock" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#bfe0ff" />
        <stop offset="1" stopColor="#3d94ff" />
      </linearGradient>
    </defs>
    <path d="M120 8 24 44v72c0 64 41 117 96 136 55-19 96-72 96-136V44L120 8Z" fill="url(#pv-edge)" />
    <path d="M120 26 40 56v62c0 54 34 99 80 116 46-17 80-62 80-116V56L120 26Z" fill="url(#pv-face)" />
    <path d="M120 26 40 56v62c0 22 6 43 16 60L120 26Z" fill="#ffffff" opacity=".06" />
    <path d="M96 118V98a24 24 0 0 1 48 0v20" fill="none" stroke="url(#pv-lock)" strokeWidth="12" strokeLinecap="round" />
    <rect x="82" y="114" width="76" height="62" rx="12" fill="url(#pv-lock)" />
    <circle cx="120" cy="139" r="8" fill="#0a2a6e" />
    <path d="M120 145v14" stroke="#0a2a6e" strokeWidth="6" strokeLinecap="round" />
  </svg>
);

export default async function PrivacyV2({ locale, draft }: { locale: string; draft: boolean }) {
  const t = await getTranslations({ locale, namespace: "Privacy" });
  const nav = await getTranslations({ locale, namespace: "Nav" });
  const footer = await getTranslations({ locale, namespace: "Footer" });
  const h = await getTranslations({ locale, namespace: "HomeV2" });
  const wa = await getTranslations({ locale, namespace: "WhatsApp" });
  const cs = await getTranslations({ locale, namespace: "CaseStudy" });
  const sections = t.raw("sections") as Section[];
  const loc = (["fr", "en", "ar"].includes(locale) ? locale : "fr") as PvLocale;
  const c = PV[loc];
  const rtl = loc === "ar";

  const toc = (
    <ol className={s.toc}>
      {sections.map((sec, i) => (
        <li key={i}>
          <a href={`#s${i + 1}`}>
            <span className={s.tocN} dir="ltr">{i + 1}.</span>
            <span>{sec.h}</span>
          </a>
        </li>
      ))}
    </ol>
  );
  const waLink = (
    <a className={s.btnOut} href={buildWhatsAppUrl(wa("prefill_general"))} target="_blank" rel="noopener noreferrer">
      {ICON_WA}
      <span>{h("cta_wa")}</span>
      <span className={s.srOnly}>{cs("new_tab")}</span>
    </a>
  );
  const contactLink = (
    <Link href="/contact" className={s.btnBlue}>
      <Mail />
      {c.contact}
    </Link>
  );

  return (
    <div dir={rtl ? "rtl" : "ltr"} lang={loc} className={`${s.root} ${alexandria.variable} ${tajawal.variable}`} data-pv-cine="">
      {/* Hero: navy, title and summary on the start side, shield on the end side */}
      <section className={s.hero} aria-labelledby="pv-title">
        <div className={`${s.wrap} ${s.heroGrid}`}>
          <div className={s.heroCopy}>
            <nav aria-label={c.breadcrumb} className={s.crumbs} data-pv-crumbs="">
              <ol>
                <li><Link href="/">{nav("home")}</Link></li>
                <li aria-hidden="true"><Chevron /></li>
                <li><span aria-current="page">{footer("privacy")}</span></li>
              </ol>
            </nav>
            <p className={s.badge}><ShieldIco />{t("kicker")}</p>
            <h1 id="pv-title" className={s.h1}>{t("title")}</h1>
            <p className={s.lead}>{t("intro")}</p>
            <div className={s.meta}>
              <span>{t("updated")}</span>
              {draft && <span className={s.draftBadge}>{t("draft_badge")}</span>}
            </div>
          </div>
          <div className={s.heroArt}>
            <span className={s.swoosh} aria-hidden="true" />
            <ShieldArt />
          </div>
        </div>
      </section>

      {/* Policy: text column + sticky sidebar (contents, contact) on desktop */}
      <div className={`${s.wrap} ${s.layout}`}>
        <div className={s.main}>
          <details className={`${s.fold} ${s.mobileOnly}`}>
            <summary>
              <span className={s.foldTitle}><ListIco />{t("contents")}</span>
              <Down />
            </summary>
            <nav aria-label={t("contents")} className={s.foldBody}>{toc}</nav>
          </details>

          {draft && (
            <div className={s.draft} role="note">
              <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-7-4a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM9 9a.75.75 0 0 0 0 1.5h.25v2.75c0 .41.34.75.75.75h1a.75.75 0 0 0 0-1.5h-.25V9.75A.75.75 0 0 0 10 9H9Z" clipRule="evenodd" />
              </svg>
              <p>{t("draft")}</p>
            </div>
          )}

          {sections.map((sec, i) => (
            <section key={i} className={s.sec} id={`s${i + 1}`} aria-labelledby={`h-s${i + 1}`}>
              <h2 className={s.h2} id={`h-s${i + 1}`}>
                <span dir="ltr">{i + 1}.</span> {sec.h}
              </h2>
              {sec.p?.map((para, j) => (
                <p key={j} className={s.text}><Text>{para}</Text></p>
              ))}
              {sec.items && (
                <ul className={s.list}>
                  {sec.items.map((item, j) => (
                    <li key={j}><Text>{item}</Text></li>
                  ))}
                </ul>
              )}
              {sec.consent && <ConsentControls />}
            </section>
          ))}

          {/* Mobile: compact contact section at the bottom */}
          <div className={`${s.askMobile} ${s.mobileOnly}`} data-wa-placement="privacy_cta">
            <span className={s.askIco}><Lock className={s.lockIco} /></span>
            <div className={s.askCopy}>
              <h2 className={s.askTitle}>{c.askTitle}</h2>
              <p className={s.askText}>{c.askText}</p>
            </div>
            <div className={s.askCtas}>
              {contactLink}
              {waLink}
            </div>
          </div>
        </div>

        <aside className={s.side}>
          <nav className={s.box} aria-labelledby="pv-toc">
            <h2 className={s.boxTitle} id="pv-toc">{t("contents")}</h2>
            {toc}
          </nav>
          <div className={s.box} data-wa-placement="privacy_cta">
            <div className={s.askHead}>
              <span className={s.askIco}><Lock className={s.lockIco} /></span>
              <h2 className={s.askTitle}>{c.askTitle}</h2>
            </div>
            <p className={s.askText}>{c.askText}</p>
            <p className={s.askMail}>
              <span>{c.email}</span>
              <a className={s.mail} href={`mailto:${PRIVACY_EMAIL}`} dir="ltr">{PRIVACY_EMAIL}</a>
            </p>
            <div className={s.askCtas}>
              {contactLink}
              {waLink}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

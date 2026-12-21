import type { ComponentType, SVGProps } from "react";
import { Link } from "@/i18n/navigation";
import { FaWhatsapp } from "react-icons/fa";
import {
  BedDouble, UtensilsCrossed, Flower2, ShoppingBag, Gem, Hammer, CarFront, Building2, Ellipsis,
  Smartphone, Search, LayoutTemplate, CreditCard, Package, Bell, WifiOff, Gauge, ChartColumn,
  RefreshCw, ShieldCheck, DatabaseBackup, Stethoscope, Wrench, CalendarDays, Bot, Workflow,
} from "lucide-react";
import type { DetailPageId } from "@/lib/services-catalog";
import { alexandria, tajawal } from "@/components/home-v2/fonts";
import Reveal from "@/components/homepage-v2/Reveal";
import { SD, SCREENS, HIGHLIGHT_ICONS, IDEAL, type SdLocale, type SectorId, type HighlightIcon } from "./service-detail-copy";
import { PhoneVisual, SeoVisual, MonitorVisual, DiagVisual, AutoVisual } from "./HeroVisuals";
import s from "./service-detail.module.css";

// Service Detail V2 — one template for the six service pages (design-references/service-detail-v2).
// All existing service content (messages ServiceDetail/Services) is resolved by the route and passed in.

type Icon = ComponentType<SVGProps<SVGSVGElement> & { strokeWidth?: number }>;
const SECTOR_ICONS: Record<SectorId, Icon> = {
  hotels: BedDouble, restaurants: UtensilsCrossed, spas: Flower2, shops: ShoppingBag, brands: Gem,
  artisans: Hammer, rental: CarFront, companies: Building2, more: Ellipsis,
};
const HL_ICONS: Record<HighlightIcon, Icon> = {
  responsive: Smartphone, search: Search, content: LayoutTemplate, payment: CreditCard, stock: Package,
  mobile: Smartphone, apps: Smartphone, bell: Bell, offline: WifiOff, audit: ChartColumn, speed: Gauge,
  console: Search, update: RefreshCw, shield: ShieldCheck, backup: DatabaseBackup, diagnosis: Stethoscope, fix: Wrench,
  calendar: CalendarDays, bot: Bot, flow: Workflow,
};

export type ServiceDetailProps = {
  locale: string;
  slug: DetailPageId;
  title: string;
  /** Page H1: the service as people search for it (e.g. "Création de site web à Marrakech"). Falls back to `title`. */
  heading?: string;
  tagline: string;
  intro: string;
  featuresLabel: string;
  featuresTitle: string;
  features: string[];
  processLabel: string;
  processTitle: string;
  steps: { title: string; desc: string }[];
  toolsLabel: string;
  tools: string[];
  ctaTitle: string;
  ctaDesc: string;
  ctaButton: string;
  contactHref: string;
  waUrl: string;
  waLabel: string;
  home: string;
  services: string;
  /** Answer block + FAQ (same items as the page's FAQPage JSON-LD) + contextual links. */
  faq: { q: string; a: string }[];
  related: { href: string; label: string }[];
  article?: { href: string; label: string };
  /** Portfolio projects of this kind of service (client work and labelled concepts alike). */
  projects?: { href: string; label: string }[];
  /** Sector landing pages linked from this service (web, booking). */
  sectors?: { href: string; label: string }[];
  /** Public starting price (src/lib/pricing.ts) and its scope note; none on pages without a public price. */
  price?: { rows: { label: string; value: string }[]; note: string };
};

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
const Chevron = () => (
  <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden className={s.chev}>
    <path d="m4.5 2.5 3.5 3.5-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Eyebrow = ({ children }: { children: string }) => (
  <p className={s.eyebrow}>
    <span className={s.sq} aria-hidden />
    {children}
  </p>
);

/** Last word in brand blue (the reference's accent). */
function Accent({ text }: { text: string }) {
  const i = text.trimEnd().lastIndexOf(" ");
  if (i < 0) return <span className={s.blue}>{text}</span>;
  return (
    <>
      {text.slice(0, i + 1)}
      <span className={s.blue}>{text.slice(i + 1)}</span>
    </>
  );
}

export default function ServiceDetailV2(p: ServiceDetailProps) {
  const locale = (["fr", "en", "ar"].includes(p.locale) ? p.locale : "fr") as SdLocale;
  const rtl = locale === "ar";
  const c = SD[locale];
  const svc = c.services[p.slug];
  const screen = SCREENS[p.slug];
  const com = c.commercial[p.slug];
  const colon = locale === "fr" ? " : " : ": ";
  const num = (i: number) => String(i + 1).padStart(2, "0");

  return (
    <div className={`${s.wrap} ${alexandria.variable} ${tajawal.variable}`} dir={rtl ? "rtl" : "ltr"} lang={locale} data-sd-cine="">
      <Reveal />

      {/* Hero: navy, copy on the start side, on the end side a real project screenshot in a laptop (web, e-commerce) or an illustrative interface */}
      <section className={s.hero} aria-labelledby="sd-title">
        <div className={`${s.container} ${s.heroGrid}`}>
          <div className={s.heroCopy}>
            <nav aria-label={c.breadcrumb} className={s.crumbs} data-sd-crumbs="">
              <ol>
                <li><Link href="/">{p.home}</Link></li>
                <li aria-hidden><Chevron /></li>
                <li><Link href="/services">{p.services}</Link></li>
                <li aria-hidden><Chevron /></li>
                <li><span aria-current="page">{p.title}</span></li>
              </ol>
            </nav>
            <Eyebrow>{c.eyebrow}</Eyebrow>
            <h1 id="sd-title" className={s.h1}><Accent text={p.heading ?? p.title} /></h1>
            {com ? (
              <>
                <p className={`${s.lead} ${s.leadTight}`}>{com.heroLine}</p>
                <p className={s.heroSub}>{com.heroText}</p>
              </>
            ) : (
              <p className={s.lead}>{p.tagline}</p>
            )}
            <div className={s.ctas} data-wa-placement="service_hero" data-wa-service={p.slug}>
              <Link href={p.contactHref} className={s.btnBlue}>
                {p.ctaButton}
                <Arrow />
              </Link>
              <a href={p.waUrl} target="_blank" rel="noopener noreferrer" className={s.btnLine}>
                <FaWhatsapp aria-hidden className={s.waIcon} />
                {p.waLabel}
              </a>
            </div>
            <ul className={s.highlights}>
              {svc.highlights.map((h, i) => {
                const I = HL_ICONS[HIGHLIGHT_ICONS[p.slug][i]];
                return (
                  <li key={h}>
                    <I aria-hidden strokeWidth={1.8} />
                    {h}
                  </li>
                );
              })}
            </ul>
          </div>
          <div className={s.heroArt} aria-hidden>
            {screen ? (
              <div className={s.laptop}>
                <div className={s.lid}>
                  <div className={s.screen}>
                    <picture>
                      {screen.avif && <source srcSet={screen.avif} type="image/avif" />}
                      <img src={screen.src} alt="" width={screen.w} height={screen.h} fetchPriority="high" decoding="async" />
                    </picture>
                  </div>
                </div>
                <div className={s.base} />
              </div>
            ) : p.slug === "mobile" || p.slug === "booking" ? (
              <PhoneVisual v={c.visuals} />
            ) : p.slug === "seo" ? (
              <SeoVisual v={c.visuals} />
            ) : p.slug === "maintenance" ? (
              <MonitorVisual v={c.visuals} />
            ) : p.slug === "ai-automation" ? (
              <AutoVisual v={c.visuals} />
            ) : (
              <DiagVisual v={c.visuals} />
            )}
          </div>
        </div>
      </section>

      {/* Benefits: light editorial */}
      <section className={s.benefits} aria-labelledby="sd-benefits">
        <div className={`${s.container} ${s.split}`}>
          <div data-rv="">
            <Eyebrow>{p.featuresLabel}</Eyebrow>
            <h2 id="sd-benefits" className={s.h2}><Accent text={p.featuresTitle} /></h2>
          </div>
          <div data-rv="">
            <p className={s.intro}>{p.intro}</p>
            <ul className={s.checks}>
              {p.features.map((f) => (
                <li key={f}><Check />{f}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Types of site / app (web, mobile only), with links to the matching service pages */}
      {com && (
        <section className={s.types} aria-labelledby="sd-types">
          <div className={s.container}>
            <h2 id="sd-types" className={s.h2} data-rv="">{com.types.title}</h2>
            <ul className={s.typeGrid} data-rv="">
              {com.types.items.map((it) => (
                <li key={it.name}>
                  <p><strong>{it.name}</strong>{colon}{it.text}</p>
                  {it.page && <Link href={`/services/${it.page}`} className={s.typeLink}>{c.seeService} <Arrow /></Link>}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
      {com?.convert && (
        <section className={s.convert} aria-labelledby="sd-convert">
          <div className={`${s.container} ${s.split}`}>
            <h2 id="sd-convert" className={s.h2} data-rv="">{com.convert.title}</h2>
            <div data-rv="">
              <p className={s.intro}>{com.convert.text}</p>
              <Link href={`/services/${com.convert.page}`} className={s.typeLink}>{com.convert.link} <Arrow /></Link>
            </div>
          </div>
        </section>
      )}

      {/* Process: dark, vertical numbered timeline */}
      <section className={s.process} aria-labelledby="sd-process">
        <div className={`${s.container} ${s.split}`}>
          <div className={s.processHead} data-rv="">
            <Eyebrow>{p.processLabel}</Eyebrow>
            <h2 id="sd-process" className={s.h2}>{p.processTitle}</h2>
            <svg className={s.swoosh} viewBox="0 0 200 14" aria-hidden><path d="M3 11C60 2 140 2 197 6" fill="none" stroke="#0066ff" strokeWidth="3.5" strokeLinecap="round" /></svg>
          </div>
          <ol className={s.timeline}>
            {p.steps.map((st, i) => (
              <li key={st.title} data-rv="">
                <span className={s.node} aria-hidden />
                <span className={s.stepNum} dir="ltr">{num(i)}</span>
                <div>
                  <h3 className={s.stepTitle}>{st.title}</h3>
                  <p className={s.stepDesc}>{st.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Deliverables + target businesses */}
      <section className={s.deliver}>
        <div className={`${s.container} ${s.deliverGrid}`}>
          <div data-rv="">
            <h2 className={s.h3}>{c.deliverablesTitle}</h2>
            <ul className={s.checks}>
              {svc.deliverables.map((d) => (
                <li key={d}><Check />{d}</li>
              ))}
            </ul>
            <p className={s.tools}>
              <span>{p.toolsLabel}</span>
              <span dir="ltr">{p.tools.join(" · ")}</span>
            </p>
          </div>
          <div data-rv="">
            <h2 className={s.h3}>{c.idealTitle}</h2>
            <ul className={s.sectors}>
              {IDEAL[p.slug].map((id) => {
                const I = SECTOR_ICONS[id];
                return (
                  <li key={id}>
                    <span className={s.sectorIcon}><I aria-hidden strokeWidth={1.6} /></span>
                    {c.sectors[id]}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>

      {/* Answer block (facts from this page) + FAQ + contextual links */}
      <section className={s.brief} aria-labelledby="sd-brief">
        <div className={`${s.container} ${s.deliverGrid}`}>
          <div data-rv="">
            <h2 id="sd-brief" className={s.h3}>{c.brief.title}</h2>
            <dl className={s.facts}>
              <div><dt>{c.brief.what}</dt><dd>{p.title}. {p.tagline}</dd></div>
              <div><dt>{c.brief.where}</dt><dd>{c.brief.whereText}</dd></div>
              <div><dt>{c.brief.forWhom}</dt><dd>{IDEAL[p.slug].filter((id) => id !== "more").map((id) => c.sectors[id]).join(rtl ? "، " : ", ")}</dd></div>
              {p.price?.rows.map((r) => (
                <div key={r.label}><dt>{r.label}</dt><dd>{r.value}</dd></div>
              ))}
            </dl>
            {p.price && <p className={s.tools}>{p.price.note}</p>}
            <nav className={s.related} aria-label={c.brief.related}>
              <p className={s.relatedTitle}>{c.brief.related}</p>
              <ul>
                {p.related.map((r) => (
                  <li key={r.href}><Link href={r.href}>{r.label}</Link></li>
                ))}
              </ul>
              <p className={s.relatedMore}>
                {p.article && <Link href={p.article.href}>{c.brief.article} : {p.article.label}</Link>}
                {p.projects?.map((pr) => (
                  <Link key={pr.href} href={pr.href}>{c.brief.project} : {pr.label}</Link>
                ))}
                {p.sectors?.map((sx) => (
                  <Link key={sx.href} href={sx.href}>{sx.label}</Link>
                ))}
                <Link href="/portfolio">{c.brief.portfolio}</Link>
              </p>
            </nav>
          </div>
          <div data-rv="">
            <h2 className={s.h3}>{c.brief.faqTitle}</h2>
            {p.faq.map((f) => (
              <details key={f.q} className={s.faq}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Closing CTA (same placement and service tracking as before) */}
      <section className={s.final}>
        <div className={s.container}>
          <div className={s.finalCard} data-rv="">
            <div>
              <h2 className={s.finalTitle}>{p.ctaTitle}</h2>
              <p className={s.finalDesc}>{p.ctaDesc}</p>
            </div>
            <div className={s.finalCtas} data-wa-placement="service_cta" data-wa-service={p.slug}>
              <Link href={p.contactHref} className={s.btnBlue}>
                {p.ctaButton}
                <Arrow />
              </Link>
              <a href={p.waUrl} target="_blank" rel="noopener noreferrer" className={s.btnLine}>
                <FaWhatsapp aria-hidden className={s.waIcon} />
                {p.waLabel}
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

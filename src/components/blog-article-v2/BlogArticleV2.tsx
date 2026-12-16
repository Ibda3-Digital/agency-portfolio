import type { ComponentProps, ReactNode } from "react";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { MDXRemote } from "next-mdx-remote/rsc";
import { Link } from "@/i18n/navigation";
import { alexandria, tajawal } from "@/components/home-v2/fonts";
import { postCover, dateLabel, type PostCover } from "@/components/blog-v2/blog-copy";
import { getAllPosts, type BlogPostWithContent } from "@/lib/blog";
import { SAFE_MARKDOWN_OPTIONS, SAFE_MARKDOWN_COMPONENTS } from "@/lib/safe-markdown";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { getService, serviceForArticle, serviceHref } from "@/lib/services-catalog";
import { BA, sectionHeadings, type ArticleLocale } from "./article-copy";
import s from "./article.module.css";

// Blog Article V2 — one template for every article (design-references/blog-article-v2).
// Text, date, reading time, category and cover all come from the article; nothing is invented.

const Chevron = () => (
  <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" className={s.flip}>
    <path d="m4.5 2.5 3.5 3.5-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Cal = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={s.ico}>
    <rect x="3" y="5" width="18" height="16" rx="2" />
    <path d="M16 3v4M8 3v4M3 10h18" />
  </svg>
);
const Clock = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={s.ico}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </svg>
);
const Arrow = () => (
  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={`${s.ico} ${s.flip}`}>
    <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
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

/** Last word in brand blue, as in the reference. */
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

function Cover({ img, alt, sizes, priority, className }: { img: PostCover; alt: string; sizes: string; priority?: boolean; className?: string }) {
  return (
    <span className={className}>
      <Image src={img.src} alt={alt} fill sizes={sizes} preload={priority} fetchPriority={priority ? "high" : undefined} />
    </span>
  );
}

/** A sidebar box on desktop, a collapsible section on mobile (same content, rendered once per layout). */
function Box({ title, mobile, children }: { title: string; mobile?: boolean; children: ReactNode }) {
  if (mobile)
    return (
      <details className={s.fold}>
        <summary>
          <span>{title}</span>
          <Down />
        </summary>
        <div className={s.foldBody}>{children}</div>
      </details>
    );
  return (
    <section className={s.box}>
      <h2 className={s.boxTitle}>{title}</h2>
      {children}
    </section>
  );
}

export default async function BlogArticleV2({ post, locale }: { post: BlogPostWithContent; locale: string }) {
  const t = await getTranslations({ locale, namespace: "Blog" });
  const nav = await getTranslations({ locale, namespace: "Nav" });
  const h = await getTranslations({ locale, namespace: "HomeV2" });
  const wa = await getTranslations({ locale, namespace: "WhatsApp" });
  const cs = await getTranslations({ locale, namespace: "CaseStudy" });
  const sv = await getTranslations({ locale, namespace: "Services" });
  const svcId = serviceForArticle(post.slug);
  const loc = (["fr", "en", "ar"].includes(locale) ? locale : "fr") as ArticleLocale;
  const c = BA[loc];
  const rtl = loc === "ar";

  const all = await getAllPosts(locale);
  const recent = all.filter((p) => p.slug !== post.slug).slice(0, 3);
  const counts = new Map<string, number>();
  for (const p of all) if (p.category) counts.set(p.category, (counts.get(p.category) ?? 0) + 1);

  // The table of contents links to the article's ## headings, numbered in reading order.
  const toc = sectionHeadings(post.content);
  let n = 0;
  const Heading = (props: ComponentProps<"h2">) => <h2 {...props} id={`section-${++n}`} />;
  const date = dateLabel(post.date, locale);
  const cover = postCover(post, Math.max(0, all.findIndex((p) => p.slug === post.slug)));

  const tocList = (
    <ol className={s.toc}>
      {toc.map((x, i) => (
        <li key={i}>
          <a href={`#section-${i + 1}`}>
            <span className={s.tocNum} dir="ltr">{i + 1}.</span>
            <span>{x}</span>
          </a>
        </li>
      ))}
    </ol>
  );
  const recentList = (
    <ul className={s.recent}>
      {recent.map((p, i) => (
        <li key={p.slug}>
          <Link href={`/blog/${p.slug}`}>
            <Cover img={postCover(p, i)} alt="" sizes="96px" className={s.thumb} />
            <span>
              <span className={s.recentTitle}>{p.title}</span>
              <span className={s.recentDate}><Cal /><time dateTime={p.date}>{dateLabel(p.date, locale)}</time></span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
  const catList = (
    <ul className={s.cats}>
      {[...counts].map(([name, count]) => (
        <li key={name} className={name === post.category ? s.catOn : undefined}>
          <span>{name}</span>
          <span className={s.count} dir="ltr">{count}</span>
        </li>
      ))}
    </ul>
  );

  return (
    <div dir={rtl ? "rtl" : "ltr"} lang={loc} className={`${s.root} ${alexandria.variable} ${tajawal.variable}`} data-ba-cine="">
      {/* Hero: navy, copy on the start side, the article cover on the end side */}
      <section className={s.hero} aria-labelledby="ba-title">
        <div className={`${s.wrap} ${s.heroGrid}`}>
          <div className={s.heroCopy}>
            <nav aria-label={c.breadcrumb} className={s.crumbs} data-ba-crumbs="">
              <ol>
                <li><Link href="/">{nav("home")}</Link></li>
                <li aria-hidden="true"><Chevron /></li>
                <li><Link href="/blog">{nav("blog")}</Link></li>
                <li aria-hidden="true"><Chevron /></li>
                <li><span aria-current="page">{post.title}</span></li>
              </ol>
            </nav>
            {post.category && <p className={s.cat}>{post.category}</p>}
            <h1 id="ba-title" className={s.h1}><Accent text={post.title} /></h1>
            {post.excerpt && <p className={s.lead}>{post.excerpt}</p>}
            <div className={s.meta}>
              <span className={s.author}>
                <Image src="/logo-ibda3-blue.png" alt="" width={32} height={32} className={s.avatar} />
                {post.author}
              </span>
              {post.date && (
                <span>
                  <Cal />
                  <span className={s.srOnly}>{c.published} </span>
                  <time dateTime={post.date}>{date}</time>
                </span>
              )}
              <span><Clock />{post.readTime} {t("min_read")}</span>
            </div>
          </div>
          <Cover img={cover} alt={post.title} sizes="(max-width: 960px) 100vw, 620px" priority className={s.heroCover} />
        </div>
      </section>

      {/* Reading layout: article + desktop sidebar; on mobile the contents come first, folded */}
      <div className={`${s.wrap} ${s.layout}`}>
        <div className={s.main}>
          {toc.length > 1 && (
            <div className={s.mobileOnly}>
              <Box title={c.toc} mobile>{tocList}</Box>
            </div>
          )}
          <article className={`prose-blog ${s.body}`}>
            <MDXRemote source={post.content} options={SAFE_MARKDOWN_OPTIONS} components={{ ...SAFE_MARKDOWN_COMPONENTS, h2: Heading }} />
            {svcId && (
              <p>
                {c.service}{locale === "fr" ? " : " : ": "}
                <Link href={serviceHref(svcId)}>{sv(`${getService(svcId).msg}_title`)}</Link>
              </p>
            )}
          </article>
          {(recent.length > 0 || counts.size > 0) && (
            <div className={`${s.mobileOnly} ${s.folds}`}>
              {recent.length > 0 && <Box title={c.recent} mobile>{recentList}</Box>}
              {counts.size > 0 && <Box title={c.categories} mobile>{catList}</Box>}
            </div>
          )}
        </div>
        <aside className={s.side}>
          {toc.length > 1 && <Box title={c.toc}>{tocList}</Box>}
          {recent.length > 0 && <Box title={c.recent}>{recentList}</Box>}
          {counts.size > 0 && <Box title={c.categories}>{catList}</Box>}
        </aside>
      </div>

      {/* Closing CTA: quote + WhatsApp */}
      <section className={s.final}>
        <div className={s.wrap}>
          <div className={s.finalCard}>
            <div>
              <h2 className={s.finalTitle}>{t("cta_title").replace(/ ([?!:;])/g, " $1")}</h2>
              <p className={s.finalDesc}>{t("cta_desc")}</p>
            </div>
            <div className={s.finalCtas}>
              <Link href="/contact" className={s.btnBlue}>
                {nav("cta")}
                <Arrow />
              </Link>
              <a className={s.btnLine} href={buildWhatsAppUrl(wa("prefill_general"))} target="_blank" rel="noopener noreferrer" data-wa-placement="blog_cta">
                {ICON_WA}
                <span>{h("cta_wa")}</span>
                <span className={s.srOnly}>{cs("new_tab")}</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

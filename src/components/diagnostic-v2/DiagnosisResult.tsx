"use client";

import { useEffect, useState } from "react";
import { FaWhatsapp } from "react-icons/fa";
import { Link } from "@/i18n/navigation";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import type { PublicResult } from "@/lib/website-diagnosis-job";
import type { DxLocale } from "./diagnostic-copy";
import { RX } from "./result-copy";
import s from "@/components/service-detail-v2/service-detail.module.css";
import r from "./result.module.css";
import type { FieldMetric } from "@/lib/website-performance";

const POLL_MS = 3000;
const MAX_POLLS = 40; // ~2 minutes, then the "taking longer" note (the job keeps going server-side)

type Load = { kind: "loading" } | { kind: "not_found" } | { kind: "error" } | { kind: "ok"; data: PublicResult };

/** Polls the visitor's result while the automatic diagnosis runs. Shows only what was measured. */
export default function DiagnosisResult({ token, locale }: { token: string; locale: DxLocale }) {
  const c = RX[locale];
  const [load, setLoad] = useState<Load>({ kind: "loading" });
  const [polls, setPolls] = useState(0);

  useEffect(() => {
    let stop = false;
    let timer: ReturnType<typeof setTimeout>;
    let n = 0;
    const tick = async () => {
      n++;
      setPolls(n);
      let next: Load = { kind: "error" };
      try {
        const res = await fetch(`/api/diagnosis/${encodeURIComponent(token)}`, { cache: "no-store" });
        next = res.status === 404 ? { kind: "not_found" } : res.ok ? { kind: "ok", data: (await res.json()) as PublicResult } : { kind: "error" };
      } catch {
        next = { kind: "error" };
      }
      if (stop) return;
      setLoad((prev) => (next.kind === "error" && prev.kind === "ok" ? prev : next));
      const again = next.kind === "error" || (next.kind === "ok" && (next.data.state === "pending" || next.data.perf?.status === "pending"));
      if (again && n < MAX_POLLS) timer = setTimeout(tick, POLL_MS);
    };
    tick();
    return () => {
      stop = true;
      clearTimeout(timer);
    };
  }, [token]);

  const data = load.kind === "ok" ? load.data : null;
  const host = data?.siteHost ?? "";
  const waUrl = buildWhatsAppUrl(host ? c.waPrefill(host) : undefined);
  const colon = locale === "fr" ? " : " : ": ";
  const date = data?.analysedAt ? new Intl.DateTimeFormat(locale === "ar" ? "ar-MA" : locale, { dateStyle: "long" }).format(new Date(data.analysedAt)) : null;

  let body: React.ReactNode;
  if (load.kind === "loading" || (data?.state === "pending")) {
    const slow = polls >= MAX_POLLS;
    body = (
      <div className={r.card} role="status" aria-live="polite">
        {!slow && <span className={r.spinner} aria-hidden />}
        <h2 className={r.h2}>{c.pendingTitle}</h2>
        <p className={r.text}>{slow ? c.pendingSlow : c.pendingText}</p>
      </div>
    );
  } else if (load.kind === "not_found" || load.kind === "error") {
    body = (
      <div className={r.card} role="status">
        <h2 className={r.h2}>{load.kind === "not_found" ? c.notFoundTitle : c.failedTitle}</h2>
        <p className={r.text}>{load.kind === "not_found" ? c.notFoundText : c.failedText}</p>
        <Link href="/diagnostic-gratuit" className={s.btnBlue}>{RX[locale].eyebrow}</Link>
      </div>
    );
  } else if (data && data.state !== "analysed") {
    const [title, text] =
      data.state === "insufficient" ? [c.insufficientTitle, c.insufficientText]
      : data.state === "unreadable"
        ? [c.unreadableTitle, data.auditOutcome === "OFFSITE_REDIRECT" ? c.offsiteText(data.redirectHost) : (c.unreadableText[data.auditOutcome ?? ""] ?? c.unreadableText.default)]
      : data.state === "failed" ? [c.failedTitle, c.failedText]
      : [c.manualTitle, c.manualText];
    body = (
      <>
        <div className={r.card} role="status">
          {host && <p className={r.host}>{host}</p>}
          <h2 className={r.h2}>{title}</h2>
          <p className={r.text}>{text}</p>
          {data.coverage && <p className={r.muted}>{c.coverage(data.coverage.known, data.coverage.total)}</p>}
        </div>
        {data.perf && <Perf perf={data.perf} locale={locale} />}
        {data.checks.length > 0 && <Checks data={data} locale={locale} />}
      </>
    );
  } else if (data) {
    const score = data.score ?? 0;
    const tone = score >= 80 ? r.good : score >= 50 ? r.warn : r.bad;
    const partial = data.quality === "partial";
    body = (
      <>
        <div className={`${r.card} ${r.scoreCard}`}>
          <div className={`${r.ring} ${tone}`} style={{ "--p": score } as React.CSSProperties} role="img" aria-label={`${partial ? `${c.quality.badge} · ` : ""}${c.scoreLabel}: ${score}/100`}>
            <span className={r.ringValue}>{score}<small>/100</small></span>
          </div>
          <div>
            <p className={r.host}>{host}</p>
            <h2 className={r.h2}>{c.scoreLabel}</h2>
            {partial && <p className={r.partialBadge}>{c.quality.badge}</p>}
            {data.coverage && <p className={r.coverage}>{c.coverage(data.coverage.known, data.coverage.total)}</p>}
            {partial && data.coverage && <p className={r.text}>{c.quality.partial(data.coverage.known, data.coverage.total)}</p>}
            {data.quality === "complete" && <p className={r.muted}>{c.quality.complete}</p>}
            {data.scoringVersion < 2 && <p className={r.muted}>{c.legacyNote}</p>}
            <p className={r.muted}>{c.scoreNote}</p>
            {date && <p className={r.muted}>{c.analysedOn(date)}</p>}
          </div>
        </div>
        {data.perf && <Perf perf={data.perf} locale={locale} />}
        <section className={r.block} aria-labelledby="rx-top">
          <h2 id="rx-top" className={r.h2}>{c.topTitle(data.findings.length)}</h2>
          {data.findings.length === 0 ? (
            <p className={r.text}>{c.noIssues}</p>
          ) : (
            <ol className={r.findings}>
              {data.findings.map((f, i) => {
                const k = c.checks[f.id];
                if (!k) return null;
                return (
                  <li key={f.id} className={r.finding}>
                    <div className={r.findingHead}>
                      <span className={r.num}>{String(i + 1).padStart(2, "0")}</span>
                      <h3 className={r.h3}>{k.label}</h3>
                      <span className={`${r.sev} ${r[`sev_${f.severity}`] ?? ""}`}>{c.severity[f.severity as keyof typeof c.severity] ?? f.severity}</span>
                    </div>
                    <p className={r.text}><strong>{c.impact}{colon}</strong>{k.impact}</p>
                    <p className={r.text}><strong>{c.action}{colon}</strong>{k.action}</p>
                  </li>
                );
              })}
            </ol>
          )}
        </section>
        <Checks data={data} locale={locale} />
      </>
    );
  }

  return (
    <section className={r.section}>
      <div className={`${s.container} ${r.inner}`}>
        {body}
        <p className={r.limits}>{c.limits}</p>
        <div className={r.cta}>
          <div>
            <h2 className={r.h2}>{c.ctaTitle}</h2>
            <p className={r.text}>{c.ctaText}</p>
          </div>
          <div className={r.ctaBtns} data-wa-placement="diagnostic_result">
            <Link href="/contact" className={s.btnBlue}>{c.ctaConsult}</Link>
            <a href={waUrl} target="_blank" rel="noopener noreferrer" className={`${s.btnLine} ${r.btnLine}`}>
              <FaWhatsapp aria-hidden className={s.waIcon} />
              {c.ctaWa}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

function Checks({ data, locale }: { data: PublicResult; locale: DxLocale }) {
  const c = RX[locale];
  return (
    <section className={r.block} aria-labelledby="rx-checks">
      <h2 id="rx-checks" className={r.h2}>{c.checksTitle}</h2>
      <ul className={r.checks}>
        {data.checks.map((x) => (
          <li key={x.id} className={r.check}>
            <span>
              {c.checks[x.id]?.label ?? x.id}
              {x.kind === "heuristic" && <span className={r.tag}>{c.tags.heuristic}</span>}
              {!x.scored && <span className={r.tag}>{c.tags.info}</span>}
            </span>
            <span className={`${r.chip} ${r[`chip_${x.na ? "unknown" : x.status}`]}`}>{x.na ? c.tags.na : c.status[x.status]}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

// Core Web Vitals thresholds (PageSpeed Insights): good ≤ first, poor > second.
const LIMITS = { lcp: [2500, 4000], inp: [200, 500], cls: [0.1, 0.25] } as const;
const ms = (v: number | null, locale: DxLocale) => (v === null ? "—" : v >= 1000 ? `${(v / 1000).toLocaleString(locale === "ar" ? "ar-MA" : locale, { maximumFractionDigits: 1 })} s` : `${Math.round(v)} ms`);
const cls = (v: number | null) => (v === null ? "—" : (Math.round(v * 1000) / 1000).toString());

/** Mobile performance, apart from the structure score: lab (Lighthouse) and field (CrUX). Numbers only when measured. */
function Perf({ perf, locale }: { perf: NonNullable<PublicResult["perf"]>; locale: DxLocale }) {
  const p = RX[locale].perf;
  if (perf.status !== "done" || !perf.data) {
    const text = perf.status === "pending" ? p.pending : perf.status === "unavailable" ? p.unavailable : p.failed;
    return (
      <div className={r.card} role="status" aria-live="polite">
        <h2 className={r.h3}>{p.labTitle}</h2>
        <p className={r.text}>{text}</p>
        <p className={r.muted}>{p.separate}</p>
      </div>
    );
  }
  const { lab, field } = perf.data;
  const tone = lab.score >= 90 ? r.good : lab.score >= 50 ? r.warn : r.bad;
  const row = (k: keyof typeof LIMITS, m: FieldMetric | null) => {
    if (!m) return null;
    const cat = m.p75 <= LIMITS[k][0] ? "good" : m.p75 <= LIMITS[k][1] ? "ni" : "poor";
    return (
      <li key={k} className={r.metric}>
        <span>{p.m[k]}</span>
        <strong>{k === "cls" ? cls(m.p75) : ms(m.p75, locale)}</strong>
        <span className={`${r.sev} ${r[`cat_${cat}`]}`}>{p.cat[cat]}</span>
      </li>
    );
  };
  return (
    <div className={r.perfGrid}>
      <section className={r.card} aria-labelledby="rx-lab">
        <h2 id="rx-lab" className={r.h3}>{p.labTitle}</h2>
        <p className={`${r.perfScore} ${tone}`} aria-label={`${p.score}: ${lab.score}/100`}>{lab.score}<small>/100</small></p>
        <ul className={r.metrics}>
          <li className={r.metric}><span>{p.m.lcp}</span><strong>{ms(lab.lcpMs, locale)}</strong></li>
          <li className={r.metric}><span>{p.m.cls}</span><strong>{cls(lab.cls)}</strong></li>
          <li className={r.metric}><span>{p.m.tbt}</span><strong>{ms(lab.tbtMs, locale)}</strong></li>
          <li className={r.metric}><span>{p.m.fcp}</span><strong>{ms(lab.fcpMs, locale)}</strong></li>
        </ul>
        <p className={r.muted}>{p.separate}</p>
        <p className={r.muted}>{p.source}{lab.lighthouseVersion ? ` Lighthouse ${lab.lighthouseVersion}.` : ""}</p>
      </section>
      <section className={r.card} aria-labelledby="rx-field">
        <h2 id="rx-field" className={r.h3}>{p.fieldTitle}</h2>
        {field.status === "ok" ? (
          <>
            {field.scope === "origin" && <p className={r.partialBadge}>{p.origin}</p>}
            <ul className={r.metrics}>{[row("lcp", field.lcp), row("inp", field.inp), row("cls", field.cls)]}</ul>
            {field.period && <p className={r.muted}>{p.until(new Intl.DateTimeFormat(locale === "ar" ? "ar-MA" : locale, { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${field.period}T00:00:00Z`)))}</p>}
          </>
        ) : (
          <p className={r.text}>{field.status === "insufficient" ? p.insufficient : p.unavailable}</p>
        )}
        <p className={r.muted}>{p.fieldSource}</p>
      </section>
    </div>
  );
}

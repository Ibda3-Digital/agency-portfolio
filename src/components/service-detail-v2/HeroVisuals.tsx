import { Bell, Check, ShieldCheck, RefreshCw, DatabaseBackup, Activity, House, CalendarDays, User, Search, TriangleAlert, Inbox, MessageCircle } from "lucide-react";
import type { Visuals } from "./service-detail-copy";
import s from "./service-detail.module.css";

// Hero interfaces for mobile / SEO / maintenance / repair: HTML + CSS only, generic and labelled illustrative
// (no client names, no real figures). Decorative: the parent is aria-hidden.

const Tag = ({ v }: { v: Visuals }) => <span className={s.sample}>{v.sample}</span>;

function Window({ v, title, children }: { v: Visuals; title: string; children: React.ReactNode }) {
  return (
    <div className={s.win}>
      <div className={s.winBar}>
        <span className={s.dots}><i /><i /><i /></span>
        <span className={s.url} dir="ltr">{v.site}</span>
      </div>
      <div className={s.winBody}>
        <div className={s.winHead}>
          <strong>{title}</strong>
          <Tag v={v} />
        </div>
        {children}
      </div>
    </div>
  );
}

export function PhoneVisual({ v }: { v: Visuals }) {
  const p = v.phone;
  const tabIcons = [House, CalendarDays, User];
  return (
    <div className={s.phoneStage}>
      <div className={s.phone}>
        <div className={s.phoneScreen}>
          <div className={s.island} />
          <div className={s.status} dir="ltr"><span>9:41</span><span className={s.statusIcons}><i /><i /><i /></span></div>
          <div className={s.app}>
            <p className={s.appHello}>{p.hello}</p>
            <p className={s.appTitle}>{p.app}</p>
            <div className={s.appCard}>
              <span>{p.pick}</span>
              <div className={s.days}>
                {p.days.map((d, i) => (
                  <span key={d} className={i === 2 ? s.dayOn : undefined}>{d}</span>
                ))}
              </div>
            </div>
            <div className={s.slots} dir="ltr">
              {p.slots.map((t, i) => (
                <span key={t} className={i === 1 ? s.slotOn : undefined}>{t}</span>
              ))}
            </div>
            <div className={s.appRow}><User aria-hidden />{p.guests}</div>
            <span className={s.appCta}>{p.cta}</span>
          </div>
          <div className={s.tabs}>
            {p.tabs.map((t, i) => {
              const I = tabIcons[i];
              return <span key={t} className={i === 1 ? s.tabOn : undefined}><I aria-hidden />{t}</span>;
            })}
          </div>
        </div>
      </div>
      <div className={s.notif}>
        <span className={s.notifIcon}><Bell aria-hidden /></span>
        <span><strong>{p.app}</strong> · {p.notifTime}<br />{p.notif}</span>
      </div>
      <Tag v={v} />
    </div>
  );
}

// Illustrative curves (viewBox 0..300 x 0..110), not data.
const IMPR = "M0,92 C30,88 45,80 70,82 S115,66 140,64 S190,48 215,44 S265,26 300,20";
const CLICKS = "M0,102 C35,100 55,96 80,97 S125,88 150,86 S200,76 225,72 S270,62 300,58";

export function SeoVisual({ v }: { v: Visuals }) {
  const c = v.seo;
  return (
    <Window v={v} title={c.title}>
      <div className={s.legend}>
        <span><i className={s.lgA} />{c.impressions}</span>
        <span><i className={s.lgB} />{c.clicks}</span>
        <em>{c.range}</em>
      </div>
      <svg className={s.chart} viewBox="0 0 300 110" preserveAspectRatio="none">
        {[22, 50, 78].map((y) => <line key={y} x1="0" x2="300" y1={y} y2={y} />)}
        <path d={`${IMPR} L300,110 L0,110 Z`} className={s.area} />
        <path d={IMPR} className={s.lineA} />
        <path d={CLICKS} className={s.lineB} />
      </svg>
      <div className={s.cols}>
        <div>
          <p className={s.mini}>{c.queries}</p>
          {c.q.map((q, i) => (
            <div key={q} className={s.query}>
              <Search aria-hidden />
              <span>{q}</span>
              <b style={{ inlineSize: `${64 - i * 16}%` }} />
            </div>
          ))}
        </div>
        <div>
          <p className={s.mini}>{c.vitals}</p>
          {["LCP", "INP", "CLS"].map((m) => (
            <div key={m} className={s.vital}><span dir="ltr">{m}</span><em>{c.good}</em></div>
          ))}
        </div>
      </div>
    </Window>
  );
}

export function MonitorVisual({ v }: { v: Visuals }) {
  const c = v.monitor;
  const icons = [Activity, ShieldCheck, DatabaseBackup, RefreshCw];
  return (
    <div className={s.stack}>
      <Window v={v} title={c.title}>
        <p className={s.online}><i />{c.status}</p>
        <div className={s.rows}>
          {c.rows.map(([k, val], i) => {
            const I = icons[i];
            return (
              <div key={k} className={s.row}>
                <I aria-hidden /><span>{k}</span><em><Check aria-hidden />{val}</em>
              </div>
            );
          })}
        </div>
        <p className={s.mini}>{c.uptime}</p>
        <div className={s.uptime} dir="ltr">
          {Array.from({ length: 30 }, (_, i) => <i key={i} />)}
        </div>
        <p className={s.mini}>{c.response}</p>
        <svg className={s.spark} viewBox="0 0 300 40" preserveAspectRatio="none">
          <path d="M0,24 L20,22 L40,26 L60,21 L80,23 L100,19 L120,22 L140,20 L160,24 L180,18 L200,21 L220,20 L240,23 L260,19 L280,21 L300,20" />
        </svg>
      </Window>
      <div className={s.toast}><span className={s.toastOk}><Check aria-hidden /></span>{c.alert}</div>
    </div>
  );
}

const LEVEL = [s.lvCrit, s.lvHigh, s.lvMid, s.lvLow];

/** AI & automation hero: one illustrative enquiry flow (same window, rows and toast as MonitorVisual). */
export function AutoVisual({ v }: { v: Visuals }) {
  const c = v.auto;
  const icons = [Inbox, MessageCircle, RefreshCw, Bell];
  return (
    <div className={s.stack}>
      <Window v={v} title={c.title}>
        <p className={s.online}><i />{c.status}</p>
        <div className={s.rows}>
          {c.rows.map(([k, val], i) => {
            const I = icons[i];
            return (
              <div key={k} className={s.row}>
                <I aria-hidden /><span>{k}</span><em><Check aria-hidden />{val}</em>
              </div>
            );
          })}
        </div>
      </Window>
      <div className={s.toast}><span className={s.toastOk}><Check aria-hidden /></span>{c.toast}</div>
    </div>
  );
}

export function DiagVisual({ v }: { v: Visuals }) {
  const c = v.diag;
  return (
    <Window v={v} title={c.title}>
      <div className={s.scan}><span>{c.done}</span><b /></div>
      <div className={s.issues}>
        {c.issues.map(([label, lv]) => {
          const n = Number(lv);
          return (
            <div key={label} className={s.issue}>
              <TriangleAlert aria-hidden className={LEVEL[n]} />
              <span>{label}</span>
              <em className={LEVEL[n]}>{c.levels[n]}</em>
            </div>
          );
        })}
      </div>
      <p className={s.diagFoot}><Check aria-hidden />{c.footer}</p>
    </Window>
  );
}

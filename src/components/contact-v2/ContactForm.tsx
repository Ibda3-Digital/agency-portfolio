"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import emailjs from "@emailjs/browser";
import { getService, type ServiceId } from "@/lib/services-catalog";
import type { Outcome } from "@/lib/contact-outcome";
import { EMAIL_RE, PHONE_RE, submitInquiry } from "@/lib/contact-submit";
import { trackEvent } from "@/lib/analytics";
import { BUDGET_IDS, CONTACT, GOAL_IDS, TYPE_IDS, TYPE_OF_SERVICE, type BudgetId, type ContactLocale, type GoalId, type TypeId } from "./contact-copy";
import s from "./contact.module.css";

// Three-step configurator. Steps 1–2 are buttons (radio / checkbox roles), so the only named
// fields stay the EmailJS template params: subject and message are hidden inputs composed from
// the choices, and emailjs.sendForm / submitInquiry receive exactly what the old form sent.
// All steps stay mounted (only hidden), so typed values survive Back / Continue.
type FieldName = "fullName" | "email" | "phone" | "description";
type FieldErrors = Partial<Record<FieldName, string>>;
const FIELDS: FieldName[] = ["fullName", "email", "phone", "description"];
const MAX = 500;

const sv = { fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const I = (d: ReactNode) => <svg viewBox="0 0 24 24" {...sv} aria-hidden="true">{d}</svg>;
const TYPE_ICON: Record<TypeId, ReactNode> = {
  site: I(<><rect x="3" y="4.5" width="18" height="15" rx="2" /><path d="M3 9h18M6.5 6.8h.01M9 6.8h.01" /></>),
  app: I(<><rect x="7" y="2.5" width="10" height="19" rx="2.2" /><path d="M11.5 18.5h1" /></>),
  ecommerce: I(<><path d="M2.5 3.5h2.6l2.3 11h11l2-8H6.3" /><circle cx="9" cy="19.5" r="1.3" /><circle cx="17" cy="19.5" r="1.3" /></>),
  ai: I(<><path d="M10 3.5 11.4 8l4.6 1.5-4.6 1.4L10 15.5 8.6 11 4 9.5 8.6 8 10 3.5Z" /><path d="M17.5 13.5l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7.7-2Z" /></>),
  automation: I(<><path d="M12 3 3 8l9 5 9-5-9-5Z" /><path d="m3 12.5 9 5 9-5M3 17l9 5 9-5" /></>),
  other: I(<><circle cx="12" cy="12" r="9" /><path d="M8 12h.01M12 12h.01M16 12h.01" strokeWidth="2.4" /></>),
};
const GOAL_ICON: Record<GoalId, ReactNode> = {
  clients: I(<><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /><path d="M12 12l7-7M16 4.5h3.5V8" /></>),
  sales: I(<path d="M5 20v-6M12 20V9M19 20V4" strokeWidth="3" />),
  automate: I(<path d="M13 2 4.5 13.5H12L11 22l8.5-11.5H12L13 2Z" />),
  improve: I(<><path d="M20 11a8 8 0 0 0-14.5-4.5L4 8M4 3.5V8h4.5" /><path d="M4 13a8 8 0 0 0 14.5 4.5L20 16m0 4.5V16h-4.5" /></>),
};
const FIELD_ICON: Record<FieldName, ReactNode> = {
  fullName: I(<><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>),
  email: I(<><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3.5 6 8.5 7 8.5-7" /></>),
  phone: I(<path d="M5 3.5h3.5l1.5 4.5-2.2 1.4a11 11 0 0 0 5.8 5.8l1.4-2.2 4.5 1.5V18a2 2 0 0 1-2 2A16 16 0 0 1 3 5.5a2 2 0 0 1 2-2Z" />),
  description: I(<path d="M4 18.5 5.3 15A8 8 0 1 1 8.5 18L4 18.5Z" />),
};
const CHECK = I(<path d="M5 12.5l4.5 4.5L19 7.5" strokeWidth="2.6" />);
const ARROW = <svg viewBox="0 0 16 16" {...sv} className={s.arrow} aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" /></svg>;
const SEND = I(<path d="M21 3 10.5 13.5M21 3l-6.5 18-4-7.5L3 9.5 21 3Z" />);
const SHIELD = I(<><path d="M12 3 4.5 6v5.5c0 4.5 3.2 8.4 7.5 9.5 4.3-1.1 7.5-5 7.5-9.5V6L12 3Z" /><path d="m9 12 2 2 4-4" /></>);
const ERR_ICON = (
  <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
    <path fillRule="evenodd" d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm.75-11.25a.75.75 0 0 0-1.5 0v4a.75.75 0 0 0 1.5 0v-4ZM10 14.5a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" clipRule="evenodd" />
  </svg>
);

export default function ContactForm({ waUrl, initialService = null }: { waUrl: string; initialService?: ServiceId | null }) {
  const t = useTranslations("Contact");
  const svT = useTranslations("Services");
  const v = useTranslations("Validation");
  const h = useTranslations("HomeV2");
  const locale = useLocale();
  const c = CONTACT[locale as ContactLocale] ?? CONTACT.fr;
  const formRef = useRef<HTMLFormElement>(null);
  const headRefs = useRef<(HTMLHeadingElement | null)[]>([]);
  const doneRef = useRef<HTMLHeadingElement>(null);
  const alertRef = useRef<HTMLDivElement>(null);
  const moved = useRef(false);

  const [step, setStep] = useState(1);
  const [type, setType] = useState<TypeId | null>(initialService ? TYPE_OF_SERVICE[initialService] : null);
  const [goals, setGoals] = useState<GoalId[]>([]);
  const [budget, setBudget] = useState<BudgetId | null>(null);
  const [stepError, setStepError] = useState<string | null>(null);
  const [desc, setDesc] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>({});

  useEffect(() => {
    if (status === "success") doneRef.current?.focus();
    if (status === "error") alertRef.current?.focus();
  }, [status]);
  useEffect(() => {
    // Focus the new question after Back / Continue (not on first load).
    if (moved.current) headRefs.current[step - 1]?.focus();
  }, [step]);

  // A service link keeps its precise service as the subject while its project type stays selected.
  const keepService = initialService !== null && type === TYPE_OF_SERVICE[initialService];
  const subject = !type ? "" : keepService ? svT(`${getService(initialService!).msg}_title`) : c.types[type].title;
  const summary = [
    type && `— ${c.msgType} : ${c.types[type].title}`,
    goals.length && `— ${c.msgGoals} : ${goals.map((g) => `${c.goals[g].title} ${c.goals[g].sub}`).join(", ")}`,
    budget && `— ${c.msgBudget} : ${c.budgets[budget]}`,
  ].filter(Boolean);
  const message = summary.length ? `${desc.trim()}\n\n${summary.join("\n")}` : desc.trim();

  function validateField(name: FieldName, value: string): string | undefined {
    switch (name) {
      case "fullName":
        if (!value.trim()) return v("name_required");
        if (value.trim().length < 2) return v("name_min");
        return undefined;
      case "email":
        if (!value.trim()) return v("email_required");
        if (!EMAIL_RE.test(value)) return v("email_invalid");
        return undefined;
      case "phone":
        if (value.trim() && !PHONE_RE.test(value)) return v("phone_invalid");
        return undefined;
      case "description":
        if (!value.trim()) return v("message_required");
        if (value.trim().length < 10) return v("message_min");
        return undefined;
    }
  }

  function handleBlur(e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const name = e.target.dataset.field as FieldName;
    setTouched((p) => ({ ...p, [name]: true }));
    setErrors((p) => ({ ...p, [name]: validateField(name, e.target.value) }));
  }
  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const name = e.target.dataset.field as FieldName;
    if (name === "description") setDesc(e.target.value);
    if (touched[name]) setErrors((p) => ({ ...p, [name]: validateField(name, e.target.value) }));
  }

  function go(next: number) {
    if (next > step) {
      if (step === 1 && !type) return setStepError(c.typeRequired);
      if (step === 2 && !goals.length) return setStepError(c.goalRequired);
    }
    setStepError(null);
    moved.current = true;
    setStep(next);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = formRef.current;
    if (!form || status === "sending") return;
    if (step < 3) return go(step + 1); // Enter on steps 1–2 means Continue

    // Bot trap filled. Chrome autofill can fill it too, so never fake a success: clear it, show the error, let a retry go through.
    const trap = form.elements.namedItem("cf_hp_7q") as HTMLInputElement | null;
    if (trap?.value) {
      trap.value = "";
      setOutcome("error");
      setStatus("error");
      return;
    }

    const next: FieldErrors = {};
    let first: FieldName | null = null;
    for (const f of FIELDS) {
      const el = form.querySelector<HTMLInputElement | HTMLTextAreaElement>(`[data-field="${f}"]`);
      const err = validateField(f, el?.value ?? "");
      if (err) {
        next[f] = err;
        first ??= f;
      }
    }
    setErrors(next);
    setTouched(Object.fromEntries(FIELDS.map((f) => [f, true])));
    if (first) {
      form.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus();
      return;
    }

    setStatus("sending");
    const data = new FormData(form);
    const { outcome: result, track } = await submitInquiry(
      {
        fullName: String(data.get("fullName") ?? ""),
        email: String(data.get("email") ?? ""),
        phone: String(data.get("phone") ?? "") || undefined,
        subject: String(data.get("subject") ?? ""),
        message: String(data.get("message") ?? ""),
      },
      (cfg) => emailjs.sendForm(cfg.serviceId, cfg.templateId, form, { publicKey: cfg.publicKey }),
    );
    if (track) {
      trackEvent("generate_lead", { method: "contact_form", service: keepService ? initialService! : (type ?? "other"), locale, page_type: "contact" });
    }
    setOutcome(result);
    if (result === "success" || result === "email_only") {
      setStatus("success");
      form.reset();
      setDesc("");
      setGoals([]);
      setBudget(null);
      setStep(1);
      moved.current = false;
      setErrors({});
      setTouched({});
    } else {
      // Keep everything so the visitor can retry or switch to WhatsApp.
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div className={s.done} role="status">
        <span className={s.doneIcon}>{CHECK}</span>
        <h2 className={s.q} tabIndex={-1} ref={doneRef}>{t("form_success")}</h2>
        {outcome === "email_only" && (
          <p className={s.doneNote}>
            {t("form_success_email_only")}{" "}
            <a href={waUrl} target="_blank" rel="noopener noreferrer" data-wa-placement="contact_form_notice">{h("cta_wa")}</a>
          </p>
        )}
        <button type="button" className={s.btnGhost} onClick={() => { setOutcome(null); setStatus("idle"); }}>
          {t("form_send_another")}
        </button>
      </div>
    );
  }

  const invalid = (n: FieldName) => Boolean(touched[n] && errors[n]);
  const errorText = (n: FieldName) => (
    <p className={s.err} id={`${n}-err`} aria-live="polite">
      {invalid(n) && <>{ERR_ICON}<span>{errors[n]}</span></>}
    </p>
  );
  const field = (n: FieldName, label: string, el: ReactNode) => (
    <div className={`${s.field} ${n === "description" ? s.fieldArea : ""}`}>
      <div className={s.box}>
        <span className={s.fIcon}>{FIELD_ICON[n]}</span>
        <label htmlFor={`cf-${n}`} className={s.sr}>{label}</label>
        {el}
      </div>
      {errorText(n)}
    </div>
  );
  const fp = (n: FieldName, label: string, required: boolean) => ({
    id: `cf-${n}`,
    "data-field": n,
    className: s.ctl,
    placeholder: `${label}${required ? " *" : ""}`,
    onBlur: handleBlur,
    onChange: handleChange,
    "aria-required": required || undefined,
    "aria-invalid": invalid(n) || undefined,
    "aria-describedby": `${n}-err`,
  });
  const progress = (
    <div className={s.progress}>
      <span className={s.stepLabel} aria-live="polite">{c.step(step)}</span>
      <span className={s.track} aria-hidden="true"><span className={s.fill} style={{ width: `${(step / 3) * 100}%` }} /></span>
    </div>
  );
  const head = (n: number, text: string, id?: string) => (
    <h2 className={s.q} id={id} tabIndex={-1} ref={(el) => { headRefs.current[n - 1] = el; }}>{text}</h2>
  );

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className={s.form} data-step={step}>
      <div aria-hidden="true" className={s.hp}>
        <input type="text" name="cf_hp_7q" tabIndex={-1} autoComplete="off" readOnly />
      </div>
      <input type="hidden" name="subject" value={subject} />
      <input type="hidden" name="message" value={message} />

      <div className={s.progressTop}>{progress}</div>

      {status === "error" && (
        <div className={s.alert} role="alert" tabIndex={-1} ref={alertRef}>
          {ERR_ICON}
          <span>
            {outcome === "rate_limited" ? t("form_error_rate_limited") : t("form_error")}{" "}
            <a href={waUrl} target="_blank" rel="noopener noreferrer" data-wa-placement="contact_form_error">WhatsApp</a>
          </span>
        </div>
      )}

      <div className={s.stepBody} hidden={step !== 1}>
        {head(1, c.q1, "cf-q1")}
        <div className={s.types} role="radiogroup" aria-labelledby="cf-q1">
          {TYPE_IDS.map((id) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={type === id}
              data-type={id}
              className={s.opt}
              onClick={() => (setType(id), setStepError(null))}
            >
              <span className={s.optIcon}>{TYPE_ICON[id]}</span>
              <span className={s.optText}>
                <strong>{c.types[id].title}</strong>
                <span>{c.types[id].sub}</span>
              </span>
              <span className={s.tick} aria-hidden="true">{CHECK}</span>
            </button>
          ))}
        </div>
      </div>

      <div className={s.stepBody} hidden={step !== 2}>
        {head(2, c.q2, "cf-q2")}
        <div className={s.goals} role="group" aria-labelledby="cf-q2">
          {GOAL_IDS.map((id) => (
            <button
              key={id}
              type="button"
              role="checkbox"
              aria-checked={goals.includes(id)}
              data-goal={id}
              className={s.opt}
              onClick={() => (setGoals((g) => (g.includes(id) ? g.filter((x) => x !== id) : [...g, id])), setStepError(null))}
            >
              <span className={s.optIcon}>{GOAL_ICON[id]}</span>
              <span className={s.optText}>
                <strong>{c.goals[id].title}</strong>
                <span>{c.goals[id].sub}</span>
              </span>
              <span className={s.tick} aria-hidden="true">{CHECK}</span>
            </button>
          ))}
        </div>
        <h3 className={`${s.q} ${s.qSub}`} id="cf-qb">
          {c.qBudget} <span className={s.optional}>({t("optional")})</span>
        </h3>
        <div className={s.budgets} role="radiogroup" aria-labelledby="cf-qb">
          {BUDGET_IDS.map((id) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={budget === id}
              data-budget={id}
              className={s.pill}
              onClick={() => setBudget((b) => (b === id ? null : id))}
            >
              <span className={s.tick} aria-hidden="true">{CHECK}</span>
              <span dir={id === "tbd" ? undefined : "ltr"}>{c.budgets[id]}</span>
            </button>
          ))}
        </div>
      </div>

      <div className={s.stepBody} hidden={step !== 3}>
        {head(3, c.q3)}
        <div className={s.fields}>
          {field("fullName", c.name, <input {...fp("fullName", c.name, true)} name="fullName" type="text" autoComplete="name" />)}
          {field("email", c.email, <input {...fp("email", c.email, true)} name="email" type="email" dir="ltr" autoComplete="email" inputMode="email" />)}
          {field("phone", c.phone, <input {...fp("phone", c.phone, false)} name="phone" type="tel" dir="ltr" autoComplete="tel" inputMode="tel" />)}
          {field(
            "description",
            c.description,
            <>
              <textarea {...fp("description", c.description, true)} rows={4} maxLength={MAX} value={desc} />
              <span className={s.count} dir="ltr" aria-hidden="true">{desc.length} / {MAX}</span>
            </>,
          )}
        </div>
        <p className={s.privacy}>
          <span className={s.shield}>{SHIELD}</span>
          {c.privacy}
        </p>
      </div>

      <p className={s.stepErr} aria-live="polite">{stepError && <>{ERR_ICON}<span>{stepError}</span></>}</p>

      <div className={s.nav}>
        <div className={s.progressBottom}>{progress}</div>
        {step > 1 && (
          <button type="button" className={s.btnGhost} onClick={() => go(step - 1)}>
            <span className={s.back}>{ARROW}</span>
            {c.back}
          </button>
        )}
        {step < 3 ? (
          <button type="button" className={s.btnPrimary} onClick={() => go(step + 1)}>
            {c.next}
            {ARROW}
          </button>
        ) : (
          <button type="submit" className={`${s.btnPrimary} ${s.btnSubmit}`} disabled={status === "sending"} aria-busy={status === "sending"}>
            {status === "sending" ? <span className={s.spin} aria-hidden="true" /> : <span className={s.sendIcon}>{SEND}</span>}
            {status === "sending" ? t("form_sending") : c.submit}
          </button>
        )}
      </div>
    </form>
  );
}

"use client";

/**
 * V2 Settings sections: Agency, Money (currency, default VAT), Notifications, Appearance and Security.
 * Saved through /api/admin/app-settings (owner and admins; others see the values read-only).
 * Appearance (theme, language) is kept in this browser. Team and security are owner-only.
 */
import { useEffect, useState } from "react";
import Link from "next/link";
import { useLang } from "@/components/admin/lang";
import { NOTIFICATION_EVENTS, NOTIFICATION_LABELS, type Settings, type SettingsKey } from "@/lib/app-settings";

const input = "h-9 w-full rounded-lg border border-[var(--os-control-border)] bg-[var(--os-control-bg)] px-2.5 text-[14px] text-[var(--os-text)] disabled:opacity-60";
const lbl = "mb-1 block text-[12px] font-semibold text-[var(--os-text-muted)]";
const card = "rounded-xl border border-[var(--os-border)] bg-[var(--os-surface)] p-5";

export function SettingsV2({ isOwner }: { isOwner: boolean }) {
  const { t, lang, setLang } = useLang();
  const [s, setS] = useState<Settings | null>(null);
  const [canEdit, setCanEdit] = useState(false);
  const [msg, setMsg] = useState<Record<string, string>>({});
  useEffect(() => { fetch("/api/admin/app-settings").then((r) => (r.ok ? r.json() : null)).then((d) => { if (d) { setS(d.settings); setCanEdit(d.canEdit); } }).catch(() => {}); }, []);
  if (!s) return null;

  async function save<K extends SettingsKey>(key: K) {
    setMsg((m) => ({ ...m, [key]: "" }));
    const r = await fetch("/api/admin/app-settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ key, value: s![key] }) });
    setMsg((m) => ({ ...m, [key]: r.ok ? t("set.saved") : t("c.error") }));
  }
  const setA = (k: keyof Settings["agency"]) => (e: React.ChangeEvent<HTMLInputElement>) => setS((p) => p && ({ ...p, agency: { ...p.agency, [k]: e.target.value } }));
  const saveBtn = (key: SettingsKey) => canEdit && (
    <div className="mt-3 flex items-center gap-3">
      <button onClick={() => save(key)} className="h-9 rounded-lg bg-[var(--os-accent)] px-4 text-[13px] font-semibold text-white">{t("c.save")}</button>
      {msg[key] && <span role="status" className="text-[13px] text-[var(--os-text-muted)]">{msg[key]}</span>}
    </div>
  );
  const dark = typeof document !== "undefined" && !!document.querySelector(".admin-os.os-dark");

  return (
    <div className="grid max-w-4xl gap-4 lg:grid-cols-2">
      <section className={`${card} lg:col-span-2`} aria-labelledby="set-agency">
        <h2 id="set-agency" className="mb-3 text-[15px] font-semibold text-[var(--os-text)]">{t("set.agency")}</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {([["name", "Name"], ["phone", "Phone"], ["email", "Email"], ["taxId", "Tax ID (ICE)"], ["address", "Address"], ["logoUrl", "Logo (image address)"]] as const).map(([k, l]) => (
            <div key={k}><label htmlFor={`ag-${k}`} className={lbl}>{l}</label><input id={`ag-${k}`} disabled={!canEdit} value={s.agency[k]} onChange={setA(k)} className={input} /></div>
          ))}
        </div>
        {s.agency.logoUrl && /^(\/|https:\/\/)/.test(s.agency.logoUrl) && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={s.agency.logoUrl} alt="Agency logo" className="mt-3 h-8 w-auto" />
        )}
        {saveBtn("agency")}
      </section>

      <section className={card} aria-labelledby="set-money">
        <h2 id="set-money" className="mb-3 text-[15px] font-semibold text-[var(--os-text)]">{t("set.money")}</h2>
        <div className="grid grid-cols-2 gap-3">
          <div><label htmlFor="set-cur" className={lbl}>{t("set.currency")}</label>
            <select id="set-cur" disabled={!canEdit} value={s.money.currency} onChange={(e) => setS((p) => p && ({ ...p, money: { ...p.money, currency: e.target.value as Settings["money"]["currency"] } }))} className={input}>
              {["MAD", "EUR", "USD"].map((c) => <option key={c}>{c}</option>)}
            </select></div>
          <div><label htmlFor="set-vat" className={lbl}>{t("set.vat")}</label>
            <input id="set-vat" type="number" min={0} max={100} step="0.5" disabled={!canEdit} value={s.money.defaultVat} onChange={(e) => setS((p) => p && ({ ...p, money: { ...p.money, defaultVat: Math.min(100, Math.max(0, Number(e.target.value) || 0)) } }))} className={input} /></div>
        </div>
        <p className="mt-2 text-[12px] text-[var(--os-text-muted)]">{lang === "fr" ? "Utilisée pour les nouvelles factures. Chaque facture garde son propre taux." : "Used for new invoices. Each invoice keeps its own rate."}</p>
        {saveBtn("money")}
      </section>

      <section className={card} aria-labelledby="set-notif">
        <h2 id="set-notif" className="mb-3 text-[15px] font-semibold text-[var(--os-text)]">{t("set.notifications")}</h2>
        <div className="flex flex-col gap-2">
          {NOTIFICATION_EVENTS.map((e) => (
            <label key={e} className="flex items-center gap-2 text-[13.5px] text-[var(--os-text)]">
              <input type="checkbox" disabled={!canEdit} checked={s.notifications[e]} onChange={(ev) => setS((p) => p && ({ ...p, notifications: { ...p.notifications, [e]: ev.target.checked } }))} />
              {NOTIFICATION_LABELS[e][lang === "fr" ? 1 : 0]}
            </label>
          ))}
        </div>
        {saveBtn("notifications")}
      </section>

      <section className={card} aria-labelledby="set-look">
        <h2 id="set-look" className="mb-3 text-[15px] font-semibold text-[var(--os-text)]">{t("set.appearance")}</h2>
        <div className="grid grid-cols-2 gap-3">
          <div><label htmlFor="set-lang" className={lbl}>{t("shell.language")}</label>
            <select id="set-lang" value={lang} onChange={(e) => setLang(e.target.value as "en" | "fr")} className={input}><option value="en">English</option><option value="fr">Français</option></select></div>
          <div><span className={lbl}>{lang === "fr" ? "Thème" : "Theme"}</span><p className="text-[13px] text-[var(--os-text)]">{dark ? (lang === "fr" ? "Sombre" : "Dark") : (lang === "fr" ? "Clair" : "Light")} — {lang === "fr" ? "bouton lune/soleil en haut" : "use the moon/sun button at the top"}</p></div>
        </div>
      </section>

      <section className={card} aria-labelledby="set-sec">
        <h2 id="set-sec" className="mb-3 text-[15px] font-semibold text-[var(--os-text)]">{t("set.security")}</h2>
        {isOwner ? (
          <ul className="flex flex-col gap-2 text-[13.5px]">
            <li><Link href="/admin/team" className="font-medium text-[var(--os-accent-ink)] underline">{lang === "fr" ? "Équipe et accès" : "Team and access"}</Link> — {lang === "fr" ? "ajouter, désactiver, changer les rôles" : "add people, deactivate accounts, change roles"}</li>
            <li>{lang === "fr" ? "Finances : visibles par le propriétaire et les admins uniquement (vérifié sur le serveur)." : "Money: visible to the owner and admins only (checked on the server)."}</li>
            <li><Link href="/admin/activity" className="font-medium text-[var(--os-accent-ink)] underline">{lang === "fr" ? "Journal d'activité" : "Activity log"}</Link></li>
          </ul>
        ) : <p className="text-[13px] text-[var(--os-text-muted)]">{lang === "fr" ? "Réservé au propriétaire du compte. Vous pouvez changer votre mot de passe ci-dessous." : "Only the account owner manages team and security. You can change your own password below."}</p>}
      </section>
    </div>
  );
}

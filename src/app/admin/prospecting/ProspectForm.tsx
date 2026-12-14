"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { User, MapPin, Tag, MessageCircle } from "lucide-react";
import { FaWhatsapp, FaInstagram } from "react-icons/fa";
import {
  AdminFormLayout, FormCard, FormGrid, FormGridMain, FormGridAside,
  Field, Input, Select, Toggle,
} from "@/components/admin/form";

const SECTORS = [
  "Dentiste", "Salon Beauté", "Salle de Sport", "Avocat",
  "Architecte/Décorateur", "Immobilier", "Restaurant/Café",
  "Patisserie", "Boulangerie", "Riad/Maison d'hôtes",
  "Photographe/Vidéaste", "Traiteur", "Spa/Hammam",
  "Coach Sportif", "Centre de Formation", "Garage Auto",
  "Décoration / Meubles", "Boutique Mode", "Bijouterie",
  "Agence de Voyage", "Clinique / Cabinet Médical",
  "Centre de Langues",
];

const PRIORITIES = [
  { value: 1, label: "P1 — Instagram, no website" },
  { value: 2, label: "P2 — No website" },
  { value: 3, label: "P3 — Has a website" },
];

type ProspectData = {
  id?: string;
  name: string;
  phone: string;
  sector: string;
  neighborhood: string;
  instagram: string;
  hasWebsite: boolean;
  priority: number;
  status: string;
};

export default function ProspectForm({ mode, initial }: { mode: "create" | "edit"; initial?: ProspectData }) {
  const router = useRouter();
  const [name, setName] = useState(initial?.name ?? "");
  const [phone, setPhone] = useState(initial?.phone ?? "");
  const [sector, setSector] = useState(initial?.sector ?? SECTORS[0]);
  const [neighborhood, setNeighborhood] = useState(initial?.neighborhood ?? "");
  const [instagram, setInstagram] = useState(initial?.instagram ?? "");
  const [hasWebsite, setHasWebsite] = useState(initial?.hasWebsite ?? false);
  const [priority, setPriority] = useState(initial?.priority ?? 2);
  // V2 lead creation: extra details captured only when creating.
  const [source, setSource] = useState("INSTAGRAM");
  const [website, setWebsite] = useState("");
  const [email, setEmail] = useState("");
  const [problem, setProblem] = useState("");
  const [notes, setNotes] = useState("");
  const [dupes, setDupes] = useState<{ id: string; name: string; status: string }[]>([]);

  // Live duplicate warning (create only): same phone, Instagram handle or a similar name.
  useEffect(() => {
    if (mode !== "create") return;
    const q = new URLSearchParams({ name: name.trim(), phone: phone.trim(), instagram: instagram.trim() });
    const nothingToCheck = name.trim().length < 3 && phone.replace(/\D/g, "").length < 6 && instagram.trim().length < 2;
    const t = setTimeout(() => {
      if (nothingToCheck) { setDupes([]); return; }
      fetch(`/api/admin/duplicates?${q}`).then((r) => (r.ok ? r.json() : { duplicates: [] }))
        .then((d: { duplicates?: { id: string; name: string; status: string }[] }) => setDupes(d.duplicates ?? []))
        .catch(() => setDupes([]));
    }, 350);
    return () => clearTimeout(t);
  }, [mode, name, phone, instagram]);

  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (!dirty) return;
    function handler(e: BeforeUnloadEvent) {
      e.preventDefault();
      e.returnValue = "";
    }
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  const markDirty = () => { if (!dirty) setDirty(true); };

  const nameInvalid = !name.trim() && !!error;
  const phoneInvalid = !phone.trim() && !instagram.trim() && !!error;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || (!phone.trim() && !instagram.trim())) {
      setError("A name and a phone number or Instagram handle are required.");
      return;
    }
    setSaving(true);
    setError("");

    const body = mode === "create"
      ? { name, phone, sector, neighborhood, instagram, hasWebsite, priority, source, website, email }
      : { name, phone, sector, neighborhood, instagram, hasWebsite, priority };
    const url = mode === "create" ? "/api/admin/prospecting" : `/api/admin/prospecting/${initial?.id}`;
    const method = mode === "create" ? "POST" : "PUT";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        setDirty(false);
        if (mode === "create") {
          const created = await res.json().catch(() => null) as { id?: string } | null;
          // Observed problem and conversation notes are kept as notes on the new prospect.
          const toSave = [problem.trim() && `Observed problem: ${problem.trim()}`, notes.trim() && `Conversation notes: ${notes.trim()}`].filter(Boolean) as string[];
          if (created?.id) {
            for (const content of toSave) {
              await fetch(`/api/admin/prospecting/${created.id}/notes`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ content }) }).catch(() => null);
            }
            router.push(`/admin/prospecting/${created.id}`);
            return;
          }
        }
        router.push("/admin/prospecting");
      } else {
        const data = await res.json().catch(() => ({}));
        setError(typeof data.error === "string" ? data.error : "Something went wrong.");
      }
    } catch {
      setError("Could not save. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  }

  function handleCancel() {
    if (dirty && !confirm("Discard unsaved changes?")) return;
    router.push("/admin/prospecting");
  }

  const whatsappPreview = phone ? `wa.me/${phone.replace(/\D/g, "")}` : "";
  const cleanInstagram = instagram.replace(/^@/, "");

  return (
    <AdminFormLayout
      title={mode === "create" ? "New prospect" : "Edit prospect"}
      subtitle={mode === "create" ? "Add a business to the outreach pipeline." : "Update prospect details."}
      backHref="/admin/prospecting"
      backLabel="Back to prospecting"
      primaryLabel={mode === "create" ? "Create prospect" : "Save changes"}
      primaryLoadingLabel="Saving..."
      onCancel={handleCancel}
      onSubmit={handleSubmit}
      saving={saving}
      dirty={dirty}
      error={error}
    >
      <FormGrid layout="split-70-30">
        <FormGridMain>
          {mode === "create" && dupes.length > 0 && (
            <div role="status" className="rounded-xl border border-[var(--os-warning-border)] bg-[var(--os-warning-bg)] px-4 py-3 text-[13px] text-[var(--os-warning-fg)]">
              Possible duplicate: {dupes.slice(0, 3).map((d, i) => (
                <span key={d.id}>{i > 0 && ", "}<a href={`/admin/prospecting/${d.id}`} className="font-semibold underline">{d.name}</a> ({d.status})</span>
              ))}. Open it instead of adding a second lead.
            </div>
          )}
          <FormCard
            title="Identity"
            subtitle="Who is this prospect and where are they based?"
            icon={<User className="w-4 h-4" />}
          >
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Business name" required error={nameInvalid ? "Required" : undefined}>
                  <Input
                    value={name}
                    onChange={(e) => { setName(e.target.value); markDirty(); }}
                    placeholder="Dr Hind Nadim"
                    invalid={nameInvalid}
                  />
                </Field>
                <Field
                  label="Phone / WhatsApp"
                  hint={whatsappPreview || "Phone or Instagram is required. Used to build the WhatsApp link."}
                  error={phoneInvalid ? "Required" : undefined}
                >
                  <Input
                    value={phone}
                    onChange={(e) => { setPhone(e.target.value); markDirty(); }}
                    placeholder="06 06 23 96 19"
                    invalid={phoneInvalid}
                  />
                </Field>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Sector">
                  <Select value={sector} onChange={(e) => { setSector(e.target.value); markDirty(); }}>
                    {SECTORS.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </Select>
                </Field>
                <Field label="Neighborhood / City">
                  <Input
                    value={neighborhood}
                    onChange={(e) => { setNeighborhood(e.target.value); markDirty(); }}
                    placeholder="Gueliz"
                  />
                </Field>
              </div>
            </div>
          </FormCard>

          <FormCard
            title="Online presence"
            subtitle="What does this prospect already have?"
            icon={<MessageCircle className="w-4 h-4" />}
          >
            <div className="space-y-5">
              <Field label="Instagram handle" hint={cleanInstagram ? `instagram.com/${cleanInstagram}` : "Optional — without the @."}>
                <Input
                  value={instagram}
                  onChange={(e) => { setInstagram(e.target.value); markDirty(); }}
                  placeholder="@drhindnadim"
                />
              </Field>
              {mode === "create" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field label="Website" hint="Leave empty if they have none.">
                    <Input value={website} onChange={(e) => { setWebsite(e.target.value); markDirty(); }} placeholder="theirsite.ma" />
                  </Field>
                  <Field label="Email">
                    <Input type="email" value={email} onChange={(e) => { setEmail(e.target.value); markDirty(); }} placeholder="name@business.ma" />
                  </Field>
                </div>
              )}
              <div className="rounded-xl border border-[var(--os-control-border)] bg-[var(--os-control-hover)] p-4">
                <Toggle
                  checked={hasWebsite}
                  onChange={(v) => { setHasWebsite(v); markDirty(); }}
                  label="Already has a website"
                  description="Affects scoring — if true, priority drops to P3."
                />
              </div>
            </div>
          </FormCard>

          {mode === "create" && (
            <FormCard title="First conversation" subtitle="Saved as notes on the new lead." icon={<MessageCircle className="w-4 h-4" />}>
              <div className="space-y-5">
                <Field label="Found via">
                  <Select value={source} onChange={(e) => { setSource(e.target.value); markDirty(); }}>
                    <option value="INSTAGRAM">Instagram</option>
                    <option value="WEBSITE">Website</option>
                    <option value="REFERRAL">Referral</option>
                    <option value="WALK_IN">Walk-in</option>
                    <option value="MANUAL">Other</option>
                  </Select>
                </Field>
                <Field label="Observed problem" hint="What you noticed: no website, broken booking, slow site, orders only by DM…">
                  <textarea value={problem} onChange={(e) => { setProblem(e.target.value); markDirty(); }} rows={3}
                    className="w-full rounded-lg border border-[var(--os-control-border)] bg-[var(--os-control-bg)] px-3 py-2 text-[14px] text-[var(--os-text)]" />
                </Field>
                <Field label="Conversation notes" hint="What was said so far, and who you spoke to.">
                  <textarea value={notes} onChange={(e) => { setNotes(e.target.value); markDirty(); }} rows={3}
                    className="w-full rounded-lg border border-[var(--os-control-border)] bg-[var(--os-control-bg)] px-3 py-2 text-[14px] text-[var(--os-text)]" />
                </Field>
              </div>
            </FormCard>
          )}
        </FormGridMain>

        <FormGridAside>
          <FormCard
            title="Scoring"
            subtitle="How hot is this lead?"
            icon={<Tag className="w-4 h-4" />}
          >
            <Field label="Priority" hint="P1 is hottest. Drives default sort and reminders.">
              <Select value={priority} onChange={(e) => { setPriority(Number(e.target.value)); markDirty(); }}>
                {PRIORITIES.map((p) => (
                  <option key={p.value} value={p.value}>{p.label}</option>
                ))}
              </Select>
            </Field>
          </FormCard>

          <FormCard
            title="Contact channels"
            subtitle="Preview of links built from the form."
            icon={<MapPin className="w-4 h-4" />}
          >
            <div className="space-y-2.5">
              <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg bg-green-50 os-dark:bg-green-500/10 border border-green-100 os-dark:border-green-500/30">
                <FaWhatsapp className="w-4 h-4 text-green-600 os-dark:text-green-400 shrink-0" />
                <span className="text-[13px] text-[var(--os-text)] truncate">
                  {whatsappPreview || <span className="text-[var(--os-text-faint)]">Enter phone to preview</span>}
                </span>
              </div>
              <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg bg-pink-50 os-dark:bg-pink-500/10 border border-pink-100 os-dark:border-pink-500/30">
                <FaInstagram className="w-4 h-4 text-pink-600 os-dark:text-pink-400 shrink-0" />
                <span className="text-[13px] text-[var(--os-text)] truncate">
                  {cleanInstagram ? `instagram.com/${cleanInstagram}` : <span className="text-[var(--os-text-faint)]">No Instagram set</span>}
                </span>
              </div>
            </div>
          </FormCard>
        </FormGridAside>
      </FormGrid>
    </AdminFormLayout>
  );
}

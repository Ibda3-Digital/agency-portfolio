"use client";

/**
 * V2 project panel: status, milestones and progress for one client project.
 * Milestones are ordinary tasks linked to the project (parentType "PROJECT"), so they also show in
 * Tasks and on Today. Progress is recalculated from the milestones and saved on the project.
 * Budget and amount paid arrive as null for roles without finance access (redacted by the API).
 */
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { X, Check, Plus, Loader2 } from "lucide-react";
import { useDialog } from "@/components/admin/dialog";
import { PROJECT_STAGES, projectStageOf } from "@/lib/project-stages";
import { FilesTab } from "@/components/admin/client-tabs";
import { milestoneProgress } from "@/lib/project-milestones";
import { cn } from "@/lib/utils";

export type PanelProject = {
  id: string; name: string; clientName: string; clientId?: string | null; status: string;
  budget: number | null; amountPaid: number | null; currency: string;
  dueDate: string | null; progress: number; ownerName: string | null; description?: string;
};
type ProjectMoney = { agreed: number; invoiced: number; received: number; status: "NOT_INVOICED" | "UNPAID" | "PART_PAID" | "PAID" };
const PAY_LABEL: Record<ProjectMoney["status"], string> = { NOT_INVOICED: "Not invoiced", UNPAID: "Not paid yet", PART_PAID: "Partly paid", PAID: "Paid" };
type Milestone = { id: string; title: string; status: string; dueDate: string | null };

export function ProjectPanel({ project, onClose, onChanged }: { project: PanelProject; onClose: () => void; onChanged: (p: Partial<PanelProject> & { id: string }) => void }) {
  const [milestones, setMilestones] = useState<Milestone[] | null>(null);
  const [title, setTitle] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const { dialogProps } = useDialog({ open: true, onClose, label: `Project ${project.name}` });
  const [notes, setNotes] = useState(project.description ?? "");
  const [money, setMoney] = useState<ProjectMoney | null>(null);
  // Budget comes back as null for roles without finance access; only then is the money view skipped.
  useEffect(() => {
    if (project.budget === null) return;
    fetch(`/api/admin/pipeline/${project.id}/money`).then((r) => (r.ok ? r.json() : null)).then(setMoney).catch(() => {});
  }, [project.id, project.budget]);

  const load = useCallback(() => {
    fetch(`/api/admin/tasks?parentType=PROJECT&parentId=${encodeURIComponent(project.id)}&limit=200`)
      .then((r) => (r.ok ? r.json() : []))
      .then((d: Milestone[] | { tasks?: Milestone[] }) => setMilestones(Array.isArray(d) ? d : d.tasks ?? []))
      .catch(() => setMilestones([]));
  }, [project.id]);
  useEffect(() => { load(); }, [load]);

  async function patchProject(data: Record<string, unknown>) {
    const r = await fetch(`/api/admin/pipeline/${project.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
    if (!r.ok) { setError("Could not save the project. Try again."); return false; }
    onChanged({ id: project.id, ...data } as Partial<PanelProject> & { id: string });
    return true;
  }

  /** Saves progress from the milestones, so the board and lists show the same number. */
  async function syncProgress(list: Milestone[]) {
    const progress = milestoneProgress(list);
    if (progress !== null && progress !== project.progress) await patchProject({ progress });
  }

  async function toggle(m: Milestone) {
    setError("");
    const status = m.status === "DONE" ? "TODO" : "DONE";
    const r = await fetch(`/api/admin/tasks/${m.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
    if (!r.ok) { setError("Could not update the milestone."); return; }
    const next = (milestones ?? []).map((x) => (x.id === m.id ? { ...x, status } : x));
    setMilestones(next);
    await syncProgress(next);
  }

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const t = title.trim();
    if (!t) return;
    setBusy(true); setError("");
    const r = await fetch("/api/admin/tasks", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: t, parentType: "PROJECT", parentId: project.id, parentLabel: project.name }),
    });
    setBusy(false);
    if (!r.ok) { setError("Could not add the milestone."); return; }
    const created: Milestone = await r.json();
    const next = [...(milestones ?? []), created];
    setMilestones(next); setTitle("");
    await syncProgress(next);
  }

  const done = (milestones ?? []).filter((m) => m.status === "DONE").length;
  const pct = milestones && milestones.length ? milestoneProgress(milestones) ?? 0 : project.progress;
  const late = !!project.dueDate && new Date(project.dueDate) < new Date() && project.status !== "LIVE";

  return (
    <>
      <div className="fixed inset-0 z-50 bg-[var(--os-overlay)]" onClick={onClose} />
      <aside {...dialogProps} className="fixed bottom-0 right-0 top-0 z-50 flex w-full max-w-[520px] flex-col border-l border-[var(--os-border)] bg-[var(--os-surface)] shadow-2xl">
        <div className="flex items-start gap-3 border-b border-[var(--os-border)] px-5 py-[18px]">
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-[18px] font-semibold tracking-[-0.01em] text-[var(--os-text)]">{project.name}</h2>
            <p className="mt-0.5 truncate text-[13px] text-[var(--os-text-muted)]">{project.clientName}{project.ownerName ? ` · ${project.ownerName}` : ""}</p>
          </div>
          <button onClick={onClose} aria-label="Close" className="rounded-lg p-1.5 text-[var(--os-text-muted)] hover:bg-[var(--os-hover)]"><X className="h-5 w-5" /></button>
        </div>
        <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-5 py-[18px]">
          <div>
            <label htmlFor="pp-status" className="mb-2 block text-[12px] font-semibold text-[var(--os-text-muted)]">Status</label>
            <select id="pp-status" value={projectStageOf(project.status).key}
              onChange={(e) => { const st = PROJECT_STAGES.find((s) => s.key === e.target.value); if (st && st.key !== projectStageOf(project.status).key) patchProject({ status: st.writeStatus }); }}
              className="h-9 w-full rounded-lg border border-[var(--os-control-border)] bg-[var(--os-control-bg)] px-2.5 text-[14px] text-[var(--os-text)]">
              {PROJECT_STAGES.map((s) => <option key={s.key} value={s.key}>{s.en}</option>)}
            </select>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[12px] font-semibold text-[var(--os-text-muted)]">Milestones</span>
              <span className="text-[14px] font-semibold tabular-nums text-[var(--os-text)]">{pct}%</span>
            </div>
            <div className="mb-2.5 h-1.5 overflow-hidden rounded-full bg-[var(--os-hover)]"><div className="h-full rounded-full bg-[#00AAFF]" style={{ width: `${pct}%` }} /></div>
            {milestones === null ? <Loader2 className="h-4 w-4 animate-spin text-[var(--os-text-faint)]" /> : milestones.length === 0 ? (
              <p className="text-[12.5px] text-[var(--os-text-faint)]">No milestones yet. Add the steps of this project; progress follows them.</p>
            ) : milestones.map((m) => (
              <div key={m.id} className="flex items-center gap-2.5 border-t border-[var(--os-border)] py-2">
                <button onClick={() => toggle(m)} aria-label={m.status === "DONE" ? `Reopen ${m.title}` : `Complete ${m.title}`}
                  className={cn("grid h-5 w-5 shrink-0 place-items-center rounded-md border-[1.5px]", m.status === "DONE" ? "border-[var(--os-text)] bg-[var(--os-text)] text-[var(--os-surface)]" : "border-[var(--os-border-hover)] bg-[var(--os-surface)]")}>
                  {m.status === "DONE" && <Check className="h-3 w-3" />}
                </button>
                <span className={cn("text-[13.5px]", m.status === "DONE" ? "text-[var(--os-text-faint)] line-through" : "text-[var(--os-text)]")}>{m.title}</span>
              </div>
            ))}
            <form onSubmit={add} className="mt-2.5 flex gap-2">
              <label htmlFor="pp-new" className="sr-only">New milestone</label>
              <input id="pp-new" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Add a milestone…"
                className="h-9 flex-1 rounded-lg border border-[var(--os-control-border)] bg-[var(--os-control-bg)] px-2.5 text-[14px] text-[var(--os-text)]" />
              <button disabled={busy || !title.trim()} className="flex h-9 items-center gap-1 rounded-lg border border-[var(--os-border-hover)] px-3 text-[13px] font-medium text-[var(--os-text)] disabled:opacity-50"><Plus className="h-3.5 w-3.5" /> Add</button>
            </form>
            {milestones && milestones.length > 0 && <p className="mt-1.5 text-[11.5px] text-[var(--os-text-faint)]">{done} of {milestones.length} done. Milestones also appear in Tasks.</p>}
          </div>

          <dl className="grid grid-cols-[110px_minmax(0,1fr)] gap-x-3 gap-y-2 text-[13.5px]">
            <dt className="text-[var(--os-text-muted)]">Due</dt>
            <dd className={cn(late ? "font-semibold text-[var(--os-danger-fg)]" : "text-[var(--os-text)]")}>{project.dueDate ? new Date(project.dueDate).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" }) : "—"}{late ? " · late" : ""}</dd>
            {project.budget !== null && <><dt className="text-[var(--os-text-muted)]">Agreed price</dt><dd className="tabular-nums text-[var(--os-text)]">{project.budget.toLocaleString("fr-FR")} {project.currency}</dd></>}
            {money && <><dt className="text-[var(--os-text-muted)]">Payment</dt><dd className="text-[var(--os-text)]">{PAY_LABEL[money.status]} · {money.received.toLocaleString("fr-FR")} {project.currency} received{money.invoiced ? ` of ${money.invoiced.toLocaleString("fr-FR")} invoiced` : ""}</dd></>}
          </dl>
          <div>
            <label htmlFor="pp-notes" className="mb-2 block text-[12px] font-semibold text-[var(--os-text-muted)]">Notes</label>
            <textarea id="pp-notes" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} onBlur={() => { if (notes !== (project.description ?? "")) patchProject({ description: notes }); }}
              className="w-full rounded-lg border border-[var(--os-control-border)] bg-[var(--os-control-bg)] px-2.5 py-2 text-[14px] text-[var(--os-text)]" />
          </div>
          <div>
            <p className="mb-2 text-[12px] font-semibold text-[var(--os-text-muted)]">Files</p>
            <FilesTab query={`projectId=${project.id}`} />
          </div>
          {error && <p role="alert" className="text-[13px] text-[var(--os-danger-fg)]">{error}</p>}
          <div className="flex flex-wrap gap-2">
            {project.clientId && <Link href={`/admin/clients/${project.clientId}`} className="rounded-lg border border-[var(--os-border-hover)] px-3 py-2 text-[13px] font-medium text-[var(--os-text)]">Open client</Link>}
            {money && <Link href={`/admin/invoices?projectId=${project.id}${project.clientId ? `&clientId=${project.clientId}` : ""}`} className="rounded-lg bg-[var(--os-accent)] px-3 py-2 text-[13px] font-semibold text-white">Create invoice</Link>}
          </div>
        </div>
      </aside>
    </>
  );
}

"use client";

import { PROJECT_STAGES, projectStageOf } from "@/lib/project-stages";
import { useLang } from "@/components/admin/lang";
import { useDialog } from "@/components/admin/dialog";
import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { FolderKanban, Plus, Kanban, List, Calendar, DollarSign, X, Loader2, GripVertical } from "lucide-react";
import { PageHeader } from "@/components/admin/page-header";
import { StatCard } from "@/components/admin/stat-card";
import { GlassCard } from "@/components/admin/glass-card";
import { Badge } from "@/components/admin/badge";
import { EmptyState } from "@/components/admin/empty-state";
import { ProjectPanel, type PanelProject } from "@/components/admin/project-panel";
import { cn } from "@/lib/utils";
import {
  CLIENT_PROJECT_STATUSES,
  isActiveClientProjectStatus,
} from "@/lib/project-status";

type ClientProject = {
  id: string; name: string; clientName: string; description: string;
  services: string; status: string; priority: string;
  /** null for roles without finance access (the API redacts it). */
  budget: number | null; amountPaid: number | null; currency: string; clientId?: string | null;
  startDate: string | null; dueDate: string | null; completedAt: string | null;
  progress: number; ownerUserId: string | null; ownerName: string | null;
  sortOrder: number; createdAt: string;
};

const STATUSES = CLIENT_PROJECT_STATUSES;
const PRIORITY_BADGE: Record<string, string> = { LOW: "default", MEDIUM: "blue", HIGH: "amber", URGENT: "red" };

export default function PipelinePage() {
  const { lang } = useLang();
  const router = useRouter();
  const [projects, setProjects] = useState<ClientProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<"kanban" | "table">("kanban");
  const [showCreate, setShowCreate] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => { if (/[?&]clientId=/.test(window.location.search)) setShowCreate(true); }, 0);
    return () => clearTimeout(id);
  }, []);
  const [dragId, setDragId] = useState<string | null>(null);
  const [dragOverCol, setDragOverCol] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<string>("createdAt");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [openId, setOpenId] = useState<string | null>(null);
  const openProject = projects.find((p) => p.id === openId) ?? null;

  useEffect(() => {
    fetch("/api/admin/pipeline")
      .then((r) => { if (r.status === 401) { router.push("/admin/login"); return null; } return r.json(); })
      .then((d) => { if (d) setProjects(d); setLoading(false); });
  }, [router]);

  function refetch() {
    fetch("/api/admin/pipeline").then((r) => r.ok ? r.json() : []).then(setProjects);
  }

  function handleDragStart(id: string) { setDragId(id); }
  function handleDragOver(e: React.DragEvent, status: string) { e.preventDefault(); setDragOverCol(status); }
  function handleDragLeave() { setDragOverCol(null); }

  async function handleDrop(stageKey: string) {
    if (!dragId) return;
    setDragOverCol(null);
    const project = projects.find((p) => p.id === dragId);
    const stage = PROJECT_STAGES.find((s) => s.key === stageKey);
    // Dropping in the same stage keeps the detailed status; another stage writes its simple status.
    if (!project || !stage || projectStageOf(project.status).key === stage.key) { setDragId(null); return; }
    const targetStatus = stage.writeStatus;

    setProjects((prev) => prev.map((p) => p.id === dragId ? { ...p, status: targetStatus } : p));
    setDragId(null);

    await fetch(`/api/admin/pipeline/${dragId}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: targetStatus }),
    });
  }

  function toggleSort(col: string) {
    if (sortBy === col) setSortDir(sortDir === "asc" ? "desc" : "asc");
    else { setSortBy(col); setSortDir("asc"); }
  }

  const sorted = [...projects].sort((a, b) => {
    const va = (a as Record<string, unknown>)[sortBy];
    const vb = (b as Record<string, unknown>)[sortBy];
    const cmp = String(va ?? "").localeCompare(String(vb ?? ""), undefined, { numeric: true });
    return sortDir === "asc" ? cmp : -cmp;
  });

  const activeProjects = projects.filter((p) => isActiveClientProjectStatus(p.status));
  const totalBudget = projects.reduce((s, p) => s + (p.budget ?? 0), 0);
  // Budgets come back as null without finance access: then the budget figure is not shown at all.
  const showBudget = projects.some((p) => p.budget !== null);
  const avgProgress = projects.length > 0 ? Math.round(projects.reduce((s, p) => s + p.progress, 0) / projects.length) : 0;

  const visibleStatuses = PROJECT_STAGES.map((s) => s.key);

  if (loading) {
    return (
      <div>
        <PageHeader title="Projects" subtitle="Client delivery" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-6">
          {[...Array(4)].map((_, i) => <div key={i} className="os-skeleton h-28 rounded-xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Projects"
        subtitle="Client delivery: click a project for its milestones"
        count={projects.length}
        actions={
          <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
            <div className="flex items-center bg-[var(--os-surface)] border border-[var(--os-border)] rounded-lg p-0.5">
              <button onClick={() => setView("kanban")} className={cn("p-1.5 rounded-md transition-colors", view === "kanban" ? "bg-[var(--os-hover)] text-[var(--os-text)]" : "text-[var(--os-text-muted)] hover:text-[var(--os-text)]")}>
                <Kanban className="w-4 h-4" />
              </button>
              <button onClick={() => setView("table")} className={cn("p-1.5 rounded-md transition-colors", view === "table" ? "bg-[var(--os-hover)] text-[var(--os-text)]" : "text-[var(--os-text-muted)] hover:text-[var(--os-text)]")}>
                <List className="w-4 h-4" />
              </button>
            </div>
            <button onClick={() => setShowCreate(true)} className="os-btn-primary flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium">
              <Plus className="w-4 h-4" /> New Project
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-6">
        <StatCard value={projects.length} label="Total Projects" icon={<FolderKanban className="w-5 h-5" />} index={0} />
        <StatCard value={activeProjects.length} label="Active" icon={<Kanban className="w-5 h-5" />} accent index={1} />
        {showBudget && <StatCard value={Math.round(totalBudget / 1000)} suffix="K" label="Budget (MAD)" icon={<DollarSign className="w-5 h-5" />} index={2} />}
        <StatCard value={avgProgress} suffix="%" label="Avg Progress" icon={<Calendar className="w-5 h-5" />} index={3} />
      </div>

      {projects.length === 0 ? (
        <EmptyState
          icon={<FolderKanban className="w-7 h-7" />}
          title="No projects yet"
          description="Create your first client project to start tracking delivery."
          action={<button onClick={() => setShowCreate(true)} className="text-sm text-[var(--os-brand)] hover:text-[var(--os-text)] os-dark:hover:text-[var(--os-accent-ink)] font-medium">Create project</button>}
        />
      ) : view === "kanban" ? (
        <div className="overflow-x-auto pb-4 -mx-4 px-4">
          <div className="flex gap-3" style={{ minWidth: visibleStatuses.length * 260 }}>
            {visibleStatuses.map((status) => {
              const stage = PROJECT_STAGES.find((s) => s.key === status)!;
              const items = projects.filter((p) => projectStageOf(p.status).key === status);
              return (
                <div
                  key={status}
                  className={cn("flex-1 min-w-[240px] max-w-[300px] rounded-xl border border-[var(--os-border)] bg-[var(--os-surface-2)] p-3", dragOverCol === status && "ring-2 ring-[#00AAFF]/40")}
                  onDragOver={(e) => handleDragOver(e, status)}
                  onDragLeave={handleDragLeave}
                  onDrop={() => handleDrop(status)}
                >
                  <div className="flex items-center justify-between mb-3 px-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[12.5px] font-semibold text-[var(--os-text)]">{lang === "fr" ? stage.fr : stage.en}</span>
                    </div>
                    <span className="text-[10px] font-bold text-[var(--os-text-soft)] bg-[var(--os-surface)]/80 px-1.5 py-0.5 rounded-full">{items.length}</span>
                  </div>
                  <div className="space-y-2 min-h-[100px]">
                    {items.map((p) => (
                      <motion.div
                        key={p.id}
                        draggable
                        onDragStart={() => handleDragStart(p.id)}
                        onClick={() => setOpenId(p.id)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => { if (e.key === "Enter") setOpenId(p.id); }}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: dragId === p.id ? 0.5 : 1, y: 0 }}
                        className="p-3 rounded-lg bg-[var(--os-surface)] border border-[var(--os-border)] hover:border-[var(--os-border-hover)] hover:shadow-sm transition-all cursor-grab active:cursor-grabbing"
                      >
                        <div className="flex items-start justify-between gap-2 mb-1.5">
                          <span className="text-[13px] font-semibold text-[var(--os-text)] truncate">{p.name}</span>
                          <GripVertical className="w-3.5 h-3.5 text-[#CBD5E1] os-dark:text-[var(--os-text-faint)] shrink-0" />
                        </div>
                        <p className="text-[11px] text-[var(--os-text-soft)] mb-2">{p.clientName}</p>
                        {p.budget !== null && p.budget > 0 && <p className="text-[11px] font-medium text-[var(--os-text)] mb-1.5">{p.budget.toLocaleString()} {p.currency}</p>}
                        <div className="flex items-center gap-2 mb-2">
                          <div className="flex-1 h-1.5 bg-[var(--os-hover)] rounded-full overflow-hidden">
                            <div className="h-full rounded-full bg-[#00AAFF]" style={{ width: `${p.progress}%` }} />
                          </div>
                          <span className="text-[10px] font-medium text-[var(--os-text-soft)]">{p.progress}%</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Badge variant={PRIORITY_BADGE[p.priority] as "default" | "blue" | "amber" | "red"} size="sm">{p.priority}</Badge>
                          {p.dueDate && (
                            <span className={cn("text-[10px]", new Date(p.dueDate) < new Date() ? "text-red-500 font-medium" : "text-[var(--os-text-soft)]")}>
                              {new Date(p.dueDate).toLocaleDateString("fr-FR", { day: "2-digit", month: "short" })}
                            </span>
                          )}
                          {p.ownerName && <span className="text-[10px] text-[var(--os-text-soft)] ml-auto">{p.ownerName.split(" ")[0]}</span>}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="border border-[var(--os-border)] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[700px]">
              <thead>
                <tr className="border-b border-[var(--os-border)] bg-gray-50 os-dark:bg-[var(--os-surface-2)]">
                  {[
                    { key: "name", label: "Project" },
                    { key: "clientName", label: "Client" },
                    { key: "status", label: "Status" },
                    { key: "budget", label: "Budget" },
                    { key: "progress", label: "Progress" },
                    { key: "dueDate", label: "Due Date" },
                    { key: "priority", label: "Priority" },
                    { key: "ownerName", label: "Owner" },
                  ].map((col) => (
                    <th key={col.key} onClick={() => toggleSort(col.key)} className="text-left px-4 py-2.5 text-[var(--os-text-muted)] font-medium text-[11px] uppercase tracking-wider cursor-pointer hover:text-[var(--os-text)] transition-colors">
                      {col.label} {sortBy === col.key && (sortDir === "asc" ? "↑" : "↓")}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sorted.map((p) => (
                  <tr key={p.id} onClick={() => setOpenId(p.id)} className="cursor-pointer border-b border-[var(--os-border)] hover:bg-gray-50 os-dark:hover:bg-[var(--os-surface-2)] transition-colors">
                    <td className="px-4 py-2.5">
                      <span className="text-[var(--os-text)] font-medium text-[13px]">{p.name}</span>
                      {p.services && <p className="text-[10px] text-[var(--os-text-soft)] truncate max-w-[200px]">{p.services}</p>}
                    </td>
                    <td className="px-4 py-2.5 text-[var(--os-text-muted)] text-xs">{p.clientName}</td>
                    <td className="px-4 py-2.5"><Badge variant="default" size="sm">{lang === "fr" ? projectStageOf(p.status).fr : projectStageOf(p.status).en}</Badge></td>
                    <td className="px-4 py-2.5 text-[var(--os-text)] text-xs font-medium">{p.budget !== null && p.budget > 0 ? `${p.budget.toLocaleString()} ${p.currency}` : "—"}</td>
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-[var(--os-hover)] rounded-full overflow-hidden">
                          <div className="h-full rounded-full bg-[#00AAFF]" style={{ width: `${p.progress}%` }} />
                        </div>
                        <span className="text-[10px] text-[var(--os-text-soft)]">{p.progress}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-2.5 text-[var(--os-text-soft)] text-xs">{p.dueDate ? new Date(p.dueDate).toLocaleDateString("fr-FR", { day: "2-digit", month: "short" }) : "—"}</td>
                    <td className="px-4 py-2.5"><Badge variant={PRIORITY_BADGE[p.priority] as "default" | "blue" | "amber" | "red"} size="sm">{p.priority}</Badge></td>
                    <td className="px-4 py-2.5 text-[var(--os-text-muted)] text-xs">{p.ownerName || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <AnimatePresence>
        {showCreate && <CreateProjectModal onClose={() => setShowCreate(false)} onCreated={refetch} />}
        {openProject && (
          <ProjectPanel project={openProject as PanelProject} onClose={() => setOpenId(null)}
            onChanged={(c) => setProjects((prev) => prev.map((p) => (p.id === c.id ? { ...p, ...c } : p)))} />
        )}
      </AnimatePresence>
    </div>
  );
}

function CreateProjectModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  // Mounted only while shown.
  const { dialogProps, titleId } = useDialog({ open: true, onClose });
  // Opened from a client page: ?clientId= preselects that client. Mounted only after load, so the URL is readable.
  const [form, setForm] = useState({ name: "", clientName: "", clientId: new URLSearchParams(window.location.search).get("clientId") ?? "", description: "", services: "", budget: "", startDate: "", dueDate: "", priority: "MEDIUM", status: "NEW", ownerName: "" });
  const [clientList, setClientList] = useState<{ id: string; companyName: string }[]>([]);
  useEffect(() => {
    fetch("/api/admin/clients").then((r) => (r.ok ? r.json() : [])).then((d) => {
      const list = Array.isArray(d) ? d : [];
      setClientList(list);
      setForm((f) => { const c = list.find((x: { id: string }) => x.id === f.clientId); return c ? { ...f, clientName: c.companyName } : f; });
    }).catch(() => {});
  }, []);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name || !form.clientName) { setError("Name and client are required"); return; }
    setSaving(true); setError("");
    const res = await fetch("/api/admin/pipeline", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, clientId: form.clientId || null, budget: parseFloat(form.budget) || 0, startDate: form.startDate || null, dueDate: form.dueDate || null }),
    });
    if (res.ok) { onCreated(); onClose(); }
    else { const d = await res.json(); setError(typeof d.error === "string" ? d.error : "Failed"); }
    setSaving(false);
  }

  return (
    <>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <motion.div initial={{ opacity: 0, y: 20, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20, scale: 0.98 }} className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={(e) => e.stopPropagation()}>
        <div {...dialogProps} className="w-full max-w-lg bg-[var(--os-surface)] rounded-2xl border border-[var(--os-border)] shadow-xl max-h-[85vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
          <div className="flex items-center justify-between p-5 border-b border-[var(--os-hover)]">
            <h2 id={titleId} className="text-[16px] font-semibold text-[var(--os-text)]">New Project</h2>
            <button onClick={onClose} aria-label="Close" className="p-1.5 rounded-lg text-[var(--os-text-faint)] hover:text-[var(--os-text-muted)] hover:bg-[var(--os-hover)]"><X className="w-5 h-5" /></button>
          </div>
          <form onSubmit={handleSubmit} className="p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[12px] font-medium text-[var(--os-text-muted)] mb-1.5">Project Name *</label>
                <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required className="w-full px-3 py-2.5 bg-[var(--os-control-hover)] border border-[var(--os-control-border)] rounded-xl text-[13px] text-[var(--os-text)] focus:outline-none focus:ring-2 focus:ring-[#0077B3]/20" />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[var(--os-text-muted)] mb-1.5">Client *</label>
                <select aria-label="Client" value={form.clientId} onChange={(e) => { const c = clientList.find((x) => x.id === e.target.value); setForm((f) => ({ ...f, clientId: e.target.value, clientName: c ? c.companyName : f.clientName })); }}
                  className="mb-1.5 w-full px-3 py-2.5 bg-[var(--os-control-hover)] border border-[var(--os-control-border)] rounded-xl text-[13px] text-[var(--os-text)]">
                  <option value="">— Not a client yet (type a name) —</option>
                  {clientList.map((c) => <option key={c.id} value={c.id}>{c.companyName}</option>)}
                </select>
                {!form.clientId && <input value={form.clientName} onChange={(e) => setForm((f) => ({ ...f, clientName: e.target.value }))} required className="w-full px-3 py-2.5 bg-[var(--os-control-hover)] border border-[var(--os-control-border)] rounded-xl text-[13px] text-[var(--os-text)] focus:outline-none focus:ring-2 focus:ring-[#0077B3]/20" />}
              </div>
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[var(--os-text-muted)] mb-1.5">Services</label>
              <input value={form.services} onChange={(e) => setForm((f) => ({ ...f, services: e.target.value }))} placeholder="Website, SEO, Branding..." className="w-full px-3 py-2.5 bg-[var(--os-control-hover)] border border-[var(--os-control-border)] rounded-xl text-[13px] text-[var(--os-text)] focus:outline-none focus:ring-2 focus:ring-[#0077B3]/20" />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[var(--os-text-muted)] mb-1.5">Description</label>
              <textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} rows={2} className="w-full px-3 py-2.5 bg-[var(--os-control-hover)] border border-[var(--os-control-border)] rounded-xl text-[13px] text-[var(--os-text)] focus:outline-none focus:ring-2 focus:ring-[#0077B3]/20 resize-none" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[12px] font-medium text-[var(--os-text-muted)] mb-1.5">Budget (MAD)</label>
                <input type="number" value={form.budget} onChange={(e) => setForm((f) => ({ ...f, budget: e.target.value }))} className="w-full px-3 py-2.5 bg-[var(--os-control-hover)] border border-[var(--os-control-border)] rounded-xl text-[13px] text-[var(--os-text)] focus:outline-none focus:ring-2 focus:ring-[#0077B3]/20" />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[var(--os-text-muted)] mb-1.5">Start Date</label>
                <input type="date" value={form.startDate} onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))} className="w-full px-3 py-2.5 bg-[var(--os-control-hover)] border border-[var(--os-control-border)] rounded-xl text-[13px] text-[var(--os-text)] focus:outline-none focus:ring-2 focus:ring-[#0077B3]/20" />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[var(--os-text-muted)] mb-1.5">Due Date</label>
                <input type="date" value={form.dueDate} onChange={(e) => setForm((f) => ({ ...f, dueDate: e.target.value }))} className="w-full px-3 py-2.5 bg-[var(--os-control-hover)] border border-[var(--os-control-border)] rounded-xl text-[13px] text-[var(--os-text)] focus:outline-none focus:ring-2 focus:ring-[#0077B3]/20" />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[12px] font-medium text-[var(--os-text-muted)] mb-1.5">Priority</label>
                <select value={form.priority} onChange={(e) => setForm((f) => ({ ...f, priority: e.target.value }))} className="w-full px-3 py-2.5 bg-[var(--os-control-hover)] border border-[var(--os-control-border)] rounded-xl text-[13px] text-[var(--os-text)] focus:outline-none focus:ring-2 focus:ring-[#0077B3]/20 cursor-pointer">
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                  <option value="URGENT">Urgent</option>
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[var(--os-text-muted)] mb-1.5">Owner</label>
                <input value={form.ownerName} onChange={(e) => setForm((f) => ({ ...f, ownerName: e.target.value }))} placeholder="Team member name" className="w-full px-3 py-2.5 bg-[var(--os-control-hover)] border border-[var(--os-control-border)] rounded-xl text-[13px] text-[var(--os-text)] focus:outline-none focus:ring-2 focus:ring-[#0077B3]/20" />
              </div>
            </div>
            {error && <div className="px-3 py-2 bg-red-50 os-dark:bg-red-500/10 border border-red-100 os-dark:border-red-500/30 rounded-xl text-red-600 os-dark:text-red-400 text-[13px]">{error}</div>}
            <div className="flex gap-2 pt-2">
              <button type="submit" disabled={saving} className="os-btn-primary flex-1 py-2.5 rounded-xl text-[13px] font-medium flex items-center justify-center gap-2">
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                Create Project
              </button>
              <button type="button" onClick={onClose} className="px-5 py-2.5 bg-[var(--os-surface)] border border-[var(--os-control-border)] text-[var(--os-text-muted)] rounded-xl text-[13px] font-medium hover:bg-[var(--os-control-hover)] transition-colors">Cancel</button>
            </div>
          </form>
        </div>
      </motion.div>
    </>
  );
}

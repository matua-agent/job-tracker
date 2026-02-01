"use client";

import { useState, useEffect, useCallback } from "react";
import type { Application, ApplicationStatus } from "@/lib/types";
import { STATUS_CONFIG, KANBAN_COLUMNS } from "@/lib/types";
import {
  getApplications,
  addApplication,
  updateApplication,
  deleteApplication,
  getDashboardStats,
  getUpcomingFollowUps,
  addTimelineEvent,
} from "@/lib/storage";
import type { DashboardStats } from "@/lib/types";

type View = "kanban" | "list" | "stats";

/* ─── Add/Edit Modal ─── */
function ApplicationModal({
  app,
  onSave,
  onClose,
}: {
  app?: Application;
  onSave: (data: Partial<Application>) => void;
  onClose: () => void;
}) {
  const [company, setCompany] = useState(app?.company || "");
  const [role, setRole] = useState(app?.role || "");
  const [location, setLocation] = useState(app?.location || "");
  const [locationType, setLocationType] = useState<"remote" | "hybrid" | "onsite">(app?.locationType || "remote");
  const [url, setUrl] = useState(app?.url || "");
  const [salary, setSalary] = useState(app?.salary || "");
  const [status, setStatus] = useState<ApplicationStatus>(app?.status || "applied");
  const [priority, setPriority] = useState<"high" | "medium" | "low">(app?.priority || "medium");
  const [tags, setTags] = useState(app?.tags?.join(", ") || "");
  const [notes, setNotes] = useState(app?.notes || "");
  const [followUpDate, setFollowUpDate] = useState(app?.followUpDate || "");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!company.trim() || !role.trim()) return;
    onSave({
      company: company.trim(),
      role: role.trim(),
      location: location.trim(),
      locationType: locationType as Application["locationType"],
      url: url.trim() || undefined,
      salary: salary.trim() || undefined,
      status,
      priority: priority as Application["priority"],
      tags: tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      notes: notes.trim(),
      followUpDate: followUpDate || undefined,
      appliedDate: app?.appliedDate || new Date().toISOString().split("T")[0],
    });
    onClose();
  }

  const inputClass =
    "w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-emerald-500 focus:outline-none";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 modal-backdrop">
      <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
        <h3 className="text-lg font-bold mb-4">
          {app ? "Edit Application" : "Add Application"}
        </h3>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Company *</label>
              <input value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Stripe" className={inputClass} required />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Role *</label>
              <input value={role} onChange={(e) => setRole(e.target.value)} placeholder="Frontend Engineer" className={inputClass} required />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Location</label>
              <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Vancouver, BC" className={inputClass} />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Type</label>
              <select value={locationType} onChange={(e) => setLocationType(e.target.value as "remote" | "hybrid" | "onsite")} className={inputClass}>
                <option value="remote">Remote</option>
                <option value="hybrid">Hybrid</option>
                <option value="onsite">On-site</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Job URL</label>
              <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://..." className={inputClass} />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Salary Range</label>
              <input value={salary} onChange={(e) => setSalary(e.target.value)} placeholder="$120-150k" className={inputClass} />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Status</label>
              <select value={status} onChange={(e) => setStatus(e.target.value as ApplicationStatus)} className={inputClass}>
                {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
                  <option key={key} value={key}>{cfg.emoji} {cfg.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Priority</label>
              <select value={priority} onChange={(e) => setPriority(e.target.value as "high" | "medium" | "low")} className={inputClass}>
                <option value="high">🔴 High</option>
                <option value="medium">🟡 Medium</option>
                <option value="low">🟢 Low</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Follow Up</label>
              <input type="date" value={followUpDate} onChange={(e) => setFollowUpDate(e.target.value)} className={inputClass} />
            </div>
          </div>

          <div>
            <label className="block text-xs text-zinc-400 mb-1">Tags (comma separated)</label>
            <input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="react, startup, series-b" className={inputClass} />
          </div>

          <div>
            <label className="block text-xs text-zinc-400 mb-1">Notes</label>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} placeholder="Interview prep, contacts, insights..." className={inputClass} />
          </div>

          <div className="flex gap-2 justify-end pt-2">
            <button type="button" onClick={onClose} className="rounded-lg px-4 py-2 text-sm text-zinc-400 hover:text-zinc-200">
              Cancel
            </button>
            <button type="submit" className="rounded-lg bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-500">
              {app ? "Save Changes" : "Add Application"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ─── Detail Modal ─── */
function DetailModal({
  app,
  onUpdate,
  onDelete,
  onClose,
}: {
  app: Application;
  onUpdate: (id: string, updates: Partial<Application>) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}) {
  const [noteText, setNoteText] = useState("");
  const config = STATUS_CONFIG[app.status];

  function handleAddNote() {
    if (!noteText.trim()) return;
    addTimelineEvent(app.id, {
      date: new Date().toISOString(),
      type: "note",
      description: noteText.trim(),
    });
    setNoteText("");
    onUpdate(app.id, {}); // trigger refresh
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 modal-backdrop">
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="text-xl font-bold">{app.company}</h3>
            <p className="text-zinc-400">{app.role}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${config.bgColor}`}>
              {config.emoji} {config.label}
            </span>
            <button onClick={onClose} className="text-zinc-500 hover:text-zinc-300 text-lg">✕</button>
          </div>
        </div>

        {/* Info grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
          {app.location && (
            <div className="rounded-lg bg-zinc-800/60 p-3">
              <p className="text-[10px] text-zinc-500 uppercase">Location</p>
              <p className="text-sm">{app.location} ({app.locationType})</p>
            </div>
          )}
          {app.salary && (
            <div className="rounded-lg bg-zinc-800/60 p-3">
              <p className="text-[10px] text-zinc-500 uppercase">Salary</p>
              <p className="text-sm">{app.salary}</p>
            </div>
          )}
          <div className="rounded-lg bg-zinc-800/60 p-3">
            <p className="text-[10px] text-zinc-500 uppercase">Applied</p>
            <p className="text-sm">{new Date(app.appliedDate).toLocaleDateString("en-NZ", { month: "short", day: "numeric", year: "numeric" })}</p>
          </div>
          {app.followUpDate && (
            <div className="rounded-lg bg-zinc-800/60 p-3">
              <p className="text-[10px] text-zinc-500 uppercase">Follow Up</p>
              <p className="text-sm">{new Date(app.followUpDate).toLocaleDateString("en-NZ", { month: "short", day: "numeric" })}</p>
            </div>
          )}
        </div>

        {/* Quick status change */}
        <div className="mb-6">
          <p className="text-xs text-zinc-500 mb-2">Move to:</p>
          <div className="flex flex-wrap gap-1.5">
            {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
              <button
                key={key}
                onClick={() => onUpdate(app.id, { status: key as ApplicationStatus })}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium border transition-colors ${
                  app.status === key ? cfg.bgColor + " " + cfg.color : "border-zinc-700 text-zinc-500 hover:text-zinc-300"
                }`}
              >
                {cfg.emoji} {cfg.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tags */}
        {app.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-6">
            {app.tags.map((tag) => (
              <span key={tag} className="rounded-md bg-zinc-800 border border-zinc-700 px-2 py-0.5 text-xs text-zinc-400">
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Notes */}
        {app.notes && (
          <div className="rounded-lg bg-zinc-800/40 p-3 mb-6">
            <p className="text-xs text-zinc-500 mb-1">Notes</p>
            <p className="text-sm text-zinc-300 whitespace-pre-wrap">{app.notes}</p>
          </div>
        )}

        {/* Timeline */}
        <div className="mb-6">
          <h4 className="text-sm font-semibold mb-3">Timeline</h4>
          <div className="space-y-2">
            {[...app.events].reverse().map((event) => (
              <div key={event.id} className="flex items-start gap-3 text-sm">
                <div className="mt-0.5 w-2 h-2 rounded-full bg-zinc-600 shrink-0" />
                <div>
                  <p className="text-zinc-300">{event.description}</p>
                  <p className="text-xs text-zinc-600">
                    {new Date(event.date).toLocaleDateString("en-NZ", { month: "short", day: "numeric" })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Add note */}
        <div className="flex gap-2 mb-6">
          <input
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            placeholder="Add a note..."
            onKeyDown={(e) => e.key === "Enter" && handleAddNote()}
            className="flex-1 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-emerald-500 focus:outline-none"
          />
          <button onClick={handleAddNote} className="rounded-lg bg-zinc-800 border border-zinc-700 px-3 py-2 text-sm hover:border-zinc-600">
            Add
          </button>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-3 border-t border-zinc-800">
          {app.url && (
            <a href={app.url} target="_blank" rel="noopener noreferrer" className="text-sm text-emerald-400 hover:text-emerald-300">
              View Job Posting →
            </a>
          )}
          <button
            onClick={() => { onDelete(app.id); onClose(); }}
            className="text-sm text-red-400/60 hover:text-red-400"
          >
            Delete Application
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── Kanban Card ─── */
function KanbanCard({ app, onClick }: { app: Application; onClick: () => void }) {
  const priorityDot = app.priority === "high" ? "bg-red-400" : app.priority === "medium" ? "bg-amber-400" : "bg-green-400";

  return (
    <button
      onClick={onClick}
      className="app-card w-full text-left rounded-xl border border-zinc-800/80 bg-zinc-900/60 p-3 hover:bg-zinc-900/80"
    >
      <div className="flex items-center gap-2 mb-1.5">
        <div className={`w-1.5 h-1.5 rounded-full ${priorityDot}`} />
        <span className="font-medium text-sm truncate">{app.company}</span>
      </div>
      <p className="text-xs text-zinc-400 truncate mb-2">{app.role}</p>
      <div className="flex items-center justify-between">
        <div className="flex gap-1">
          {app.tags.slice(0, 2).map((t) => (
            <span key={t} className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] text-zinc-500">{t}</span>
          ))}
        </div>
        {app.locationType === "remote" && <span className="text-[10px] text-zinc-600">🌍</span>}
      </div>
    </button>
  );
}

/* ─── Kanban Board ─── */
function KanbanBoard({
  apps,
  onSelect,
  onStatusChange,
}: {
  apps: Application[];
  onSelect: (app: Application) => void;
  onStatusChange: (id: string, status: ApplicationStatus) => void;
}) {
  return (
    <div className="kanban-board">
      {KANBAN_COLUMNS.map((status) => {
        const cfg = STATUS_CONFIG[status];
        const columnApps = apps
          .filter((a) => a.status === status)
          .sort((a, b) => {
            const pr = { high: 0, medium: 1, low: 2 };
            return pr[a.priority] - pr[b.priority];
          });

        return (
          <div key={status} className="kanban-column">
            <div className="flex items-center justify-between mb-3 px-1">
              <div className="flex items-center gap-2">
                <span className="text-sm">{cfg.emoji}</span>
                <span className="text-sm font-medium text-zinc-300">{cfg.label}</span>
              </div>
              <span className="rounded-full bg-zinc-800 px-2 py-0.5 text-xs text-zinc-500">
                {columnApps.length}
              </span>
            </div>
            <div className="space-y-2 min-h-[100px] rounded-xl bg-zinc-900/20 p-2">
              {columnApps.map((app) => (
                <KanbanCard key={app.id} app={app} onClick={() => onSelect(app)} />
              ))}
              {columnApps.length === 0 && (
                <p className="text-center text-xs text-zinc-700 py-6">No applications</p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ─── List View ─── */
function ListView({
  apps,
  onSelect,
}: {
  apps: Application[];
  onSelect: (app: Application) => void;
}) {
  const [sort, setSort] = useState<"date" | "company" | "status">("date");
  const sorted = [...apps].sort((a, b) => {
    if (sort === "date") return b.appliedDate.localeCompare(a.appliedDate);
    if (sort === "company") return a.company.localeCompare(b.company);
    return STATUS_CONFIG[a.status].order - STATUS_CONFIG[b.status].order;
  });

  return (
    <div>
      <div className="flex gap-2 mb-4">
        {(["date", "company", "status"] as const).map((s) => (
          <button
            key={s}
            onClick={() => setSort(s)}
            className={`rounded-lg px-3 py-1 text-xs font-medium ${sort === s ? "bg-zinc-700 text-white" : "bg-zinc-800/50 text-zinc-500 hover:text-zinc-300"}`}
          >
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>
      <div className="space-y-2">
        {sorted.map((app) => {
          const cfg = STATUS_CONFIG[app.status];
          return (
            <button
              key={app.id}
              onClick={() => onSelect(app)}
              className="app-card w-full text-left rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 flex items-center gap-4"
            >
              <div className={`w-2 h-2 rounded-full ${app.priority === "high" ? "bg-red-400" : app.priority === "medium" ? "bg-amber-400" : "bg-green-400"}`} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-sm">{app.company}</span>
                  <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${cfg.bgColor} ${cfg.color}`}>
                    {cfg.label}
                  </span>
                </div>
                <p className="text-xs text-zinc-400 truncate">{app.role}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-xs text-zinc-500">
                  {new Date(app.appliedDate).toLocaleDateString("en-NZ", { month: "short", day: "numeric" })}
                </p>
                {app.location && <p className="text-[10px] text-zinc-600">{app.location}</p>}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ─── Stats Dashboard ─── */
function StatsDashboard({ stats }: { stats: DashboardStats }) {
  const maxByStatus = Math.max(...Object.values(stats.byStatus), 1);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Key metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Total", value: stats.total, color: "text-zinc-100" },
          { label: "Active", value: stats.active, color: "text-emerald-400" },
          { label: "Response Rate", value: `${stats.responseRate}%`, color: "text-blue-400" },
          { label: "This Week", value: stats.thisWeek, color: "text-purple-400" },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-4 text-center">
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-zinc-500 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Pipeline funnel */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5">
        <h3 className="text-sm font-semibold mb-4">Pipeline</h3>
        <div className="space-y-2">
          {Object.entries(STATUS_CONFIG).map(([key, cfg]) => {
            const count = stats.byStatus[key as ApplicationStatus] || 0;
            const width = Math.max((count / maxByStatus) * 100, 2);
            return (
              <div key={key} className="flex items-center gap-3">
                <span className="w-24 text-xs text-zinc-400 shrink-0">{cfg.emoji} {cfg.label}</span>
                <div className="flex-1 h-6 bg-zinc-800/40 rounded-lg overflow-hidden">
                  <div
                    className={`h-full rounded-lg ${key === "offer" ? "bg-emerald-500/40" : key === "rejected" ? "bg-red-500/30" : "bg-blue-500/30"} flex items-center px-2`}
                    style={{ width: `${width}%`, minWidth: count > 0 ? "28px" : "0" }}
                  >
                    {count > 0 && <span className="text-xs font-medium">{count}</span>}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Additional stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {stats.avgDaysToResponse > 0 && (
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5">
            <h3 className="text-sm font-semibold mb-2">Avg Response Time</h3>
            <p className="text-3xl font-bold text-amber-400">{stats.avgDaysToResponse}</p>
            <p className="text-xs text-zinc-500">days</p>
          </div>
        )}
        {stats.topTags.length > 0 && (
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5">
            <h3 className="text-sm font-semibold mb-3">Top Tags</h3>
            <div className="flex flex-wrap gap-1.5">
              {stats.topTags.map((t) => (
                <span key={t.tag} className="rounded-md bg-zinc-800 border border-zinc-700 px-2 py-0.5 text-xs text-zinc-400">
                  {t.tag} ({t.count})
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── Page ─── */
export default function HomePage() {
  const [view, setView] = useState<View>("kanban");
  const [apps, setApps] = useState<Application[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [followUps, setFollowUps] = useState<Application[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editApp, setEditApp] = useState<Application | undefined>();
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const refresh = useCallback(() => {
    const all = getApplications();
    setApps(all);
    setStats(getDashboardStats());
    setFollowUps(getUpcomingFollowUps());
    // Refresh selected app if open
    if (selectedApp) {
      const updated = all.find((a) => a.id === selectedApp.id);
      if (updated) setSelectedApp(updated);
    }
  }, [selectedApp]);

  useEffect(() => { refresh(); }, []);

  function handleAdd(data: Partial<Application>) {
    addApplication(data as Parameters<typeof addApplication>[0]);
    refresh();
  }

  function handleEdit(data: Partial<Application>) {
    if (editApp) {
      updateApplication(editApp.id, data);
      setEditApp(undefined);
      refresh();
    }
  }

  function handleUpdate(id: string, updates: Partial<Application>) {
    updateApplication(id, updates);
    refresh();
  }

  function handleDelete(id: string) {
    deleteApplication(id);
    setSelectedApp(null);
    refresh();
  }

  function handleStatusChange(id: string, status: ApplicationStatus) {
    updateApplication(id, { status });
    refresh();
  }

  const filtered = apps.filter((a) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      a.company.toLowerCase().includes(q) ||
      a.role.toLowerCase().includes(q) ||
      a.tags.some((t) => t.toLowerCase().includes(q)) ||
      a.location.toLowerCase().includes(q)
    );
  });

  const views: { id: View; label: string }[] = [
    { id: "kanban", label: "📋 Board" },
    { id: "list", label: "📄 List" },
    { id: "stats", label: "📊 Stats" },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:py-12">
      {/* Header */}
      <header className="mb-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              JobTracker
            </h1>
            <p className="text-sm text-zinc-400 mt-1">
              {apps.length} application{apps.length !== 1 ? "s" : ""} ·{" "}
              {apps.filter((a) => !["rejected", "withdrawn"].includes(a.status)).length} active
            </p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500 transition-colors"
          >
            + Add Application
          </button>
        </div>
      </header>

      {/* Follow-up alerts */}
      {followUps.length > 0 && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 mb-6">
          <p className="text-sm font-medium text-amber-300 mb-2">
            📅 Follow-ups due ({followUps.length})
          </p>
          <div className="flex flex-wrap gap-2">
            {followUps.map((app) => (
              <button
                key={app.id}
                onClick={() => setSelectedApp(app)}
                className="rounded-lg bg-amber-500/10 border border-amber-500/30 px-3 py-1 text-xs text-amber-200 hover:bg-amber-500/20"
              >
                {app.company} — {app.role}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Toolbar */}
      <div className="flex items-center justify-between flex-wrap gap-3 mb-6">
        <div className="flex gap-1 border-b border-zinc-800">
          {views.map((v) => (
            <button
              key={v.id}
              onClick={() => setView(v.id)}
              className={`px-4 py-2.5 text-sm font-medium transition-colors border-b-2 -mb-px ${
                view === v.id
                  ? "border-emerald-500 text-emerald-400"
                  : "border-transparent text-zinc-500 hover:text-zinc-300"
              }`}
            >
              {v.label}
            </button>
          ))}
        </div>
        {view !== "stats" && (
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search..."
            className="rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-1.5 text-sm text-zinc-100 placeholder-zinc-500 focus:border-emerald-500 focus:outline-none w-48"
          />
        )}
      </div>

      {/* Content */}
      {view === "kanban" && (
        <KanbanBoard apps={filtered} onSelect={setSelectedApp} onStatusChange={handleStatusChange} />
      )}
      {view === "list" && <ListView apps={filtered} onSelect={setSelectedApp} />}
      {view === "stats" && stats && <StatsDashboard stats={stats} />}

      {/* Empty state */}
      {apps.length === 0 && view !== "stats" && (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-12 text-center">
          <p className="text-zinc-500 text-lg mb-2">No applications yet</p>
          <p className="text-zinc-600 text-sm mb-4">
            Start tracking your job search
          </p>
          <button
            onClick={() => setShowAddModal(true)}
            className="rounded-lg bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-500"
          >
            + Add Your First Application
          </button>
        </div>
      )}

      {/* Modals */}
      {showAddModal && (
        <ApplicationModal
          onSave={handleAdd}
          onClose={() => setShowAddModal(false)}
        />
      )}
      {editApp && (
        <ApplicationModal
          app={editApp}
          onSave={handleEdit}
          onClose={() => setEditApp(undefined)}
        />
      )}
      {selectedApp && (
        <DetailModal
          app={selectedApp}
          onUpdate={handleUpdate}
          onDelete={handleDelete}
          onClose={() => setSelectedApp(null)}
        />
      )}

      {/* Footer */}
      <footer className="mt-12 pt-6 border-t border-zinc-800/50 text-center text-xs text-zinc-600">
        <p>JobTracker — Ship applications like you ship code.</p>
      </footer>
    </div>
  );
}

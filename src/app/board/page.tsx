"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Application, ApplicationStatus } from "@/lib/types";
import { STATUS_CONFIG, KANBAN_COLUMNS } from "@/lib/types";
import {
  getApplications,
  addApplication,
  updateApplication,
  deleteApplication,
} from "@/lib/storage";
import ApplicationModal from "@/components/ApplicationModal";
import PageHeader from "@/components/PageHeader";

/* ─── Kanban Card ─── */
function KanbanCard({
  app,
  onClick,
}: {
  app: Application;
  onClick: () => void;
}) {
  const priorityDot =
    app.priority === "high"
      ? "bg-red-400"
      : app.priority === "medium"
        ? "bg-amber-400"
        : "bg-green-400";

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
            <span
              key={t}
              className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] text-zinc-500"
            >
              {t}
            </span>
          ))}
        </div>
        <div className="flex items-center gap-1.5">
          {app.followUpDate && (
            <span className="text-[10px] text-amber-400/60">📅</span>
          )}
          {app.locationType === "remote" && (
            <span className="text-[10px] text-zinc-600">🌍</span>
          )}
        </div>
      </div>
    </button>
  );
}

/* ─── Kanban Board ─── */
function KanbanBoard({
  apps,
  onSelect,
}: {
  apps: Application[];
  onSelect: (app: Application) => void;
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
                <span className="text-sm font-medium text-zinc-300">
                  {cfg.label}
                </span>
              </div>
              <span className="rounded-full bg-zinc-800 px-2 py-0.5 text-xs text-zinc-500">
                {columnApps.length}
              </span>
            </div>
            <div className="space-y-2 min-h-[120px] rounded-xl bg-zinc-900/20 p-2 border border-zinc-800/30">
              {columnApps.map((app) => (
                <KanbanCard
                  key={app.id}
                  app={app}
                  onClick={() => onSelect(app)}
                />
              ))}
              {columnApps.length === 0 && (
                <p className="text-center text-xs text-zinc-700 py-8">
                  Drop here
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ─── Board Page ─── */
export default function BoardPage() {
  const router = useRouter();
  const [apps, setApps] = useState<Application[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const refresh = useCallback(() => {
    setApps(getApplications());
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  function handleAdd(data: Partial<Application>) {
    addApplication(data as Parameters<typeof addApplication>[0]);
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

  // Count active (exclude rejected/withdrawn)
  const activeCount = apps.filter(
    (a) => !["rejected", "withdrawn"].includes(a.status)
  ).length;

  return (
    <div className="px-4 pt-6 sm:pt-8">
      <div className="mx-auto max-w-7xl">
        <PageHeader
          title="Board"
          subtitle={`${activeCount} active · ${apps.length} total`}
          action={
            <button
              onClick={() => setShowAddModal(true)}
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500 transition-colors"
            >
              + Add
            </button>
          }
        />

        {/* Search */}
        <div className="mb-5">
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search applications..."
            className="w-full sm:w-64 rounded-lg border border-zinc-700 bg-zinc-800/80 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-emerald-500 focus:outline-none transition-colors"
          />
        </div>

        {/* Board */}
        <KanbanBoard
          apps={filtered}
          onSelect={(app) => router.push(`/applications/${app.id}`)}
        />

        {/* Empty state */}
        {apps.length === 0 && (
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-12 text-center mt-8">
            <p className="text-4xl mb-3">📋</p>
            <p className="text-zinc-400 text-lg mb-2">Your board is empty</p>
            <p className="text-zinc-600 text-sm mb-5">
              Add your first application to get started
            </p>
            <button
              onClick={() => setShowAddModal(true)}
              className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 transition-colors"
            >
              + Add Application
            </button>
          </div>
        )}
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <ApplicationModal
          onSave={handleAdd}
          onClose={() => setShowAddModal(false)}
        />
      )}
    </div>
  );
}

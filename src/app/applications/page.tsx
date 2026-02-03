"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import type { Application, ApplicationStatus } from "@/lib/types";
import { STATUS_CONFIG } from "@/lib/types";
import { getApplications, addApplication } from "@/lib/storage";
import ApplicationModal from "@/components/ApplicationModal";
import PageHeader from "@/components/PageHeader";

type SortKey = "date" | "company" | "status" | "priority";
type FilterStatus = "all" | ApplicationStatus;

export default function ApplicationsPage() {
  const [apps, setApps] = useState<Application[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortKey>("date");
  const [filterStatus, setFilterStatus] = useState<FilterStatus>("all");
  const [filterLocationType, setFilterLocationType] = useState<
    "all" | "remote" | "hybrid" | "onsite"
  >("all");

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

  // Filter
  let filtered = apps.filter((a) => {
    if (filterStatus !== "all" && a.status !== filterStatus) return false;
    if (filterLocationType !== "all" && a.locationType !== filterLocationType)
      return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        a.company.toLowerCase().includes(q) ||
        a.role.toLowerCase().includes(q) ||
        a.tags.some((t) => t.toLowerCase().includes(q)) ||
        a.location.toLowerCase().includes(q)
      );
    }
    return true;
  });

  // Sort
  filtered = [...filtered].sort((a, b) => {
    switch (sortBy) {
      case "date":
        return b.appliedDate.localeCompare(a.appliedDate);
      case "company":
        return a.company.localeCompare(b.company);
      case "status":
        return STATUS_CONFIG[a.status].order - STATUS_CONFIG[b.status].order;
      case "priority": {
        const pr = { high: 0, medium: 1, low: 2 };
        return pr[a.priority] - pr[b.priority];
      }
      default:
        return 0;
    }
  });

  const selectClass =
    "rounded-lg border border-zinc-700 bg-zinc-800/80 px-2.5 py-1.5 text-xs text-zinc-300 focus:border-emerald-500 focus:outline-none transition-colors appearance-none";

  return (
    <div className="mx-auto max-w-2xl px-4 pt-6 sm:pt-8">
      <PageHeader
        title="Applications"
        subtitle={`${filtered.length} of ${apps.length} shown`}
        action={
          <button
            onClick={() => setShowAddModal(true)}
            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500 transition-colors"
          >
            + Add
          </button>
        }
      />

      {/* Filters & Search */}
      <div className="space-y-3 mb-5">
        <input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search company, role, tags..."
          className="w-full rounded-lg border border-zinc-700 bg-zinc-800/80 px-3 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:border-emerald-500 focus:outline-none transition-colors"
        />
        <div className="flex flex-wrap gap-2">
          {/* Sort */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
            className={selectClass}
          >
            <option value="date">Sort: Date</option>
            <option value="company">Sort: Company</option>
            <option value="status">Sort: Status</option>
            <option value="priority">Sort: Priority</option>
          </select>

          {/* Status filter */}
          <select
            value={filterStatus}
            onChange={(e) =>
              setFilterStatus(e.target.value as FilterStatus)
            }
            className={selectClass}
          >
            <option value="all">All statuses</option>
            {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
              <option key={key} value={key}>
                {cfg.emoji} {cfg.label}
              </option>
            ))}
          </select>

          {/* Location type filter */}
          <select
            value={filterLocationType}
            onChange={(e) =>
              setFilterLocationType(
                e.target.value as "all" | "remote" | "hybrid" | "onsite"
              )
            }
            className={selectClass}
          >
            <option value="all">All types</option>
            <option value="remote">🌍 Remote</option>
            <option value="hybrid">🏢 Hybrid</option>
            <option value="onsite">📍 On-site</option>
          </select>

          {/* Clear filters */}
          {(filterStatus !== "all" ||
            filterLocationType !== "all" ||
            searchQuery) && (
            <button
              onClick={() => {
                setFilterStatus("all");
                setFilterLocationType("all");
                setSearchQuery("");
              }}
              className="rounded-lg border border-zinc-700 bg-zinc-800/80 px-2.5 py-1.5 text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
            >
              Clear ✕
            </button>
          )}
        </div>
      </div>

      {/* List */}
      <div className="space-y-2">
        {filtered.map((app, i) => {
          const cfg = STATUS_CONFIG[app.status];
          const priorityDot =
            app.priority === "high"
              ? "bg-red-400"
              : app.priority === "medium"
                ? "bg-amber-400"
                : "bg-green-400";

          return (
            <Link
              key={app.id}
              href={`/applications/${app.id}`}
              className="app-card block rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 animate-fade-in"
              style={{ animationDelay: `${Math.min(i * 30, 300)}ms`, opacity: 0 }}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${priorityDot}`}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium text-sm">{app.company}</span>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${cfg.bgColor} ${cfg.color}`}
                    >
                      {cfg.label}
                    </span>
                    {app.locationType === "remote" && (
                      <span className="text-[10px] text-zinc-600">
                        🌍 Remote
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-zinc-400 mt-0.5 truncate">
                    {app.role}
                    {app.salary && (
                      <span className="text-zinc-600"> · {app.salary}</span>
                    )}
                  </p>
                  {app.tags.length > 0 && (
                    <div className="flex gap-1 mt-2">
                      {app.tags.slice(0, 3).map((t) => (
                        <span
                          key={t}
                          className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] text-zinc-500"
                        >
                          {t}
                        </span>
                      ))}
                      {app.tags.length > 3 && (
                        <span className="text-[10px] text-zinc-600">
                          +{app.tags.length - 3}
                        </span>
                      )}
                    </div>
                  )}
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs text-zinc-500">
                    {new Date(app.appliedDate).toLocaleDateString("en-NZ", {
                      month: "short",
                      day: "numeric",
                    })}
                  </p>
                  {app.location && (
                    <p className="text-[10px] text-zinc-600 mt-0.5">
                      {app.location}
                    </p>
                  )}
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Empty states */}
      {filtered.length === 0 && apps.length > 0 && (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-8 text-center">
          <p className="text-zinc-500 mb-2">No matching applications</p>
          <button
            onClick={() => {
              setFilterStatus("all");
              setFilterLocationType("all");
              setSearchQuery("");
            }}
            className="text-sm text-emerald-400 hover:text-emerald-300"
          >
            Clear filters
          </button>
        </div>
      )}

      {apps.length === 0 && (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-12 text-center">
          <p className="text-4xl mb-3">📄</p>
          <p className="text-zinc-400 text-lg mb-2">No applications yet</p>
          <p className="text-zinc-600 text-sm mb-5">
            Start tracking your job search
          </p>
          <button
            onClick={() => setShowAddModal(true)}
            className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 transition-colors"
          >
            + Add Application
          </button>
        </div>
      )}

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

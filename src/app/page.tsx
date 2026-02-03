"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import type { Application, ApplicationStatus } from "@/lib/types";
import { STATUS_CONFIG, EVENT_ICONS } from "@/lib/types";
import {
  getApplications,
  getDashboardStats,
  getUpcomingFollowUps,
  getRecentActivity,
} from "@/lib/storage";
import type { DashboardStats } from "@/lib/types";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

function CustomTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-xs shadow-xl">
      <p className="text-zinc-400 mb-1">{label}</p>
      <p className="font-semibold text-emerald-400">{payload[0].value} applications</p>
    </div>
  );
}

export default function DashboardPage() {
  const [apps, setApps] = useState<Application[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [followUps, setFollowUps] = useState<Application[]>([]);
  const [recentActivity, setRecentActivity] = useState<
    { app: Application; event: { id: string; date: string; type: string; description: string } }[]
  >([]);

  useEffect(() => {
    setApps(getApplications());
    setStats(getDashboardStats());
    setFollowUps(getUpcomingFollowUps());
    setRecentActivity(getRecentActivity(10));
  }, []);

  if (!stats) return null;

  const funnelData = Object.entries(STATUS_CONFIG)
    .filter(([key]) => !["rejected", "withdrawn"].includes(key))
    .map(([key, cfg]) => ({
      name: cfg.label,
      emoji: cfg.emoji,
      count: stats.byStatus[key as ApplicationStatus] || 0,
    }));

  const maxFunnel = Math.max(...funnelData.map((d) => d.count), 1);

  return (
    <div className="mx-auto max-w-2xl px-4 pt-6 sm:pt-8">
      {/* Header */}
      <header className="mb-6 animate-fade-in">
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-sm text-zinc-400 mt-1">
          {apps.length} application{apps.length !== 1 ? "s" : ""} tracked
        </p>
      </header>

      {/* Stats cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6 animate-fade-in stagger-1" style={{ opacity: 0 }}>
        {[
          {
            label: "Total",
            value: stats.total,
            color: "text-zinc-100",
            bg: "from-zinc-800/80 to-zinc-800/40",
          },
          {
            label: "Active",
            value: stats.active,
            color: "text-emerald-400",
            bg: "from-emerald-500/10 to-emerald-500/5",
          },
          {
            label: "Response Rate",
            value: `${stats.responseRate}%`,
            color: "text-blue-400",
            bg: "from-blue-500/10 to-blue-500/5",
          },
          {
            label: "This Week",
            value: stats.thisWeek,
            color: "text-purple-400",
            bg: "from-purple-500/10 to-purple-500/5",
          },
        ].map((s) => (
          <div
            key={s.label}
            className={`rounded-xl border border-zinc-800/80 bg-gradient-to-br ${s.bg} p-4`}
          >
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-[11px] text-zinc-500 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Follow-up alerts */}
      {followUps.length > 0 && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 mb-6 animate-fade-in stagger-2" style={{ opacity: 0 }}>
          <p className="text-sm font-semibold text-amber-300 mb-2">
            📅 Follow-ups due
          </p>
          <div className="space-y-2">
            {followUps.map((app) => (
              <Link
                key={app.id}
                href={`/applications/${app.id}`}
                className="flex items-center justify-between rounded-lg bg-amber-500/10 border border-amber-500/20 px-3 py-2 text-sm hover:bg-amber-500/15 transition-colors"
              >
                <div>
                  <span className="font-medium text-amber-200">
                    {app.company}
                  </span>
                  <span className="text-amber-300/60 ml-2 text-xs">
                    {app.role}
                  </span>
                </div>
                <span className="text-xs text-amber-400/60">
                  {app.followUpDate}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Pipeline funnel */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5 mb-6 animate-fade-in stagger-3" style={{ opacity: 0 }}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold">Pipeline</h2>
          <Link
            href="/board"
            className="text-xs text-emerald-400 hover:text-emerald-300 transition-colors"
          >
            View board →
          </Link>
        </div>
        <div className="space-y-2">
          {funnelData.map((d) => {
            const width = Math.max((d.count / maxFunnel) * 100, 4);
            return (
              <div key={d.name} className="flex items-center gap-3">
                <span className="w-28 text-xs text-zinc-400 shrink-0 flex items-center gap-1.5">
                  <span>{d.emoji}</span>
                  <span>{d.name}</span>
                </span>
                <div className="flex-1 h-7 bg-zinc-800/40 rounded-lg overflow-hidden">
                  <div
                    className="h-full rounded-lg bg-emerald-500/25 flex items-center px-2.5 transition-all duration-500"
                    style={{ width: `${width}%`, minWidth: d.count > 0 ? "32px" : "0" }}
                  >
                    {d.count > 0 && (
                      <span className="text-xs font-semibold text-emerald-300">
                        {d.count}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent activity */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5 mb-6 animate-fade-in stagger-4" style={{ opacity: 0 }}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold">Recent Activity</h2>
          <Link
            href="/applications"
            className="text-xs text-emerald-400 hover:text-emerald-300 transition-colors"
          >
            View all →
          </Link>
        </div>
        {recentActivity.length === 0 ? (
          <p className="text-sm text-zinc-600 py-4 text-center">
            No activity yet
          </p>
        ) : (
          <div className="space-y-3">
            {recentActivity.map((item) => (
              <Link
                key={item.event.id}
                href={`/applications/${item.app.id}`}
                className="flex items-start gap-3 rounded-lg px-2 py-1.5 -mx-2 hover:bg-zinc-800/40 transition-colors"
              >
                <span className="text-sm mt-0.5 shrink-0">
                  {EVENT_ICONS[item.event.type as keyof typeof EVENT_ICONS] || "📝"}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-zinc-300 truncate">
                    <span className="font-medium">{item.app.company}</span>
                    <span className="text-zinc-500"> — </span>
                    <span className="text-zinc-400">
                      {item.event.description}
                    </span>
                  </p>
                  <p className="text-[10px] text-zinc-600 mt-0.5">
                    {new Date(item.event.date).toLocaleDateString("en-NZ", {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Additional stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
        {stats.avgDaysToResponse > 0 && (
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5 animate-fade-in">
            <h3 className="text-xs text-zinc-500 mb-2">Avg Response Time</h3>
            <p className="text-3xl font-bold text-amber-400">
              {stats.avgDaysToResponse}
              <span className="text-sm font-normal text-zinc-500 ml-1">
                days
              </span>
            </p>
          </div>
        )}
        {stats.topTags.length > 0 && (
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5 animate-fade-in">
            <h3 className="text-xs text-zinc-500 mb-3">Top Tags</h3>
            <div className="flex flex-wrap gap-1.5">
              {stats.topTags.map((t) => (
                <span
                  key={t.tag}
                  className="rounded-md bg-zinc-800 border border-zinc-700 px-2 py-0.5 text-xs text-zinc-400"
                >
                  {t.tag}{" "}
                  <span className="text-zinc-600">({t.count})</span>
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Empty state */}
      {apps.length === 0 && (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-12 text-center mb-8">
          <p className="text-4xl mb-3">📋</p>
          <p className="text-zinc-400 text-lg mb-2">No applications yet</p>
          <p className="text-zinc-600 text-sm mb-5">
            Start tracking your job search
          </p>
          <Link
            href="/board"
            className="inline-block rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 transition-colors"
          >
            Go to Board →
          </Link>
        </div>
      )}
    </div>
  );
}

"use client";

import { useState, useEffect } from "react";
import type { ApplicationStatus } from "@/lib/types";
import { STATUS_CONFIG } from "@/lib/types";
import {
  getApplications,
  getDashboardStats,
  getWeeklyData,
  getMonthlyData,
} from "@/lib/storage";
import type { DashboardStats } from "@/lib/types";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from "recharts";
import PageHeader from "@/components/PageHeader";

const PIE_COLORS: Record<string, string> = {
  bookmarked: "#a1a1aa",
  applied: "#60a5fa",
  "phone-screen": "#22d3ee",
  technical: "#a78bfa",
  final: "#fbbf24",
  offer: "#34d399",
  rejected: "#f87171",
  withdrawn: "#71717a",
};

function CustomTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color?: string }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-xs shadow-xl">
      {label && <p className="text-zinc-400 mb-1">{label}</p>}
      {payload.map((p, i) => (
        <p key={i} className="font-semibold" style={{ color: p.color || "#34d399" }}>
          {p.name}: {p.value}
        </p>
      ))}
    </div>
  );
}

function PieTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ name: string; value: number; payload: { fill: string } }>;
}) {
  if (!active || !payload?.length) return null;
  const p = payload[0];
  return (
    <div className="rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-xs shadow-xl">
      <p className="font-semibold" style={{ color: p.payload.fill }}>
        {p.name}: {p.value}
      </p>
    </div>
  );
}

export default function AnalyticsPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [weeklyData, setWeeklyData] = useState<{ week: string; count: number }[]>([]);
  const [monthlyData, setMonthlyData] = useState<{ month: string; count: number; responses: number }[]>([]);
  const [totalApps, setTotalApps] = useState(0);

  useEffect(() => {
    const apps = getApplications();
    setTotalApps(apps.length);
    setStats(getDashboardStats());
    setWeeklyData(getWeeklyData(12));
    setMonthlyData(getMonthlyData(6));
  }, []);

  if (!stats)
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-zinc-600">Loading...</div>
      </div>
    );

  // Status distribution for pie chart
  const statusData = Object.entries(stats.byStatus)
    .filter(([, count]) => count > 0)
    .map(([status, count]) => ({
      name: STATUS_CONFIG[status as ApplicationStatus].label,
      value: count,
      fill: PIE_COLORS[status] || "#71717a",
    }));

  // Pipeline funnel
  const funnelData = Object.entries(STATUS_CONFIG).map(([key, cfg]) => ({
    name: cfg.label,
    emoji: cfg.emoji,
    count: stats.byStatus[key as ApplicationStatus] || 0,
  }));
  const maxFunnel = Math.max(...funnelData.map((d) => d.count), 1);

  return (
    <div className="mx-auto max-w-2xl px-4 pt-6 sm:pt-8">
      <PageHeader title="Analytics" subtitle={`${totalApps} total applications`} />

      {/* Key metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6 animate-fade-in">
        {[
          {
            label: "Total",
            value: stats.total,
            color: "text-zinc-100",
            accent: "bg-zinc-500",
          },
          {
            label: "Active",
            value: stats.active,
            color: "text-emerald-400",
            accent: "bg-emerald-500",
          },
          {
            label: "Response Rate",
            value: `${stats.responseRate}%`,
            color: "text-blue-400",
            accent: "bg-blue-500",
          },
          {
            label: "Avg Response",
            value: stats.avgDaysToResponse > 0 ? `${stats.avgDaysToResponse}d` : "—",
            color: "text-amber-400",
            accent: "bg-amber-500",
          },
        ].map((s) => (
          <div
            key={s.label}
            className="rounded-xl border border-zinc-800/80 bg-zinc-900/60 p-4 relative overflow-hidden"
          >
            <div
              className={`absolute top-0 left-0 w-full h-0.5 ${s.accent} opacity-40`}
            />
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-[11px] text-zinc-500 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Applications over time */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5 mb-6 animate-fade-in stagger-1" style={{ opacity: 0 }}>
        <h2 className="text-sm font-semibold mb-4">
          Applications Per Week
          <span className="text-zinc-600 font-normal ml-2">(last 12 weeks)</span>
        </h2>
        {weeklyData.some((d) => d.count > 0) ? (
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={weeklyData} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
              <XAxis
                dataKey="week"
                tick={{ fill: "#71717a", fontSize: 10 }}
                axisLine={{ stroke: "#27272a" }}
                tickLine={false}
                interval="preserveStartEnd"
              />
              <YAxis
                tick={{ fill: "#71717a", fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(16, 185, 129, 0.05)" }} />
              <Bar
                dataKey="count"
                name="Applications"
                fill="#34d399"
                radius={[4, 4, 0, 0]}
                maxBarSize={40}
              />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-sm text-zinc-600 py-8 text-center">
            No data yet — start adding applications!
          </p>
        )}
      </div>

      {/* Monthly trend with responses */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5 mb-6 animate-fade-in stagger-2" style={{ opacity: 0 }}>
        <h2 className="text-sm font-semibold mb-4">
          Monthly Trend
          <span className="text-zinc-600 font-normal ml-2">(apps vs responses)</span>
        </h2>
        {monthlyData.some((d) => d.count > 0) ? (
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={monthlyData} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
              <XAxis
                dataKey="month"
                tick={{ fill: "#71717a", fontSize: 11 }}
                axisLine={{ stroke: "#27272a" }}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: "#71717a", fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="count"
                name="Applied"
                stroke="#34d399"
                fill="#34d399"
                fillOpacity={0.15}
                strokeWidth={2}
              />
              <Area
                type="monotone"
                dataKey="responses"
                name="Responses"
                stroke="#60a5fa"
                fill="#60a5fa"
                fillOpacity={0.1}
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-sm text-zinc-600 py-8 text-center">
            No data yet
          </p>
        )}
        <div className="flex gap-4 mt-3 justify-center">
          <div className="flex items-center gap-1.5 text-[10px] text-zinc-500">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
            Applied
          </div>
          <div className="flex items-center gap-1.5 text-[10px] text-zinc-500">
            <div className="w-2.5 h-2.5 rounded-full bg-blue-400" />
            Responses
          </div>
        </div>
      </div>

      {/* Two-column: Status distribution + Pipeline funnel */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        {/* Status pie */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5 animate-fade-in stagger-3" style={{ opacity: 0 }}>
          <h2 className="text-sm font-semibold mb-4">Status Distribution</h2>
          {statusData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={70}
                    paddingAngle={3}
                    dataKey="value"
                    stroke="none"
                  >
                    {statusData.map((entry, i) => (
                      <Cell key={i} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip content={<PieTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-wrap gap-x-3 gap-y-1 justify-center mt-2">
                {statusData.map((d) => (
                  <div
                    key={d.name}
                    className="flex items-center gap-1 text-[10px] text-zinc-500"
                  >
                    <div
                      className="w-2 h-2 rounded-full"
                      style={{ background: d.fill }}
                    />
                    {d.name}
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="text-sm text-zinc-600 py-8 text-center">
              No data yet
            </p>
          )}
        </div>

        {/* Pipeline funnel */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5 animate-fade-in stagger-4" style={{ opacity: 0 }}>
          <h2 className="text-sm font-semibold mb-4">Pipeline Funnel</h2>
          <div className="space-y-2">
            {funnelData.map((d) => {
              const width = Math.max((d.count / maxFunnel) * 100, 4);
              const color =
                d.name === "Offer"
                  ? "bg-emerald-500/30"
                  : d.name === "Rejected"
                    ? "bg-red-500/25"
                    : d.name === "Withdrawn"
                      ? "bg-zinc-600/25"
                      : "bg-blue-500/25";
              return (
                <div key={d.name} className="flex items-center gap-2">
                  <span className="w-6 text-xs text-center shrink-0">
                    {d.emoji}
                  </span>
                  <div className="flex-1 h-6 bg-zinc-800/40 rounded-md overflow-hidden">
                    <div
                      className={`h-full rounded-md ${color} flex items-center px-2 transition-all duration-500`}
                      style={{
                        width: `${width}%`,
                        minWidth: d.count > 0 ? "24px" : "0",
                      }}
                    >
                      {d.count > 0 && (
                        <span className="text-[10px] font-semibold text-zinc-300">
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
      </div>

      {/* Weekly & monthly stats */}
      <div className="grid grid-cols-2 gap-3 mb-8">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 text-center">
          <p className="text-3xl font-bold text-purple-400">
            {stats.thisWeek}
          </p>
          <p className="text-[11px] text-zinc-500 mt-1">This Week</p>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 text-center">
          <p className="text-3xl font-bold text-cyan-400">
            {stats.thisMonth}
          </p>
          <p className="text-[11px] text-zinc-500 mt-1">This Month</p>
        </div>
      </div>

      {/* Empty state */}
      {totalApps === 0 && (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-12 text-center mb-8">
          <p className="text-4xl mb-3">📈</p>
          <p className="text-zinc-400 text-lg mb-2">No analytics yet</p>
          <p className="text-zinc-600 text-sm">
            Add applications to see your trends and metrics
          </p>
        </div>
      )}
    </div>
  );
}

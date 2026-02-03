import type { Application, ApplicationStatus, DashboardStats, TimelineEvent } from "./types";

const STORAGE_KEY = "job-tracker:applications";

export function getApplications(): Application[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) : [];
}

export function saveApplications(apps: Application[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(apps));
}

export function getApplicationById(id: string): Application | undefined {
  return getApplications().find((a) => a.id === id);
}

export function addApplication(
  app: Omit<Application, "id" | "lastUpdated" | "events">
): Application {
  const full: Application = {
    ...app,
    id: crypto.randomUUID(),
    lastUpdated: new Date().toISOString(),
    events: [
      {
        id: crypto.randomUUID(),
        date: app.appliedDate,
        type: app.status === "bookmarked" ? "note" : "applied",
        description:
          app.status === "bookmarked"
            ? "Bookmarked"
            : `Applied for ${app.role}`,
      },
    ],
  };
  const all = getApplications();
  all.unshift(full);
  saveApplications(all);
  return full;
}

export function updateApplication(
  id: string,
  updates: Partial<Application>
): void {
  const all = getApplications();
  const idx = all.findIndex((a) => a.id === id);
  if (idx === -1) return;

  const old = all[idx];
  // If status changed, add timeline event
  if (updates.status && updates.status !== old.status) {
    const event: TimelineEvent = {
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
      type:
        updates.status === "rejected"
          ? "rejection"
          : updates.status === "offer"
            ? "offer"
            : "note",
      description: `Status: ${old.status} → ${updates.status}`,
    };
    updates.events = [...(old.events || []), event];
  }

  all[idx] = { ...old, ...updates, lastUpdated: new Date().toISOString() };
  saveApplications(all);
}

export function deleteApplication(id: string): void {
  const all = getApplications().filter((a) => a.id !== id);
  saveApplications(all);
}

export function addTimelineEvent(
  appId: string,
  event: Omit<TimelineEvent, "id">
): void {
  const all = getApplications();
  const app = all.find((a) => a.id === appId);
  if (!app) return;
  app.events.push({ ...event, id: crypto.randomUUID() });
  app.lastUpdated = new Date().toISOString();
  saveApplications(all);
}

export function getDashboardStats(): DashboardStats {
  const apps = getApplications();
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  const activeStatuses: ApplicationStatus[] = [
    "bookmarked",
    "applied",
    "phone-screen",
    "technical",
    "final",
    "offer",
  ];

  const byStatus = {} as Record<ApplicationStatus, number>;
  const allStatuses: ApplicationStatus[] = [
    "bookmarked",
    "applied",
    "phone-screen",
    "technical",
    "final",
    "offer",
    "rejected",
    "withdrawn",
  ];
  for (const s of allStatuses) byStatus[s] = 0;
  for (const app of apps)
    byStatus[app.status] = (byStatus[app.status] || 0) + 1;

  const active = apps.filter((a) => activeStatuses.includes(a.status)).length;
  const appliedApps = apps.filter((a) => a.status !== "bookmarked");
  const responded = appliedApps.filter(
    (a) => !["applied", "bookmarked"].includes(a.status)
  ).length;
  const responseRate =
    appliedApps.length > 0
      ? Math.round((responded / appliedApps.length) * 100)
      : 0;

  // Avg days to first response
  let totalDays = 0;
  let countResponded = 0;
  for (const app of apps) {
    if (
      app.events.length > 1 &&
      app.status !== "applied" &&
      app.status !== "bookmarked"
    ) {
      const applied = new Date(app.events[0].date);
      const firstResponse = new Date(app.events[1].date);
      totalDays +=
        (firstResponse.getTime() - applied.getTime()) / (1000 * 60 * 60 * 24);
      countResponded++;
    }
  }

  const thisWeek = apps.filter(
    (a) => new Date(a.appliedDate) >= weekAgo
  ).length;
  const thisMonth = apps.filter(
    (a) => new Date(a.appliedDate) >= monthAgo
  ).length;

  // Top tags
  const tagCount: Record<string, number> = {};
  for (const app of apps) {
    for (const tag of app.tags) {
      tagCount[tag] = (tagCount[tag] || 0) + 1;
    }
  }
  const topTags = Object.entries(tagCount)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 8)
    .map(([tag, count]) => ({ tag, count }));

  return {
    total: apps.length,
    active,
    responseRate,
    avgDaysToResponse:
      countResponded > 0 ? Math.round(totalDays / countResponded) : 0,
    byStatus,
    thisWeek,
    thisMonth,
    topTags,
  };
}

export function getUpcomingFollowUps(): Application[] {
  const apps = getApplications();
  const now = new Date().toISOString().split("T")[0];
  return apps
    .filter(
      (a) =>
        a.followUpDate &&
        a.followUpDate <= now &&
        !["rejected", "withdrawn", "offer"].includes(a.status)
    )
    .sort((a, b) =>
      (a.followUpDate || "").localeCompare(b.followUpDate || "")
    );
}

export function getRecentActivity(
  limit = 15
): { app: Application; event: TimelineEvent }[] {
  const apps = getApplications();
  const allEvents: { app: Application; event: TimelineEvent }[] = [];
  for (const app of apps) {
    for (const event of app.events) {
      allEvents.push({ app, event });
    }
  }
  return allEvents
    .sort((a, b) => b.event.date.localeCompare(a.event.date))
    .slice(0, limit);
}

export function getWeeklyData(
  weeks = 12
): { week: string; count: number }[] {
  const apps = getApplications();
  const now = new Date();
  const data: { week: string; count: number }[] = [];

  for (let i = weeks - 1; i >= 0; i--) {
    const weekStart = new Date(
      now.getTime() - (i + 1) * 7 * 24 * 60 * 60 * 1000
    );
    const weekEnd = new Date(
      now.getTime() - i * 7 * 24 * 60 * 60 * 1000
    );
    const weekLabel = weekStart.toLocaleDateString("en-NZ", {
      month: "short",
      day: "numeric",
    });
    const count = apps.filter((a) => {
      const d = new Date(a.appliedDate);
      return d >= weekStart && d < weekEnd;
    }).length;
    data.push({ week: weekLabel, count });
  }
  return data;
}

export function getMonthlyData(
  months = 6
): { month: string; count: number; responses: number }[] {
  const apps = getApplications();
  const now = new Date();
  const data: { month: string; count: number; responses: number }[] = [];

  for (let i = months - 1; i >= 0; i--) {
    const monthStart = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
    const monthLabel = monthStart.toLocaleDateString("en-NZ", {
      month: "short",
    });
    const monthApps = apps.filter((a) => {
      const d = new Date(a.appliedDate);
      return d >= monthStart && d < monthEnd;
    });
    const responses = monthApps.filter(
      (a) => !["applied", "bookmarked"].includes(a.status)
    ).length;
    data.push({ month: monthLabel, count: monthApps.length, responses });
  }
  return data;
}

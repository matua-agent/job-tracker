export type ApplicationStatus =
  | "bookmarked"
  | "applied"
  | "phone-screen"
  | "technical"
  | "final"
  | "offer"
  | "rejected"
  | "withdrawn";

export type Application = {
  id: string;
  company: string;
  role: string;
  location: string;
  locationType: "remote" | "hybrid" | "onsite";
  url?: string;
  salary?: string;
  status: ApplicationStatus;
  appliedDate: string; // ISO date
  lastUpdated: string;
  notes: string;
  contacts: Contact[];
  events: TimelineEvent[];
  tags: string[];
  priority: "high" | "medium" | "low";
  followUpDate?: string; // ISO date
  resumeVersion?: string;
  coverLetter?: string;
};

export type Contact = {
  name: string;
  role: string;
  email?: string;
  linkedin?: string;
};

export type TimelineEvent = {
  id: string;
  date: string;
  type: "applied" | "email" | "call" | "interview" | "offer" | "rejection" | "note";
  description: string;
};

export type DashboardStats = {
  total: number;
  active: number;
  responseRate: number;
  avgDaysToResponse: number;
  byStatus: Record<ApplicationStatus, number>;
  thisWeek: number;
  thisMonth: number;
  topTags: { tag: string; count: number }[];
};

export const STATUS_CONFIG: Record<
  ApplicationStatus,
  { label: string; emoji: string; color: string; bgColor: string; order: number }
> = {
  bookmarked: {
    label: "Bookmarked",
    emoji: "📌",
    color: "text-zinc-300",
    bgColor: "bg-zinc-500/15 border-zinc-500/40",
    order: 0,
  },
  applied: {
    label: "Applied",
    emoji: "📨",
    color: "text-blue-300",
    bgColor: "bg-blue-500/15 border-blue-500/40",
    order: 1,
  },
  "phone-screen": {
    label: "Phone Screen",
    emoji: "📞",
    color: "text-cyan-300",
    bgColor: "bg-cyan-500/15 border-cyan-500/40",
    order: 2,
  },
  technical: {
    label: "Technical",
    emoji: "💻",
    color: "text-purple-300",
    bgColor: "bg-purple-500/15 border-purple-500/40",
    order: 3,
  },
  final: {
    label: "Final Round",
    emoji: "🎯",
    color: "text-amber-300",
    bgColor: "bg-amber-500/15 border-amber-500/40",
    order: 4,
  },
  offer: {
    label: "Offer",
    emoji: "🎉",
    color: "text-emerald-300",
    bgColor: "bg-emerald-500/15 border-emerald-500/40",
    order: 5,
  },
  rejected: {
    label: "Rejected",
    emoji: "❌",
    color: "text-red-300",
    bgColor: "bg-red-500/15 border-red-500/40",
    order: 6,
  },
  withdrawn: {
    label: "Withdrawn",
    emoji: "🚪",
    color: "text-zinc-400",
    bgColor: "bg-zinc-600/15 border-zinc-600/40",
    order: 7,
  },
};

export const ACTIVE_STATUSES: ApplicationStatus[] = [
  "bookmarked",
  "applied",
  "phone-screen",
  "technical",
  "final",
  "offer",
];

export const KANBAN_COLUMNS: ApplicationStatus[] = [
  "bookmarked",
  "applied",
  "phone-screen",
  "technical",
  "final",
  "offer",
];

export const EVENT_ICONS: Record<TimelineEvent["type"], string> = {
  applied: "📨",
  email: "✉️",
  call: "📞",
  interview: "💼",
  offer: "🎉",
  rejection: "❌",
  note: "📝",
};

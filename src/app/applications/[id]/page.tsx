"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import type { Application, ApplicationStatus, TimelineEvent } from "@/lib/types";
import { STATUS_CONFIG, EVENT_ICONS } from "@/lib/types";
import {
  getApplicationById,
  updateApplication,
  deleteApplication,
  addTimelineEvent,
} from "@/lib/storage";
import ApplicationModal from "@/components/ApplicationModal";

const EVENT_TYPE_OPTIONS: { value: TimelineEvent["type"]; label: string }[] = [
  { value: "note", label: "📝 Note" },
  { value: "email", label: "✉️ Email" },
  { value: "call", label: "📞 Call" },
  { value: "interview", label: "💼 Interview" },
  { value: "offer", label: "🎉 Offer" },
  { value: "rejection", label: "❌ Rejection" },
];

export default function ApplicationDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [app, setApp] = useState<Application | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [noteText, setNoteText] = useState("");
  const [eventType, setEventType] = useState<TimelineEvent["type"]>("note");
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);

  const refresh = useCallback(() => {
    const found = getApplicationById(id);
    if (found) setApp(found);
    else router.push("/applications");
  }, [id, router]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  if (!app) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-zinc-600">Loading...</div>
      </div>
    );
  }

  const config = STATUS_CONFIG[app.status];

  function handleStatusChange(status: ApplicationStatus) {
    updateApplication(app!.id, { status });
    refresh();
  }

  function handleAddEvent() {
    if (!noteText.trim()) return;
    addTimelineEvent(app!.id, {
      date: new Date().toISOString(),
      type: eventType,
      description: noteText.trim(),
    });
    setNoteText("");
    setEventType("note");
    refresh();
  }

  function handleEdit(data: Partial<Application>) {
    updateApplication(app!.id, data);
    setShowEditModal(false);
    refresh();
  }

  function handleDelete() {
    deleteApplication(app!.id);
    router.push("/applications");
  }

  const daysAgo = Math.floor(
    (Date.now() - new Date(app.appliedDate).getTime()) / (1000 * 60 * 60 * 24)
  );

  return (
    <div className="mx-auto max-w-2xl px-4 pt-6 sm:pt-8">
      {/* Back button */}
      <button
        onClick={() => router.back()}
        className="flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-300 mb-5 transition-colors"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M19 12H5M12 19l-7-7 7-7" />
        </svg>
        Back
      </button>

      {/* Header */}
      <div className="animate-fade-in mb-6">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-2xl font-bold tracking-tight truncate">
              {app.company}
            </h1>
            <p className="text-zinc-400 mt-0.5">{app.role}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span
              className={`rounded-full border px-3 py-1 text-xs font-semibold ${config.bgColor} ${config.color} ${
                app.status === "offer" ? "pulse-offer" : ""
              }`}
            >
              {config.emoji} {config.label}
            </span>
          </div>
        </div>
      </div>

      {/* Info grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6 animate-fade-in stagger-1" style={{ opacity: 0 }}>
        <div className="rounded-xl bg-zinc-800/40 border border-zinc-800/60 p-3">
          <p className="text-[10px] text-zinc-500 uppercase tracking-wider">
            Applied
          </p>
          <p className="text-sm font-medium mt-0.5">
            {new Date(app.appliedDate).toLocaleDateString("en-NZ", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </p>
          <p className="text-[10px] text-zinc-600 mt-0.5">
            {daysAgo} day{daysAgo !== 1 ? "s" : ""} ago
          </p>
        </div>

        {app.location && (
          <div className="rounded-xl bg-zinc-800/40 border border-zinc-800/60 p-3">
            <p className="text-[10px] text-zinc-500 uppercase tracking-wider">
              Location
            </p>
            <p className="text-sm font-medium mt-0.5">{app.location}</p>
            <p className="text-[10px] text-zinc-600 mt-0.5 capitalize">
              {app.locationType}
            </p>
          </div>
        )}

        {app.salary && (
          <div className="rounded-xl bg-zinc-800/40 border border-zinc-800/60 p-3">
            <p className="text-[10px] text-zinc-500 uppercase tracking-wider">
              Salary
            </p>
            <p className="text-sm font-medium mt-0.5">{app.salary}</p>
          </div>
        )}

        <div className="rounded-xl bg-zinc-800/40 border border-zinc-800/60 p-3">
          <p className="text-[10px] text-zinc-500 uppercase tracking-wider">
            Priority
          </p>
          <p className="text-sm font-medium mt-0.5">
            {app.priority === "high" ? "🔴" : app.priority === "medium" ? "🟡" : "🟢"}{" "}
            {app.priority.charAt(0).toUpperCase() + app.priority.slice(1)}
          </p>
        </div>

        {app.followUpDate && (
          <div className="rounded-xl bg-zinc-800/40 border border-zinc-800/60 p-3">
            <p className="text-[10px] text-zinc-500 uppercase tracking-wider">
              Follow Up
            </p>
            <p className="text-sm font-medium mt-0.5">
              {new Date(app.followUpDate).toLocaleDateString("en-NZ", {
                month: "short",
                day: "numeric",
              })}
            </p>
          </div>
        )}

        {app.resumeVersion && (
          <div className="rounded-xl bg-zinc-800/40 border border-zinc-800/60 p-3">
            <p className="text-[10px] text-zinc-500 uppercase tracking-wider">
              Resume
            </p>
            <p className="text-sm font-medium mt-0.5 truncate">
              {app.resumeVersion}
            </p>
          </div>
        )}

        {app.coverLetter && (
          <div className="rounded-xl bg-zinc-800/40 border border-zinc-800/60 p-3">
            <p className="text-[10px] text-zinc-500 uppercase tracking-wider">
              Cover Letter
            </p>
            <p className="text-sm font-medium mt-0.5 truncate">
              {app.coverLetter}
            </p>
          </div>
        )}
      </div>

      {/* Quick status change */}
      <div className="mb-6 animate-fade-in stagger-2" style={{ opacity: 0 }}>
        <p className="text-xs text-zinc-500 mb-2">Move to:</p>
        <div className="flex flex-wrap gap-1.5">
          {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
            <button
              key={key}
              onClick={() => handleStatusChange(key as ApplicationStatus)}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-medium border transition-all ${
                app.status === key
                  ? `${cfg.bgColor} ${cfg.color} scale-105`
                  : "border-zinc-700/60 text-zinc-500 hover:text-zinc-300 hover:border-zinc-600"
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
            <span
              key={tag}
              className="rounded-md bg-zinc-800 border border-zinc-700 px-2 py-0.5 text-xs text-zinc-400"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Notes */}
      {app.notes && (
        <div className="rounded-xl bg-zinc-800/30 border border-zinc-800/60 p-4 mb-6">
          <p className="text-xs text-zinc-500 mb-2 font-medium">Notes</p>
          <p className="text-sm text-zinc-300 whitespace-pre-wrap leading-relaxed">
            {app.notes}
          </p>
        </div>
      )}

      {/* AI Quick Actions */}
      <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4 mb-6">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-sm">✨</span>
          <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">AI Tools</span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <Link
            href={`/ai?tab=cover-letter&company=${encodeURIComponent(app.company)}&role=${encodeURIComponent(app.role)}`}
            className="flex flex-col items-center gap-1 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-2 py-3 text-center hover:bg-emerald-500/20 transition-colors"
          >
            <span className="text-lg">✉️</span>
            <span className="text-[10px] font-medium text-emerald-300 leading-tight">Cover Letter</span>
          </Link>
          <Link
            href={`/ai?tab=job-fit&company=${encodeURIComponent(app.company)}&role=${encodeURIComponent(app.role)}`}
            className="flex flex-col items-center gap-1 rounded-xl border border-violet-500/30 bg-violet-500/10 px-2 py-3 text-center hover:bg-violet-500/20 transition-colors"
          >
            <span className="text-lg">🎯</span>
            <span className="text-[10px] font-medium text-violet-300 leading-tight">Job Fit</span>
          </Link>
          <Link
            href={`/ai?tab=interview-prep&company=${encodeURIComponent(app.company)}&role=${encodeURIComponent(app.role)}`}
            className="flex flex-col items-center gap-1 rounded-xl border border-amber-500/30 bg-amber-500/10 px-2 py-3 text-center hover:bg-amber-500/20 transition-colors"
          >
            <span className="text-lg">🎙️</span>
            <span className="text-[10px] font-medium text-amber-300 leading-tight">Interview Prep</span>
          </Link>
        </div>
      </div>

      {/* Timeline */}
      <div className="mb-6 animate-fade-in stagger-3" style={{ opacity: 0 }}>
        <h2 className="text-sm font-semibold mb-4 flex items-center gap-2">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
          Timeline
        </h2>
        <div className="space-y-0">
          {[...app.events].reverse().map((event, i) => {
            const icon = EVENT_ICONS[event.type] || "📝";
            const isFirst = i === 0;
            const isLast = i === app.events.length - 1;

            return (
              <div key={event.id} className="flex gap-3 relative">
                {/* Connector line */}
                {!isLast && (
                  <div className="absolute left-[14px] top-8 bottom-0 w-px bg-zinc-800" />
                )}
                {/* Icon dot */}
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-sm shrink-0 z-10 ${
                    isFirst
                      ? "bg-emerald-500/20 border border-emerald-500/40"
                      : "bg-zinc-800/80 border border-zinc-700/60"
                  }`}
                >
                  {icon}
                </div>
                {/* Content */}
                <div className="pb-5 min-w-0">
                  <p
                    className={`text-sm ${isFirst ? "text-zinc-200 font-medium" : "text-zinc-400"}`}
                  >
                    {event.description}
                  </p>
                  <p className="text-[11px] text-zinc-600 mt-0.5">
                    {new Date(event.date).toLocaleDateString("en-NZ", {
                      weekday: "short",
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                    {" · "}
                    {new Date(event.date).toLocaleTimeString("en-NZ", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Add event */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 mb-6">
        <p className="text-xs text-zinc-500 mb-3 font-medium">Add Event</p>
        <div className="flex gap-2 mb-2">
          <select
            value={eventType}
            onChange={(e) =>
              setEventType(e.target.value as TimelineEvent["type"])
            }
            className="rounded-lg border border-zinc-700 bg-zinc-800 px-2.5 py-2 text-sm text-zinc-300 focus:border-emerald-500 focus:outline-none transition-colors"
          >
            {EVENT_TYPE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <input
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            placeholder="What happened?"
            onKeyDown={(e) => e.key === "Enter" && handleAddEvent()}
            className="flex-1 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-emerald-500 focus:outline-none transition-colors"
          />
        </div>
        <button
          onClick={handleAddEvent}
          disabled={!noteText.trim()}
          className="rounded-lg bg-zinc-800 border border-zinc-700 px-4 py-2 text-sm hover:border-zinc-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Add to Timeline
        </button>
      </div>

      {/* Contacts */}
      {app.contacts && app.contacts.length > 0 && (
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 mb-6">
          <p className="text-xs text-zinc-500 mb-3 font-medium">Contacts</p>
          <div className="space-y-2">
            {app.contacts.map((contact, i) => (
              <div key={i} className="flex items-center gap-3 text-sm">
                <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center text-xs text-zinc-400">
                  {contact.name.charAt(0)}
                </div>
                <div>
                  <p className="text-zinc-300 font-medium">{contact.name}</p>
                  <p className="text-xs text-zinc-500">{contact.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-between pt-4 border-t border-zinc-800 mb-8">
        <div className="flex gap-2">
          <button
            onClick={() => setShowEditModal(true)}
            className="rounded-lg border border-zinc-700 px-4 py-2 text-sm text-zinc-400 hover:text-zinc-200 hover:border-zinc-600 transition-colors"
          >
            Edit
          </button>
          {app.url && (
            <a
              href={app.url}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg border border-zinc-700 px-4 py-2 text-sm text-emerald-400 hover:text-emerald-300 hover:border-emerald-500/40 transition-colors"
            >
              View Posting →
            </a>
          )}
        </div>
        {showConfirmDelete ? (
          <div className="flex items-center gap-2">
            <span className="text-xs text-zinc-500">Sure?</span>
            <button
              onClick={handleDelete}
              className="rounded-lg bg-red-500/20 border border-red-500/40 px-3 py-1.5 text-xs text-red-400 hover:bg-red-500/30 transition-colors"
            >
              Delete
            </button>
            <button
              onClick={() => setShowConfirmDelete(false)}
              className="text-xs text-zinc-500 hover:text-zinc-300"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            onClick={() => setShowConfirmDelete(true)}
            className="text-sm text-red-400/50 hover:text-red-400 transition-colors"
          >
            Delete
          </button>
        )}
      </div>

      {/* Edit Modal */}
      {showEditModal && (
        <ApplicationModal
          app={app}
          onSave={handleEdit}
          onClose={() => setShowEditModal(false)}
        />
      )}
    </div>
  );
}

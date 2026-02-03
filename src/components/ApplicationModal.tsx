"use client";

import { useState } from "react";
import type { Application, ApplicationStatus } from "@/lib/types";
import { STATUS_CONFIG } from "@/lib/types";

export default function ApplicationModal({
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
  const [locationType, setLocationType] = useState<
    "remote" | "hybrid" | "onsite"
  >(app?.locationType || "remote");
  const [url, setUrl] = useState(app?.url || "");
  const [salary, setSalary] = useState(app?.salary || "");
  const [status, setStatus] = useState<ApplicationStatus>(
    app?.status || "applied"
  );
  const [priority, setPriority] = useState<"high" | "medium" | "low">(
    app?.priority || "medium"
  );
  const [tags, setTags] = useState(app?.tags?.join(", ") || "");
  const [notes, setNotes] = useState(app?.notes || "");
  const [followUpDate, setFollowUpDate] = useState(app?.followUpDate || "");
  const [resumeVersion, setResumeVersion] = useState(
    app?.resumeVersion || ""
  );
  const [coverLetter, setCoverLetter] = useState(app?.coverLetter || "");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!company.trim() || !role.trim()) return;
    onSave({
      company: company.trim(),
      role: role.trim(),
      location: location.trim(),
      locationType,
      url: url.trim() || undefined,
      salary: salary.trim() || undefined,
      status,
      priority,
      tags: tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      notes: notes.trim(),
      followUpDate: followUpDate || undefined,
      resumeVersion: resumeVersion.trim() || undefined,
      coverLetter: coverLetter.trim() || undefined,
      appliedDate: app?.appliedDate || new Date().toISOString().split("T")[0],
    });
    onClose();
  }

  const inputClass =
    "w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:border-emerald-500 focus:outline-none transition-colors";

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 modal-backdrop"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full sm:max-w-lg max-h-[92vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl border border-zinc-800 bg-zinc-900 p-5 sm:p-6 animate-slide-up">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-bold">
            {app ? "Edit Application" : "New Application"}
          </h3>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-800 hover:text-zinc-300 transition-colors"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-zinc-400 mb-1">
                Company *
              </label>
              <input
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Stripe"
                className={inputClass}
                required
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">
                Role *
              </label>
              <input
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="Frontend Engineer"
                className={inputClass}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-zinc-400 mb-1">
                Location
              </label>
              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Vancouver, BC"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Type</label>
              <select
                value={locationType}
                onChange={(e) =>
                  setLocationType(
                    e.target.value as "remote" | "hybrid" | "onsite"
                  )
                }
                className={inputClass}
              >
                <option value="remote">Remote</option>
                <option value="hybrid">Hybrid</option>
                <option value="onsite">On-site</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-zinc-400 mb-1">
                Job URL
              </label>
              <input
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://..."
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">
                Salary Range
              </label>
              <input
                value={salary}
                onChange={(e) => setSalary(e.target.value)}
                placeholder="$120-150k"
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs text-zinc-400 mb-1">
                Status
              </label>
              <select
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as ApplicationStatus)
                }
                className={inputClass}
              >
                {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
                  <option key={key} value={key}>
                    {cfg.emoji} {cfg.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) =>
                  setPriority(e.target.value as "high" | "medium" | "low")
                }
                className={inputClass}
              >
                <option value="high">🔴 High</option>
                <option value="medium">🟡 Medium</option>
                <option value="low">🟢 Low</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">
                Follow Up
              </label>
              <input
                type="date"
                value={followUpDate}
                onChange={(e) => setFollowUpDate(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-zinc-400 mb-1">
                Resume Version
              </label>
              <input
                value={resumeVersion}
                onChange={(e) => setResumeVersion(e.target.value)}
                placeholder="v3 — Frontend focused"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">
                Cover Letter
              </label>
              <input
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                placeholder="Custom — Stripe specific"
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-zinc-400 mb-1">
              Tags (comma separated)
            </label>
            <input
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="react, startup, series-b"
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-xs text-zinc-400 mb-1">Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              placeholder="Interview prep, contacts, insights..."
              className={inputClass}
            />
          </div>

          <div className="flex gap-2 justify-end pt-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-4 py-2.5 text-sm text-zinc-400 hover:text-zinc-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 transition-colors"
            >
              {app ? "Save Changes" : "Add Application"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

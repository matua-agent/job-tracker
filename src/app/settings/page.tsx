"use client";

import { useState, useRef } from "react";
import { getApplications, saveApplications } from "@/lib/storage";
import type { Application } from "@/lib/types";

export default function SettingsPage() {
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  function handleExport() {
    const apps = getApplications();
    const data = JSON.stringify(apps, null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `job-tracker-export-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMessage({ type: "success", text: `Exported ${apps.length} applications` });
  }

  function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target?.result as string) as Application[];
        if (!Array.isArray(data)) throw new Error("Invalid format");
        // Validate basic structure
        for (const app of data) {
          if (!app.id || !app.company || !app.role || !app.status) {
            throw new Error("Missing required fields in one or more applications");
          }
        }
        const existing = getApplications();
        const existingIds = new Set(existing.map((a) => a.id));
        const newApps = data.filter((a) => !existingIds.has(a.id));
        const merged = [...newApps, ...existing];
        saveApplications(merged);
        setMessage({
          type: "success",
          text: `Imported ${newApps.length} new applications (${data.length - newApps.length} duplicates skipped). Total: ${merged.length}`,
        });
      } catch (err) {
        setMessage({ type: "error", text: `Import failed: ${(err as Error).message}` });
      }
    };
    reader.readAsText(file);
    // Reset input
    if (fileRef.current) fileRef.current.value = "";
  }

  function handleClearAll() {
    if (!confirm("Delete ALL applications? This cannot be undone.")) return;
    saveApplications([]);
    setMessage({ type: "success", text: "All applications cleared" });
  }

  return (
    <div className="mx-auto max-w-2xl px-4 pt-6 sm:pt-8">
      <header className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-sm text-zinc-400 mt-1">Manage your data</p>
      </header>

      {message && (
        <div
          className={`rounded-xl border p-4 mb-6 text-sm ${
            message.type === "success"
              ? "border-emerald-500/30 bg-emerald-500/5 text-emerald-300"
              : "border-red-500/30 bg-red-500/5 text-red-300"
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="space-y-4">
        {/* Export */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5">
          <h2 className="text-sm font-semibold mb-2">📤 Export Data</h2>
          <p className="text-xs text-zinc-500 mb-4">
            Download all applications as a JSON file. Use this for backups or transferring to another device.
          </p>
          <button
            onClick={handleExport}
            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500 transition-colors"
          >
            Export JSON
          </button>
        </div>

        {/* Import */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5">
          <h2 className="text-sm font-semibold mb-2">📥 Import Data</h2>
          <p className="text-xs text-zinc-500 mb-4">
            Import applications from a JSON file. Duplicates (same ID) are automatically skipped.
          </p>
          <label className="inline-block cursor-pointer rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500 transition-colors">
            Choose File
            <input
              ref={fileRef}
              type="file"
              accept=".json"
              onChange={handleImport}
              className="hidden"
            />
          </label>
        </div>

        {/* Seed Data */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5">
          <h2 className="text-sm font-semibold mb-2">🌱 Starter Data</h2>
          <p className="text-xs text-zinc-500 mb-4">
            Load pre-researched job leads to get started quickly.
          </p>
          <button
            onClick={async () => {
              try {
                const res = await fetch("/seed-data.json");
                const data = await res.json();
                const existing = getApplications();
                const existingIds = new Set(existing.map((a: Application) => a.id));
                const newApps = data.filter((a: Application) => !existingIds.has(a.id));
                saveApplications([...newApps, ...existing]);
                setMessage({ type: "success", text: `Loaded ${newApps.length} starter leads` });
              } catch {
                setMessage({ type: "error", text: "Failed to load starter data" });
              }
            }}
            className="rounded-lg bg-purple-600 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-500 transition-colors"
          >
            Load Starter Leads
          </button>
        </div>

        {/* Danger Zone */}
        <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-5">
          <h2 className="text-sm font-semibold text-red-400 mb-2">⚠️ Danger Zone</h2>
          <p className="text-xs text-zinc-500 mb-4">
            Permanently delete all application data. Export first!
          </p>
          <button
            onClick={handleClearAll}
            className="rounded-lg bg-red-600/80 px-4 py-2 text-sm font-semibold text-white hover:bg-red-500 transition-colors"
          >
            Clear All Data
          </button>
        </div>
      </div>

      {/* App info */}
      <div className="mt-8 text-center text-xs text-zinc-600 pb-4">
        <p>JobTracker v1.1 — Built by Harrison</p>
        <p className="mt-1">Data stored locally in your browser</p>
      </div>
    </div>
  );
}

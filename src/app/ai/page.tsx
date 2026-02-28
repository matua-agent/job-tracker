"use client";

import { useState, useRef, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import PageHeader from "@/components/PageHeader";

/* ─── Types ─── */
type Tab = "cover-letter" | "job-fit" | "interview-prep";

interface FitResult {
  overallScore: number;
  verdict: string;
  summary: string;
  strengths: { point: string; evidence: string }[];
  gaps: { point: string; severity: "minor" | "moderate" | "major" }[];
  talkingPoints: string[];
  redFlags: string[];
  salaryContext: string;
}

interface PrepQuestion {
  category: string;
  question: string;
  difficulty: "Easy" | "Medium" | "Hard";
  whyAsked: string;
  harrisonAngle: string;
  keyPoints: string[];
}

interface PrepResult {
  questions: PrepQuestion[];
  openingStatement: string;
  questionsToAsk: string[];
  watchOuts: string[];
}

/* ─── Helpers ─── */
const CATEGORY_COLORS: Record<string, string> = {
  Behavioral: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  Technical: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  Situational: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  "Culture Fit": "bg-green-500/10 text-green-400 border-green-500/20",
  "Role-Specific": "bg-rose-500/10 text-rose-400 border-rose-500/20",
};

const DIFFICULTY_COLORS = {
  Easy: "text-emerald-400",
  Medium: "text-amber-400",
  Hard: "text-rose-400",
};

const SEVERITY_CONFIG = {
  minor: { label: "Minor", color: "text-zinc-400", dot: "bg-zinc-400" },
  moderate: { label: "Moderate", color: "text-amber-400", dot: "bg-amber-400" },
  major: { label: "Major", color: "text-rose-400", dot: "bg-rose-400" },
};

function ScoreRing({ score }: { score: number }) {
  const color = score >= 75 ? "#34d399" : score >= 55 ? "#fbbf24" : "#f87171";
  const r = 36;
  const circ = 2 * Math.PI * r;
  const dash = (score / 100) * circ;

  return (
    <div className="relative flex items-center justify-center w-24 h-24">
      <svg className="-rotate-90" width="96" height="96">
        <circle cx="48" cy="48" r={r} fill="none" stroke="#27272a" strokeWidth="8" />
        <circle
          cx="48" cy="48" r={r} fill="none"
          stroke={color} strokeWidth="8"
          strokeDasharray={`${dash} ${circ - dash}`}
          strokeLinecap="round"
          style={{ transition: "stroke-dasharray 0.6s ease" }}
        />
      </svg>
      <div className="absolute text-center">
        <div className="text-2xl font-bold" style={{ color }}>{score}</div>
        <div className="text-[10px] text-zinc-500">/ 100</div>
      </div>
    </div>
  );
}

/* ─── Cover Letter Tab ─── */
function CoverLetterTab({ prefillCompany = "", prefillRole = "" }: { prefillCompany?: string; prefillRole?: string }) {
  const [company, setCompany] = useState(prefillCompany);
  const [role, setRole] = useState(prefillRole);
  const [jobDescription, setJobDescription] = useState("");
  const [tone, setTone] = useState("professional");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  async function generate() {
    if (!company || !role || !jobDescription.trim()) return;
    setLoading(true);
    setOutput("");

    try {
      const res = await fetch("/api/ai/cover-letter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ company, role, jobDescription, tone }),
      });

      const reader = res.body!.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";
        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const data = line.slice(6).trim();
            if (data === "[DONE]") break;
            try {
              const { text } = JSON.parse(data);
              setOutput((prev) => prev + text);
            } catch {}
          }
        }
      }
    } catch (err) {
      setOutput("Error generating cover letter. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function copy() {
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs text-zinc-400 mb-1">Company</label>
          <input
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Anthropic"
            className="w-full rounded-lg border border-zinc-800 bg-zinc-900/60 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:border-emerald-500/50 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs text-zinc-400 mb-1">Role</label>
          <input
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="AI Engineer"
            className="w-full rounded-lg border border-zinc-800 bg-zinc-900/60 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:border-emerald-500/50 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs text-zinc-400 mb-1">Tone</label>
        <div className="flex gap-2">
          {["professional", "warm", "technical"].map((t) => (
            <button
              key={t}
              onClick={() => setTone(t)}
              className={`flex-1 rounded-lg border py-1.5 text-xs font-medium capitalize transition-colors ${
                tone === t
                  ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-400"
                  : "border-zinc-800 text-zinc-500 hover:text-zinc-300"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs text-zinc-400 mb-1">
          Job Description <span className="text-zinc-600">(paste full JD)</span>
        </label>
        <textarea
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
          placeholder="Paste the job description here..."
          rows={6}
          className="w-full rounded-lg border border-zinc-800 bg-zinc-900/60 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:border-emerald-500/50 focus:outline-none resize-none"
        />
      </div>

      <button
        onClick={generate}
        disabled={loading || !company || !role || !jobDescription.trim()}
        className="w-full rounded-xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-zinc-950 transition-all hover:bg-emerald-400 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <span className="w-4 h-4 border-2 border-zinc-950/30 border-t-zinc-950 rounded-full animate-spin" />
            Generating...
          </span>
        ) : (
          "✨ Generate Cover Letter"
        )}
      </button>

      {output && (
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-zinc-400">Cover Letter</span>
            <button
              onClick={copy}
              className="rounded-lg border border-zinc-700 px-3 py-1 text-xs text-zinc-400 hover:text-zinc-200 transition-colors"
            >
              {copied ? "✓ Copied!" : "Copy"}
            </button>
          </div>
          <div className="text-sm text-zinc-200 leading-relaxed whitespace-pre-wrap font-mono text-xs">
            {output}
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── Job Fit Tab ─── */
function JobFitTab({ prefillCompany = "", prefillRole = "" }: { prefillCompany?: string; prefillRole?: string }) {
  const [company, setCompany] = useState(prefillCompany);
  const [role, setRole] = useState(prefillRole);
  const [jobDescription, setJobDescription] = useState("");
  const [result, setResult] = useState<FitResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [expandedIdx, setExpandedIdx] = useState<number | null>(null);

  async function analyze() {
    if (!role || !jobDescription.trim()) return;
    setLoading(true);
    setResult(null);
    setError("");
    setExpandedIdx(null);

    try {
      const res = await fetch("/api/ai/job-fit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ company, role, jobDescription }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setResult(data);
    } catch (err) {
      setError(String(err));
    } finally {
      setLoading(false);
    }
  }

  const verdictColor = result
    ? result.overallScore >= 75
      ? "text-emerald-400"
      : result.overallScore >= 55
        ? "text-amber-400"
        : "text-rose-400"
    : "";

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs text-zinc-400 mb-1">Company</label>
          <input
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Optional"
            className="w-full rounded-lg border border-zinc-800 bg-zinc-900/60 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:border-emerald-500/50 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs text-zinc-400 mb-1">Role *</label>
          <input
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="AI Engineer"
            className="w-full rounded-lg border border-zinc-800 bg-zinc-900/60 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:border-emerald-500/50 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs text-zinc-400 mb-1">Job Description *</label>
        <textarea
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
          placeholder="Paste the job description here..."
          rows={6}
          className="w-full rounded-lg border border-zinc-800 bg-zinc-900/60 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:border-emerald-500/50 focus:outline-none resize-none"
        />
      </div>

      <button
        onClick={analyze}
        disabled={loading || !role || !jobDescription.trim()}
        className="w-full rounded-xl bg-violet-500 px-4 py-3 text-sm font-semibold text-white transition-all hover:bg-violet-400 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            Analyzing...
          </span>
        ) : (
          "🎯 Analyze Job Fit"
        )}
      </button>

      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-400">
          {error}
        </div>
      )}

      {result && (
        <div className="space-y-4">
          {/* Score Card */}
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-4 flex items-center gap-4">
            <ScoreRing score={result.overallScore} />
            <div className="flex-1">
              <div className={`text-lg font-bold ${verdictColor}`}>{result.verdict}</div>
              <p className="text-sm text-zinc-400 mt-1 leading-relaxed">{result.summary}</p>
            </div>
          </div>

          {/* Strengths */}
          {result.strengths.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                ✅ Strengths
              </h3>
              <div className="space-y-2">
                {result.strengths.map((s, i) => (
                  <div key={i} className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3">
                    <div className="text-sm font-medium text-emerald-300">{s.point}</div>
                    <div className="text-xs text-zinc-500 mt-0.5">{s.evidence}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Gaps */}
          {result.gaps.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                ⚠️ Gaps
              </h3>
              <div className="space-y-2">
                {result.gaps.map((g, i) => {
                  const sev = SEVERITY_CONFIG[g.severity];
                  return (
                    <div key={i} className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-3 flex items-start gap-3">
                      <div className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${sev.dot}`} />
                      <div className="flex-1">
                        <span className="text-sm text-zinc-300">{g.point}</span>
                        <span className={`ml-2 text-xs ${sev.color}`}>({sev.label})</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Talking Points */}
          <div>
            <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
              💡 Key Angles to Emphasize
            </h3>
            <div className="space-y-2">
              {result.talkingPoints.map((tp, i) => (
                <div key={i} className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-3 text-sm text-blue-300">
                  {tp}
                </div>
              ))}
            </div>
          </div>

          {/* Red Flags */}
          {result.redFlags.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                🚩 Watch Out
              </h3>
              <div className="space-y-2">
                {result.redFlags.map((rf, i) => (
                  <div key={i} className="rounded-xl border border-rose-500/20 bg-rose-500/5 p-3 text-sm text-rose-300">
                    {rf}
                  </div>
                ))}
              </div>
            </div>
          )}

          {result.salaryContext && (
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-3">
              <span className="text-xs font-medium text-zinc-400">💰 Salary Context: </span>
              <span className="text-xs text-zinc-300">{result.salaryContext}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ─── Interview Prep Tab ─── */
function InterviewPrepTab({ prefillCompany = "", prefillRole = "" }: { prefillCompany?: string; prefillRole?: string }) {
  const [company, setCompany] = useState(prefillCompany);
  const [role, setRole] = useState(prefillRole);
  const [jobDescription, setJobDescription] = useState("");
  const [result, setResult] = useState<PrepResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [expandedIdx, setExpandedIdx] = useState<number | null>(null);

  async function generate() {
    if (!role) return;
    setLoading(true);
    setResult(null);
    setError("");
    setExpandedIdx(null);

    try {
      const res = await fetch("/api/ai/interview-prep", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ company, role, jobDescription }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setResult(data);
    } catch (err) {
      setError(String(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs text-zinc-400 mb-1">Company</label>
          <input
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Optional"
            className="w-full rounded-lg border border-zinc-800 bg-zinc-900/60 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:border-emerald-500/50 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs text-zinc-400 mb-1">Role *</label>
          <input
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="AI Engineer"
            className="w-full rounded-lg border border-zinc-800 bg-zinc-900/60 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:border-emerald-500/50 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs text-zinc-400 mb-1">
          Job Description <span className="text-zinc-600">(optional but better with it)</span>
        </label>
        <textarea
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
          placeholder="Paste the job description for tailored questions..."
          rows={5}
          className="w-full rounded-lg border border-zinc-800 bg-zinc-900/60 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:border-emerald-500/50 focus:outline-none resize-none"
        />
      </div>

      <button
        onClick={generate}
        disabled={loading || !role}
        className="w-full rounded-xl bg-amber-500 px-4 py-3 text-sm font-semibold text-zinc-950 transition-all hover:bg-amber-400 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <span className="w-4 h-4 border-2 border-zinc-950/30 border-t-zinc-950 rounded-full animate-spin" />
            Generating...
          </span>
        ) : (
          "🎙️ Generate Interview Prep"
        )}
      </button>

      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-400">
          {error}
        </div>
      )}

      {result && (
        <div className="space-y-5">
          {/* Opening Statement */}
          <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4">
            <div className="text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-2">
              🎤 Opening Statement (Tell me about yourself)
            </div>
            <p className="text-sm text-zinc-300 leading-relaxed italic">
              &ldquo;{result.openingStatement}&rdquo;
            </p>
          </div>

          {/* Questions */}
          <div>
            <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-3">
              ❓ Questions ({result.questions.length})
            </h3>
            <div className="space-y-2">
              {result.questions.map((q, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-zinc-800 bg-zinc-900/40 overflow-hidden"
                >
                  <button
                    onClick={() => setExpandedIdx(expandedIdx === i ? null : i)}
                    className="w-full text-left p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 flex-1 min-w-0">
                        <span className="text-zinc-600 text-xs font-mono mt-0.5 shrink-0">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5 mb-1">
                            <span
                              className={`rounded border px-1.5 py-0.5 text-[10px] font-medium ${
                                CATEGORY_COLORS[q.category] || CATEGORY_COLORS.Behavioral
                              }`}
                            >
                              {q.category}
                            </span>
                            <span className={`text-[10px] font-medium ${DIFFICULTY_COLORS[q.difficulty]}`}>
                              {q.difficulty}
                            </span>
                          </div>
                          <p className="text-sm text-zinc-200 font-medium leading-snug">{q.question}</p>
                        </div>
                      </div>
                      <span className="text-zinc-600 text-xs shrink-0 mt-0.5">
                        {expandedIdx === i ? "↑" : "↓"}
                      </span>
                    </div>
                  </button>

                  {expandedIdx === i && (
                    <div className="px-4 pb-4 border-t border-zinc-800/60 pt-3 space-y-3">
                      <div>
                        <div className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-1">
                          Why they ask this
                        </div>
                        <p className="text-xs text-zinc-400">{q.whyAsked}</p>
                      </div>
                      <div>
                        <div className="text-[10px] font-semibold text-amber-500/80 uppercase tracking-wider mb-1">
                          ✦ Harrison's angle
                        </div>
                        <p className="text-xs text-amber-300/90 leading-relaxed">{q.harrisonAngle}</p>
                      </div>
                      {q.keyPoints.length > 0 && (
                        <div>
                          <div className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-1">
                            Key points to hit
                          </div>
                          <ul className="space-y-0.5">
                            {q.keyPoints.map((kp, j) => (
                              <li key={j} className="flex items-start gap-1.5 text-xs text-zinc-400">
                                <span className="text-emerald-500 mt-0.5">•</span>
                                {kp}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Questions to Ask */}
          {result.questionsToAsk.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                💬 Questions to Ask Them
              </h3>
              <div className="space-y-2">
                {result.questionsToAsk.map((q, i) => (
                  <div key={i} className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-3 text-sm text-blue-300">
                    &ldquo;{q}&rdquo;
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Watch Outs */}
          {result.watchOuts.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                👀 Watch Out For
              </h3>
              <div className="space-y-2">
                {result.watchOuts.map((w, i) => (
                  <div key={i} className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-3 text-sm text-amber-300">
                    {w}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ─── Main Page ─── */
function AIToolsContent() {
  const searchParams = useSearchParams();
  const initialTab = (searchParams.get("tab") as Tab) || "cover-letter";
  const prefillCompany = searchParams.get("company") || "";
  const prefillRole = searchParams.get("role") || "";

  const [tab, setTab] = useState<Tab>(initialTab);

  const tabs: { id: Tab; label: string; emoji: string; color: string }[] = [
    { id: "cover-letter", label: "Cover Letter", emoji: "✉️", color: "emerald" },
    { id: "job-fit", label: "Job Fit", emoji: "🎯", color: "violet" },
    { id: "interview-prep", label: "Interview Prep", emoji: "🎙️", color: "amber" },
  ];

  return (
    <div className="mx-auto max-w-lg px-4 py-6">
      <PageHeader
        title="AI Tools"
        subtitle="Cover letters, job fit analysis, and interview prep — powered by Claude"
      />

      {/* Tab Bar */}
      <div className="flex gap-1 rounded-xl bg-zinc-900 border border-zinc-800 p-1 mb-6">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex-1 rounded-lg py-2 text-xs font-semibold transition-all ${
              tab === t.id
                ? t.color === "emerald"
                  ? "bg-emerald-500 text-zinc-950"
                  : t.color === "violet"
                    ? "bg-violet-500 text-white"
                    : "bg-amber-500 text-zinc-950"
                : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            <span className="mr-1">{t.emoji}</span>
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === "cover-letter" && <CoverLetterTab prefillCompany={prefillCompany} prefillRole={prefillRole} />}
      {tab === "job-fit" && <JobFitTab prefillCompany={prefillCompany} prefillRole={prefillRole} />}
      {tab === "interview-prep" && <InterviewPrepTab prefillCompany={prefillCompany} prefillRole={prefillRole} />}
    </div>
  );
}

export default function AIToolsPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-[60vh] text-zinc-600">Loading...</div>}>
      <AIToolsContent />
    </Suspense>
  );
}

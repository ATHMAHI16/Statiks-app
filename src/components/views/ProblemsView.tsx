"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Plus,
  RefreshCw,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { useStatiksStore } from "@/store/useStatiksStore";
import {
  BottleneckTag,
  IndependentType,
  PlatformType,
  SolveType,
} from "@/types/statiks";
import { TactileButton } from "../TactileButton";

const PLATFORMS: PlatformType[] = [
  "Codeforces",
  "LeetCode",
  "CSES",
  "AtCoder",
  "CodeChef",
  "Other",
];
const SOLVE_TYPES: SolveType[] = ["Practice", "Upsolve", "Live Contest", "Virtual"];
const INDEP_TYPES: IndependentType[] = ["Yes", "With Hint", "Read Editorial"];
const BOTTLENECKS: BottleneckTag[] = [
  "None",
  "Observation Gap",
  "Math/Proof",
  "Edge Case/WA",
  "TLE/Complexity",
  "Implementation Bug",
  "Unknown Technique",
];

export function ProblemsView() {
  const {
    problemLogs,
    cfHandle,
    setHandles,
    addProblemLog,
    importProblemLogs,
    toggleProblemResolveDue,
    deleteProblemLog,
  } = useStatiksStore();

  const [platform, setPlatform] = useState<PlatformType>("Codeforces");
  const [problemName, setProblemName] = useState("");
  const [problemUrl, setProblemUrl] = useState("");
  const [rating, setRating] = useState("1400");
  const [topic, setTopic] = useState("DP / Graphs");
  const [solveType, setSolveType] = useState<SolveType>("Practice");
  const [independent, setIndependent] = useState<IndependentType>("Yes");
  const [timeMinutes, setTimeMinutes] = useState(35);
  const [bottleneck, setBottleneck] = useState<BottleneckTag>("None");
  const [keyInsight, setKeyInsight] = useState("");
  const [filterPlatform, setFilterPlatform] = useState<string>("All");

  const [syncHandle, setSyncHandle] = useState(cfHandle);
  const [syncMsg, setSyncMsg] = useState("");
  const [syncing, setSyncing] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!problemName.trim()) return;
    addProblemLog({
      logged_date: new Date().toISOString().slice(0, 10),
      platform,
      problem_name: problemName.trim(),
      problem_url: problemUrl.trim() || undefined,
      rating_difficulty: rating.trim(),
      primary_topic: topic.trim(),
      solve_type: solveType,
      independent,
      time_minutes: Number(timeMinutes) || 0,
      bottleneck_tag: bottleneck,
      key_insight: keyInsight.trim() || undefined,
      resolve_due: independent !== "Yes",
    });
    setProblemName("");
    setProblemUrl("");
    setKeyInsight("");
  };

  const handleCfSync = async () => {
    const h = syncHandle.trim();
    if (!h) return;
    setHandles(h, "");
    setSyncing(true);
    setSyncMsg("");
    try {
      const res = await fetch(
        `https://codeforces.com/api/user.status?handle=${encodeURIComponent(h)}&from=1&count=40`
      );
      const data = await res.json();
      if (data.status !== "OK") {
        setSyncMsg(data.comment || "Codeforces API error");
        setSyncing(false);
        return;
      }
      const seen = new Set<string>();
      const acLogs = (data.result || [])
        .filter((sub: { verdict?: string }) => sub.verdict === "OK")
        .filter((sub: { problem?: { name?: string } }) => {
          const name = sub.problem?.name;
          if (!name || seen.has(name)) return false;
          seen.add(name);
          return true;
        })
        .slice(0, 15)
        .map(
          (sub: {
            creationTimeSeconds: number;
            problem: {
              contestId?: number;
              index?: string;
              name: string;
              rating?: number;
              tags?: string[];
            };
          }) => ({
            logged_date: new Date(sub.creationTimeSeconds * 1000)
              .toISOString()
              .slice(0, 10),
            platform: "Codeforces" as PlatformType,
            problem_name: `${sub.problem.contestId ?? ""}${sub.problem.index ?? ""} - ${sub.problem.name}`,
            problem_url: sub.problem.contestId
              ? `https://codeforces.com/contest/${sub.problem.contestId}/problem/${sub.problem.index}`
              : undefined,
            rating_difficulty: sub.problem.rating
              ? String(sub.problem.rating)
              : "Unrated",
            primary_topic: sub.problem.tags?.[0] || "CP",
            solve_type: "Practice" as SolveType,
            independent: "Yes" as IndependentType,
            time_minutes: 30,
            bottleneck_tag: "None" as BottleneckTag,
            key_insight: "Synced from Codeforces API",
            resolve_due: false,
          })
        );

      const added = importProblemLogs(acLogs);
      setSyncMsg(
        added > 0
          ? `Imported ${added} new AC problems from ${h}!`
          : `No new AC problems to import for ${h}.`
      );
    } catch {
      setSyncMsg("Network error reaching Codeforces API.");
    } finally {
      setSyncing(false);
    }
  };

  const filtered = useMemo(() => {
    if (filterPlatform === "All") return problemLogs;
    if (filterPlatform === "ResolveDue") {
      return problemLogs.filter((p) => p.resolve_due);
    }
    return problemLogs.filter((p) => p.platform === filterPlatform);
  }, [problemLogs, filterPlatform]);

  const indepCount = problemLogs.filter((p) => p.independent === "Yes").length;
  const upsolveCount = problemLogs.filter((p) => p.solve_type === "Upsolve").length;
  const resolveDueCount = problemLogs.filter((p) => p.resolve_due).length;

  return (
    <div className="space-y-6">
      {/* KPI + Codeforces Sync Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 grid grid-cols-3 gap-3">
          <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-dark)]">
            <div className="font-mono text-[10px] text-zinc-400">LOGGED</div>
            <div className="font-display text-3xl text-[var(--accent-lime)] mt-1">
              {problemLogs.length}
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-dark)]">
            <div className="font-mono text-[10px] text-zinc-400">INDEPENDENT</div>
            <div className="font-display text-3xl text-[var(--accent-pie-gold)] mt-1">
              {indepCount}
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-dark)]">
            <div className="font-mono text-[10px] text-zinc-400">
              UPSOLVES / DUE
            </div>
            <div className="font-display text-3xl text-[var(--accent-core-cyan)] mt-1">
              {upsolveCount} / {resolveDueCount}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-dark)] flex flex-col justify-center">
          <div className="font-mono text-[10px] text-zinc-400 uppercase mb-1.5">
            CODEFORCES LIVE API SYNC (OPTIONAL)
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={syncHandle}
              onChange={(e) => setSyncHandle(e.target.value)}
              placeholder="CF handle (e.g. tourist)"
              className="flex-1 px-3 py-1.5 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-dark)] text-xs text-white focus:outline-none focus:border-[var(--accent-lime)]"
            />
            <TactileButton
              variant="surface"
              size="sm"
              onClick={handleCfSync}
              disabled={syncing}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? "animate-spin" : ""}`} />
              Sync AC
            </TactileButton>
          </div>
          {syncMsg && (
            <p className="font-mono text-[11px] text-[var(--accent-lime)] mt-1.5">
              {syncMsg}
            </p>
          )}
        </div>
      </div>

      {/* Add Problem Form */}
      <form
        onSubmit={handleSubmit}
        className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-dark)] space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl tracking-wider text-white">
            LOG PROBLEM & BOTTLENECK
          </h2>
          <span className="font-mono text-xs text-[var(--accent-lime)]">
            +40 XP / +15 π BASE • +25 XP / +10 π INDEP OR UPSOLVE
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <select
            value={platform}
            onChange={(e) => setPlatform(e.target.value as PlatformType)}
            className="px-3 py-2 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-dark)] text-sm text-white"
          >
            {PLATFORMS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          <input
            type="text"
            required
            value={problemName}
            onChange={(e) => setProblemName(e.target.value)}
            placeholder="Problem name (e.g. 1900D Small GCD)"
            className="px-3 py-2 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-dark)] text-sm text-white"
          />

          <input
            type="url"
            value={problemUrl}
            onChange={(e) => setProblemUrl(e.target.value)}
            placeholder="Problem URL (optional)"
            className="px-3 py-2 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-dark)] text-sm text-white"
          />

          <input
            type="text"
            value={rating}
            onChange={(e) => setRating(e.target.value)}
            placeholder="Rating / Difficulty (e.g. 1600 / Hard)"
            className="px-3 py-2 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-dark)] text-sm text-white"
          />

          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Primary Topic"
            className="px-3 py-2 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-dark)] text-sm text-white"
          />

          <select
            value={solveType}
            onChange={(e) => setSolveType(e.target.value as SolveType)}
            className="px-3 py-2 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-dark)] text-sm text-white"
          >
            {SOLVE_TYPES.map((s) => (
              <option key={s} value={s}>
                Type: {s}
              </option>
            ))}
          </select>

          <select
            value={independent}
            onChange={(e) => setIndependent(e.target.value as IndependentType)}
            className="px-3 py-2 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-dark)] text-sm text-white"
          >
            {INDEP_TYPES.map((ind) => (
              <option key={ind} value={ind}>
                Independent: {ind}
              </option>
            ))}
          </select>

          <select
            value={bottleneck}
            onChange={(e) => setBottleneck(e.target.value as BottleneckTag)}
            className="px-3 py-2 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-dark)] text-sm text-white"
          >
            {BOTTLENECKS.map((b) => (
              <option key={b} value={b}>
                Bottleneck: {b}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="number"
            min={0}
            value={timeMinutes}
            onChange={(e) => setTimeMinutes(Number(e.target.value))}
            placeholder="Minutes"
            className="w-full sm:w-32 px-3 py-2 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-dark)] text-sm text-white"
          />
          <input
            type="text"
            value={keyInsight}
            onChange={(e) => setKeyInsight(e.target.value)}
            placeholder="Key Insight / Invariant (1-line takeaway for future revision)"
            className="flex-1 px-3 py-2 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-dark)] text-sm text-white"
          />
          <TactileButton type="submit" variant="lime">
            <Plus className="w-4 h-4" /> Log Solve
          </TactileButton>
        </div>
      </form>

      {/* Filter Pills + Log List */}
      <div className="space-y-3">
        <div className="flex flex-wrap gap-1.5">
          {["All", "ResolveDue", ...PLATFORMS].map((f) => (
            <button
              key={f}
              onClick={() => setFilterPlatform(f)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition ${
                filterPlatform === f
                  ? "bg-[var(--accent-lime)] text-black font-bold"
                  : "bg-[var(--bg-surface)] text-zinc-400 border border-[var(--border-dark)] hover:text-white"
              }`}
            >
              {f === "ResolveDue" ? `Re-solve Due (${resolveDueCount})` : f}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="p-8 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-dark)] text-center text-sm text-zinc-500">
            No problems logged yet. Log your first solve or sync your Codeforces handle above!
          </div>
        ) : (
          <div className="space-y-2.5">
            {filtered.map((p) => (
              <motion.div
                key={p.id}
                whileHover={{ y: -1 }}
                className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-dark)] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-[var(--bg-surface-2)] text-[var(--accent-core-cyan)]">
                      {p.platform}
                    </span>
                    <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-[var(--bg-surface-2)] text-[var(--accent-pie-gold)]">
                      {p.rating_difficulty}
                    </span>
                    <span className="font-bold text-sm text-white">
                      {p.problem_name}
                    </span>
                    {p.problem_url && (
                      <a
                        href={p.problem_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-zinc-400 hover:text-[var(--accent-core-cyan)]"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                    <span>{p.logged_date}</span>
                    <span>• {p.primary_topic}</span>
                    <span>• {p.solve_type}</span>
                    <span>• Indep: {p.independent}</span>
                    <span>• {p.time_minutes}m</span>
                    {p.bottleneck_tag !== "None" && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[var(--accent-streak-red)]/15 text-[var(--accent-streak-red)] font-mono text-[10px]">
                        <AlertTriangle className="w-3 h-3" />
                        {p.bottleneck_tag}
                      </span>
                    )}
                  </div>

                  {p.key_insight && (
                    <p className="text-xs text-zinc-300 italic">
                      “{p.key_insight}”
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => toggleProblemResolveDue(p.id)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-mono cursor-pointer ${
                      p.resolve_due
                        ? "bg-[var(--accent-pie-gold)]/15 border-[var(--accent-pie-gold)]/40 text-[var(--accent-pie-gold)]"
                        : "bg-[var(--bg-surface-2)] border-[var(--border-dark)] text-zinc-400"
                    }`}
                  >
                    {p.resolve_due ? (
                      <>
                        <RotateCcw className="w-3 h-3" /> Due
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-3 h-3 text-[var(--accent-lime)]" /> Clear
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => deleteProblemLog(p.id)}
                    className="p-1.5 rounded-lg bg-[var(--bg-surface-2)] text-zinc-500 hover:text-[var(--accent-streak-red)] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

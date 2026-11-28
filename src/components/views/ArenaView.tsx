"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  CheckCircle2,
  Compass,
  ExternalLink,
  Flame,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  Timer,
  Trophy,
  Zap,
} from "lucide-react";
import { VERIFIED_RESOURCES } from "@/data/seed";
import { getPointerCoords } from "@/lib/fx";
import { playBlitzComplete } from "@/lib/sound";
import { useStatiksStore } from "@/store/useStatiksStore";
import { TactileButton } from "../TactileButton";

const BLITZ_PRESETS = [
  { label: "15m", minutes: 15 },
  { label: "25m", minutes: 25 },
  { label: "45m", minutes: 45 },
  { label: "2h", minutes: 120 },
];

export function ArenaView() {
  const {
    dsaTopics,
    csCoreModules,
    problemLogs,
    contestLogs,
    dailyQuests,
    soundEnabled,
    claimQuest,
    completeBlitzSprint,
    setActiveTab,
  } = useStatiksStore();

  const today = new Date().toISOString().slice(0, 10);

  // CP Blitz Timer State
  const [presetMinutes, setPresetMinutes] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          playBlitzComplete(soundEnabled);
          completeBlitzSprint(presetMinutes);
          return presetMinutes * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, presetMinutes, soundEnabled, completeBlitzSprint]);

  const selectPreset = (mins: number) => {
    setRunning(false);
    setPresetMinutes(mins);
    setSecondsLeft(mins * 60);
  };

  const minsDisplay = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secsDisplay = String(secondsLeft % 60).padStart(2, "0");

  // Aggregated KPIs
  const totalDsaSolves = useMemo(
    () => dsaTopics.reduce((acc, t) => acc + t.solved_problems, 0) + problemLogs.length,
    [dsaTopics, problemLogs.length]
  );
  const masteredTopics = useMemo(
    () => dsaTopics.filter((t) => t.status === "Mastered").length,
    [dsaTopics]
  );
  const coreReady = useMemo(
    () =>
      csCoreModules.filter(
        (m) => m.status === "Revised" || m.status === "Interview-Ready"
      ).length,
    [csCoreModules]
  );

  // Phase Mastery Data for Recharts
  const phaseData = useMemo(() => {
    const map = new Map<string, { solved: number; target: number }>();
    dsaTopics.forEach((t) => {
      const shortPhase = t.phase.split(":")[0];
      const cur = map.get(shortPhase) ?? { solved: 0, target: 0 };
      cur.solved += t.solved_problems;
      cur.target += t.target_problems;
      map.set(shortPhase, cur);
    });
    return Array.from(map.entries()).map(([phase, v]) => ({
      phase,
      pct: v.target > 0 ? Math.min(100, Math.round((v.solved / v.target) * 100)) : 0,
      solved: v.solved,
      target: v.target,
    }));
  }, [dsaTopics]);

  return (
    <div className="space-y-6">
      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          {
            label: "TOTAL SOLVES",
            value: totalDsaSolves,
            sub: `${problemLogs.length} logged runs`,
            color: "var(--accent-lime)",
            onClick: () => setActiveTab("problems"),
          },
          {
            label: "DSA TOPICS MASTERED",
            value: `${masteredTopics}/28`,
            sub: "5-phase roadmap",
            color: "var(--accent-pie-gold)",
            onClick: () => setActiveTab("dsa"),
          },
          {
            label: "CS CORE READY",
            value: `${coreReady}/26`,
            sub: "Revised + Interview-Ready",
            color: "var(--accent-core-cyan)",
            onClick: () => setActiveTab("cscore"),
          },
          {
            label: "CONTESTS LOGGED",
            value: contestLogs.length,
            sub: "+2 upsolve protocol",
            color: "var(--accent-streak-red)",
            onClick: () => setActiveTab("contests"),
          },
        ].map((kpi) => (
          <motion.div
            key={kpi.label}
            whileHover={{ y: -2 }}
            transition={{ type: "spring", stiffness: 420, damping: 28 }}
            onClick={kpi.onClick}
            className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-dark)] hover:border-zinc-500 cursor-pointer transition-colors"
          >
            <div className="font-mono text-[10px] uppercase tracking-widest text-zinc-400">
              {kpi.label}
            </div>
            <div
              className="font-display text-4xl mt-1 leading-none"
              style={{ color: kpi.color }}
            >
              {kpi.value}
            </div>
            <div className="text-xs text-zinc-500 mt-1">{kpi.sub}</div>
          </motion.div>
        ))}
      </div>

      {/* Main Grid: Daily Quests + CP Blitz Timer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Daily CP Bounties */}
        <div className="lg:col-span-7 p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-dark)]">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Flame className="w-5 h-5 text-[var(--accent-pie-gold)]" />
              <h2 className="font-display text-2xl tracking-wider text-white">
                DAILY CP BOUNTIES
              </h2>
            </div>
            <span className="font-mono text-xs text-zinc-400">
              RESETS DAILY • {today}
            </span>
          </div>

          <div className="space-y-3">
            {dailyQuests.map((q) => {
              const claimed = q.claimedDate === today;
              return (
                <motion.div
                  key={q.id}
                  whileHover={{ y: -2 }}
                  transition={{ type: "spring", stiffness: 420, damping: 28 }}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl border ${
                    claimed
                      ? "bg-[#17191D] border-[var(--accent-lime)]/30 opacity-75"
                      : "bg-[var(--bg-surface-2)] border-[var(--border-dark)]"
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-white">
                        {q.title}
                      </span>
                      <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-[var(--accent-lime)]/15 text-[var(--accent-lime)]">
                        +{q.xpReward} XP
                      </span>
                      <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-[var(--accent-pie-gold)]/15 text-[var(--accent-pie-gold)]">
                        +{q.pieReward} π
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400 mt-1">{q.description}</p>
                  </div>

                  <TactileButton
                    variant={claimed ? "surface" : "lime"}
                    size="sm"
                    disabled={claimed}
                    onClick={(e) => claimQuest(q.id, getPointerCoords(e))}
                    className="shrink-0"
                  >
                    {claimed ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-[var(--accent-lime)]" />
                        Claimed
                      </>
                    ) : (
                      <>
                        <Zap className="w-3.5 h-3.5" />
                        Claim Bounty
                      </>
                    )}
                  </TactileButton>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* CP Blitz Timer & Mindset Protocol */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          <div className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-dark)]">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Timer className="w-5 h-5 text-[var(--accent-lime)]" />
                <h2 className="font-display text-2xl tracking-wider text-white">
                  CP BLITZ TIMER
                </h2>
              </div>
              <div className="flex gap-1">
                {BLITZ_PRESETS.map((p) => (
                  <button
                    key={p.minutes}
                    onClick={() => selectPreset(p.minutes)}
                    className={`font-mono text-xs px-2.5 py-1 rounded-lg border cursor-pointer transition ${
                      presetMinutes === p.minutes
                        ? "bg-[var(--accent-lime)] text-black font-bold border-transparent"
                        : "bg-[var(--bg-surface-2)] text-zinc-400 border-[var(--border-dark)] hover:text-white"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="my-4 py-5 rounded-2xl bg-[#14161A] border border-[var(--border-dark)] text-center">
              <div className="font-display text-6xl sm:text-7xl tracking-wider text-white tabular-nums">
                {minsDisplay}:{secsDisplay}
              </div>
              <div className="font-mono text-[11px] text-zinc-500 mt-1">
                ZERO-HINT SPRINT • +{Math.max(20, Math.round(presetMinutes * 1.5))} XP / +
                {Math.max(5, Math.round(presetMinutes / 3))} π
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <TactileButton
                variant={running ? "danger" : "lime"}
                className="flex-1"
                onClick={() => setRunning((r) => !r)}
              >
                {running ? (
                  <>
                    <Pause className="w-4 h-4" /> Pause
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" /> Start Blitz
                  </>
                )}
              </TactileButton>

              <TactileButton
                variant="surface"
                onClick={() => {
                  setRunning(false);
                  setSecondsLeft(presetMinutes * 60);
                }}
                title="Reset Timer"
              >
                <RotateCcw className="w-4 h-4" />
              </TactileButton>

              <TactileButton
                variant="gold"
                onClick={(e) => {
                  setRunning(false);
                  setSecondsLeft(presetMinutes * 60);
                  completeBlitzSprint(presetMinutes, getPointerCoords(e));
                }}
              >
                <Trophy className="w-4 h-4" /> Finish & Claim
              </TactileButton>
            </div>
          </div>

          {/* Pure CP Mindset Protocol */}
          <div className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-dark)]">
            <div className="flex items-center gap-2 mb-3">
              <ShieldAlert className="w-5 h-5 text-[var(--accent-streak-red)]" />
              <h3 className="font-display text-xl tracking-wider text-white">
                PURE CP MINDSET PROTOCOL
              </h3>
            </div>
            <ul className="space-y-2 text-xs text-zinc-300">
              <li className="flex items-start gap-2">
                <span className="font-mono text-[var(--accent-lime)] font-bold">01</span>
                <span>
                  <strong className="text-white">35-Min Zero-Hint Rule:</strong>{" "}
                  Think on paper with invariants & small cases before touching editorials.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-mono text-[var(--accent-pie-gold)] font-bold">02</span>
                <span>
                  <strong className="text-white">+2 Contest Upsolve:</strong>{" "}
                  Always upsolve at least 2 problems beyond your live contest score (+50 XP bonus).
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-mono text-[var(--accent-core-cyan)] font-bold">03</span>
                <span>
                  <strong className="text-white">Bottleneck Tagging:</strong>{" "}
                  Classify every miss (Observation Gap, Math/Proof, Edge Case) to eliminate blind spots.
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Phase Mastery Chart + Verified Platform Launchpad */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-dark)]">
          <h3 className="font-display text-2xl tracking-wider text-white mb-4">
            DSA PHASE MASTERY (%)
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={phaseData} margin={{ top: 8, right: 12, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2E323B" vertical={false} />
                <XAxis
                  dataKey="phase"
                  tick={{ fill: "#A1A1AA", fontSize: 11, fontFamily: "JetBrains Mono" }}
                  axisLine={{ stroke: "#2E323B" }}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: "#A1A1AA", fontSize: 11, fontFamily: "JetBrains Mono" }}
                  axisLine={{ stroke: "#2E323B" }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1E2024",
                    borderColor: "#2E323B",
                    borderRadius: "12px",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="pct" name="Mastery %" fill="var(--accent-lime)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-6 p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-dark)]">
          <div className="flex items-center gap-2 mb-4">
            <Compass className="w-5 h-5 text-[var(--accent-core-cyan)]" />
            <h3 className="font-display text-2xl tracking-wider text-white">
              VERIFIED PLATFORM LAUNCHPAD
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {VERIFIED_RESOURCES.map((res) => (
              <a
                key={res.url}
                href={res.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group p-3 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-dark)] hover:border-[var(--accent-core-cyan)] transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-mono text-[10px] text-[var(--accent-core-cyan)] uppercase">
                      {res.tag}
                    </span>
                    <ExternalLink className="w-3 h-3 text-zinc-500 group-hover:text-[var(--accent-core-cyan)]" />
                  </div>
                  <div className="font-semibold text-xs text-white mt-1">
                    {res.label}
                  </div>
                </div>
                <div className="text-[11px] text-zinc-400 mt-1 line-clamp-2">
                  {res.desc}
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

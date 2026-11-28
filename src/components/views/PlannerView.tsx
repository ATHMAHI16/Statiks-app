"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Circle,
  ExternalLink,
  Flame,
  Plus,
  RotateCcw,
  Settings2,
  Sparkles,
  Trophy,
  Zap,
} from "lucide-react";
import { getPointerCoords } from "@/lib/fx";
import { useStatiksStore } from "@/store/useStatiksStore";
import {
  PlannerFocusOption,
  PlannerHoursOption,
  PlannerLevelOption,
  PlannerTaskCategory,
} from "@/types/statiks";
import { TactileButton } from "../TactileButton";

const DURATION_PRESETS = [30, 45, 50, 60, 90];

const HOURS_OPTIONS: { value: PlannerHoursOption; desc: string }[] = [
  { value: "2 hrs/day", desc: "2 focused missions/day — sustainable college schedule" },
  { value: "3-4 hrs/day", desc: "3 missions/day — optimal placement + CP pace" },
  { value: "5+ hrs/day Beast Mode", desc: "4 missions/day — full-throttle arena grind" },
];

const LEVEL_OPTIONS: { value: PlannerLevelOption; desc: string }[] = [
  { value: "Beginner: Phase 1-5", desc: "Start from Foundations & C++ STL (DSA-01..28)" },
  { value: "Intermediate: Phase 2-5", desc: "Skip basics, hit Linear, Graphs, DP & Pure CP" },
  { value: "Pure CP Push: Phase 3-5", desc: "Trees, Graphs, DP, SegTrees, NT & Quant-Edge" },
];

const FOCUS_OPTIONS: { value: PlannerFocusOption; desc: string }[] = [
  {
    value: "Balanced Placement + CP",
    desc: "Steady DSA progression + speed drills for OAs & interviews",
  },
  {
    value: "Pure Competitive Programming",
    desc: "Rated/virtual contests every 4th day + mandatory +2 upsolve days",
  },
  {
    value: "Quant & Math-Heavy CP",
    desc: "Prioritizes Number Theory, EV/Probability DP, Combinatorics & Markov Chains",
  },
];

const CATEGORY_BADGE: Record<PlannerTaskCategory, string> = {
  DSA: "bg-[var(--accent-lime)]/15 text-[var(--accent-lime)] border-[var(--accent-lime)]/40",
  "CP Contest":
    "bg-[var(--accent-streak-red)]/15 text-[var(--accent-streak-red)] border-[var(--accent-streak-red)]/40",
  Upsolve:
    "bg-[var(--accent-pie-gold)]/15 text-[var(--accent-pie-gold)] border-[var(--accent-pie-gold)]/40",
  "CP Speed":
    "bg-[var(--accent-pie-gold)]/15 text-[var(--accent-pie-gold)] border-[var(--accent-pie-gold)]/40",
  "CS Core":
    "bg-[var(--accent-core-cyan)]/15 text-[var(--accent-core-cyan)] border-[var(--accent-core-cyan)]/40",
  Custom: "bg-zinc-800 text-zinc-200 border-zinc-600",
};

export function PlannerView() {
  const {
    planner,
    generatePlan,
    setPlannerCurrentDay,
    togglePlannerTask,
    addCustomPlannerTask,
    pushPlannerTask,
    endDayAndRollover,
    resetPlanner,
  } = useStatiksStore();

  // Wizard State
  const [durationDays, setDurationDays] = useState(45);
  const [dailyHours, setDailyHours] = useState<PlannerHoursOption>("3-4 hrs/day");
  const [level, setLevel] = useState<PlannerLevelOption>("Intermediate: Phase 2-5");
  const [focus, setFocus] = useState<PlannerFocusOption>("Balanced Placement + CP");
  const [includeCsCore, setIncludeCsCore] = useState(true);

  // Custom Task Modal/Inline State
  const [showAddCustom, setShowAddCustom] = useState(false);
  const [customTitle, setCustomTitle] = useState("");
  const [customUrl, setCustomUrl] = useState("");

  const activeDayObj = useMemo(() => {
    return (
      planner.days.find((d) => d.dayNumber === planner.currentDay) ||
      planner.days[0]
    );
  }, [planner.days, planner.currentDay]);

  const { totalTasks, completedTasks, overallPct } = useMemo(() => {
    let total = 0;
    let done = 0;
    planner.days.forEach((d) => {
      total += d.tasks.length;
      done += d.tasks.filter((t) => t.completed).length;
    });
    return {
      totalTasks: total,
      completedTasks: done,
      overallPct: total > 0 ? Math.round((done / total) * 100) : 0,
    };
  }, [planner.days]);

  const hasRolledUnfinished = useMemo(() => {
    if (!activeDayObj) return false;
    return activeDayObj.tasks.some(
      (t) => !t.completed && t.rolledFromDay !== undefined
    );
  }, [activeDayObj]);

  const handleWizardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clampedDays = Math.max(7, Math.min(180, Number(durationDays) || 45));
    generatePlan(
      {
        durationDays: clampedDays,
        dailyHours,
        level,
        focus,
        includeCsCore,
        createdAt: new Date().toISOString().slice(0, 10),
      },
      getPointerCoords(e as unknown as React.MouseEvent)
    );
  };

  const handleAddCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTitle.trim() || !activeDayObj) return;
    addCustomPlannerTask(activeDayObj.dayNumber, customTitle.trim(), customUrl);
    setCustomTitle("");
    setCustomUrl("");
    setShowAddCustom(false);
  };

  // ==========================================================================
  // 5-QUESTION ONBOARDING WIZARD
  // ==========================================================================
  if (!planner.config || planner.days.length === 0) {
    return (
      <div className="max-w-3xl mx-auto">
        <form
          onSubmit={handleWizardSubmit}
          className="p-6 sm:p-8 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-dark)] space-y-6 shadow-2xl"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 font-mono text-[11px] px-2.5 py-1 rounded-lg bg-[var(--accent-lime)]/15 text-[var(--accent-lime)] border border-[var(--accent-lime)]/40 mb-2">
                <Sparkles className="w-3.5 h-3.5" />
                ADAPTIVE SPRINT GENERATOR
              </div>
              <h1 className="font-display text-4xl tracking-wider text-white">
                CONFIGURE YOUR DAILY GRIND
              </h1>
              <p className="text-xs text-zinc-400 mt-1">
                Answer 5 quick questions to generate your Day 1–N mission roadmap with automatic unfinished-task rollover.
              </p>
            </div>
            <div className="font-mono text-xs px-3 py-1.5 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--accent-pie-gold)]/40 text-[var(--accent-pie-gold)] shrink-0">
              +50 XP / +20 π
            </div>
          </div>

          {/* Q1: Sprint Duration */}
          <div className="space-y-2">
            <label className="block font-mono text-xs uppercase text-zinc-300 font-bold">
              Q1. Sprint Duration (7–180 Days)
            </label>
            <div className="flex flex-wrap items-center gap-2">
              {DURATION_PRESETS.map((d) => (
                <button
                  type="button"
                  key={d}
                  onClick={() => setDurationDays(d)}
                  className={`font-mono text-xs px-3.5 py-2 rounded-xl border cursor-pointer transition ${
                    durationDays === d
                      ? "bg-[var(--accent-lime)] text-black font-bold border-transparent"
                      : "bg-[var(--bg-surface-2)] text-zinc-300 border-[var(--border-dark)] hover:border-zinc-500"
                  }`}
                >
                  {d}d
                </button>
              ))}
              <input
                type="number"
                min={7}
                max={180}
                value={durationDays}
                onChange={(e) => setDurationDays(Number(e.target.value))}
                className="w-24 px-3 py-2 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-dark)] font-mono text-xs text-white focus:outline-none focus:border-[var(--accent-lime)]"
              />
            </div>
          </div>

          {/* Q2: Daily Grind Hours */}
          <div className="space-y-2">
            <label className="block font-mono text-xs uppercase text-zinc-300 font-bold">
              Q2. Daily Grind Hours
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {HOURS_OPTIONS.map((opt) => (
                <button
                  type="button"
                  key={opt.value}
                  onClick={() => setDailyHours(opt.value)}
                  className={`p-3 rounded-xl border text-left cursor-pointer transition ${
                    dailyHours === opt.value
                      ? "bg-[var(--accent-lime)]/15 border-[var(--accent-lime)] text-white"
                      : "bg-[var(--bg-surface-2)] border-[var(--border-dark)] text-zinc-400 hover:border-zinc-500"
                  }`}
                >
                  <div className="font-bold text-xs text-white">{opt.value}</div>
                  <div className="text-[11px] text-zinc-400 mt-1">{opt.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Q3: Current Level */}
          <div className="space-y-2">
            <label className="block font-mono text-xs uppercase text-zinc-300 font-bold">
              Q3. Current Level
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {LEVEL_OPTIONS.map((opt) => (
                <button
                  type="button"
                  key={opt.value}
                  onClick={() => setLevel(opt.value)}
                  className={`p-3 rounded-xl border text-left cursor-pointer transition ${
                    level === opt.value
                      ? "bg-[var(--accent-core-cyan)]/15 border-[var(--accent-core-cyan)] text-white"
                      : "bg-[var(--bg-surface-2)] border-[var(--border-dark)] text-zinc-400 hover:border-zinc-500"
                  }`}
                >
                  <div className="font-bold text-xs text-white">{opt.value}</div>
                  <div className="text-[11px] text-zinc-400 mt-1">{opt.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Q4: Primary Focus */}
          <div className="space-y-2">
            <label className="block font-mono text-xs uppercase text-zinc-300 font-bold">
              Q4. Primary Focus
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {FOCUS_OPTIONS.map((opt) => (
                <button
                  type="button"
                  key={opt.value}
                  onClick={() => setFocus(opt.value)}
                  className={`p-3 rounded-xl border text-left cursor-pointer transition ${
                    focus === opt.value
                      ? "bg-[var(--accent-pie-gold)]/15 border-[var(--accent-pie-gold)] text-white"
                      : "bg-[var(--bg-surface-2)] border-[var(--border-dark)] text-zinc-400 hover:border-zinc-500"
                  }`}
                >
                  <div className="font-bold text-xs text-white">{opt.value}</div>
                  <div className="text-[11px] text-zinc-400 mt-1">{opt.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Q5: Include CS Core */}
          <div className="space-y-2">
            <label className="block font-mono text-xs uppercase text-zinc-300 font-bold">
              Q5. Include CS Core Daily Revision?
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setIncludeCsCore(true)}
                className={`p-3 rounded-xl border text-left cursor-pointer transition ${
                  includeCsCore
                    ? "bg-[var(--accent-lime)]/15 border-[var(--accent-lime)] text-white"
                    : "bg-[var(--bg-surface-2)] border-[var(--border-dark)] text-zinc-400"
                }`}
              >
                <div className="font-bold text-xs text-white">
                  Yes: 1 CS Core module every 2nd day
                </div>
                <div className="text-[11px] text-zinc-400 mt-0.5">
                  OS, DBMS, CN, OOP, System Design & Quant drills
                </div>
              </button>
              <button
                type="button"
                onClick={() => setIncludeCsCore(false)}
                className={`p-3 rounded-xl border text-left cursor-pointer transition ${
                  !includeCsCore
                    ? "bg-[var(--accent-lime)]/15 border-[var(--accent-lime)] text-white"
                    : "bg-[var(--bg-surface-2)] border-[var(--border-dark)] text-zinc-400"
                }`}
              >
                <div className="font-bold text-xs text-white">
                  No: DSA & CP only
                </div>
                <div className="text-[11px] text-zinc-400 mt-0.5">
                  100% pure problem-solving & contest speed
                </div>
              </button>
            </div>
          </div>

          <TactileButton type="submit" variant="lime" size="lg" className="w-full">
            <Zap className="w-4 h-4" />
            LAUNCH {durationDays}-DAY MISSION PLAN (+50 XP / +20 π)
          </TactileButton>
        </form>
      </div>
    );
  }

  // ==========================================================================
  // DAY-BY-DAY MISSION DASHBOARD & AUTO-ROLLOVER ENGINE
  // ==========================================================================
  const totalDays = planner.days.length;
  const activeDoneCount = activeDayObj
    ? activeDayObj.tasks.filter((t) => t.completed).length
    : 0;
  const activeTotalCount = activeDayObj ? activeDayObj.tasks.length : 0;
  const activeUnfinishedCount = activeTotalCount - activeDoneCount;

  return (
    <div className="space-y-5">
      {/* Top Command Bar */}
      <div className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-dark)] space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="px-3.5 py-2 rounded-xl bg-[var(--accent-pie-gold)] text-black font-display text-2xl tracking-wider leading-none">
              DAY {planner.currentDay} / {totalDays}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <CalendarDays className="w-4 h-4 text-[var(--accent-lime)]" />
                <span className="font-bold text-sm text-white">
                  {planner.config.focus}
                </span>
                <span className="font-mono text-[11px] text-zinc-400">
                  • {planner.config.dailyHours}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-zinc-400 mt-1">
                <span>
                  OVERALL:{" "}
                  <strong className="text-[var(--accent-lime)]">
                    {overallPct}%
                  </strong>{" "}
                  ({completedTasks}/{totalTasks})
                </span>
                <span className="flex items-center gap-1 text-[var(--accent-pie-gold)]">
                  <Trophy className="w-3.5 h-3.5" />
                  PERFECT DAYS: {planner.perfectDaysCount}
                </span>
                <span className="flex items-center gap-1 text-[var(--accent-streak-red)]">
                  <RotateCcw className="w-3.5 h-3.5" />
                  AUTO-ROLLED: {planner.totalRolledCount}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <TactileButton
              variant="surface"
              size="sm"
              onClick={() => setShowAddCustom((v) => !v)}
            >
              <Plus className="w-3.5 h-3.5" /> Add Custom Task
            </TactileButton>

            <TactileButton
              variant="surface"
              size="sm"
              onClick={() => {
                if (
                  window.confirm(
                    "Reconfigure your sprint plan? Current day progress will be replaced."
                  )
                ) {
                  resetPlanner();
                }
              }}
            >
              <Settings2 className="w-3.5 h-3.5" /> Reconfigure Plan
            </TactileButton>

            <TactileButton
              variant={activeUnfinishedCount === 0 ? "lime" : "gold"}
              size="sm"
              onClick={(e) => endDayAndRollover(getPointerCoords(e))}
            >
              <span>END DAY {planner.currentDay} & ROLLOVER</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </TactileButton>
          </div>
        </div>

        {/* Horizontal Interactive Day Strip (D1..DN) */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5 pt-1">
          {planner.days.map((d) => {
            const isCurrent = d.dayNumber === planner.currentDay;
            const hasTasks = d.tasks.length > 0;
            const allDone = hasTasks && d.tasks.every((t) => t.completed);
            const hasRolledUnfinishedInDay = d.tasks.some(
              (t) => !t.completed && t.rolledFromDay !== undefined
            );

            let pillClass =
              "bg-[var(--bg-surface-2)] text-zinc-400 border-[var(--border-dark)] hover:text-white";
            if (isCurrent) {
              pillClass =
                "bg-[#FFE100] text-black font-extrabold border-transparent shadow-[0_0_12px_rgba(255,225,0,0.35)]";
            } else if (hasRolledUnfinishedInDay) {
              pillClass =
                "bg-[#FF4D6D]/20 text-[#FF4D6D] font-bold border-[#FF4D6D]/60";
            } else if (allDone || d.isPerfect) {
              pillClass =
                "bg-[#9BEC00]/20 text-[#9BEC00] font-bold border-[#9BEC00]/60";
            }

            return (
              <button
                key={d.dayNumber}
                onClick={() => setPlannerCurrentDay(d.dayNumber)}
                className={`font-mono text-xs px-2.5 py-1.5 rounded-lg border shrink-0 cursor-pointer transition ${pillClass}`}
              >
                D{d.dayNumber}
              </button>
            );
          })}
        </div>
      </div>

      {/* Add Custom Task Form */}
      <AnimatePresence>
        {showAddCustom && (
          <motion.form
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            onSubmit={handleAddCustomSubmit}
            className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--accent-lime)]/50 flex flex-col sm:flex-row gap-2.5"
          >
            <input
              type="text"
              required
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              placeholder={`Custom task for Day ${planner.currentDay} (e.g. Solve CF 1800D)`}
              className="flex-1 px-3 py-2 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-dark)] text-sm text-white focus:outline-none focus:border-[var(--accent-lime)]"
            />
            <input
              type="url"
              value={customUrl}
              onChange={(e) => setCustomUrl(e.target.value)}
              placeholder="Optional URL"
              className="sm:w-56 px-3 py-2 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-dark)] text-sm text-white focus:outline-none focus:border-[var(--accent-lime)]"
            />
            <TactileButton type="submit" variant="lime" size="sm">
              <Plus className="w-4 h-4" /> Add to D{planner.currentDay}
            </TactileButton>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Priority Rollover Alert Banner */}
      {hasRolledUnfinished && (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="p-4 rounded-2xl bg-[#FF4D6D]/15 border border-[#FF4D6D] flex items-center gap-3"
        >
          <AlertTriangle className="w-5 h-5 text-[#FF4D6D] shrink-0" />
          <div>
            <div className="font-display text-xl tracking-wider text-[#FF4D6D] leading-none">
              PRIORITY ROLLOVER: COMPLETE THESE CARRIED-OVER TASKS FIRST!
            </div>
            <p className="text-xs text-zinc-200 mt-1">
              Unfinished tasks automatically move one day ahead to the top of your queue so zero backlog leaks.
            </p>
          </div>
        </motion.div>
      )}

      {/* Active Day Mission List */}
      {activeDayObj && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl tracking-wider text-white">
              DAY {activeDayObj.dayNumber} MISSIONS ({activeDoneCount}/
              {activeTotalCount})
            </h2>
            <span className="font-mono text-xs text-zinc-400">
              +35 XP / +12 π PER TASK • +100 XP / +40 π PERFECT DAY
            </span>
          </div>

          {activeDayObj.tasks.length === 0 ? (
            <div className="p-8 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-dark)] text-center space-y-2">
              <Flame className="w-8 h-8 text-[var(--accent-lime)] mx-auto" />
              <div className="font-display text-2xl text-white">
                DAY {activeDayObj.dayNumber} CLEARED!
              </div>
              <p className="text-xs text-zinc-400">
                All tasks were completed or rolled forward. Click End Day & Rollover to advance!
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {activeDayObj.tasks.map((task) => {
                const isRolled =
                  !task.completed && task.rolledFromDay !== undefined;
                return (
                  <motion.div
                    key={task.id}
                    layout
                    whileHover={{ y: -2 }}
                    transition={{ type: "spring", stiffness: 420, damping: 28 }}
                    className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                      task.completed
                        ? "bg-[#17191D] border-[var(--accent-lime)]/35 opacity-75"
                        : isRolled
                          ? "bg-[var(--bg-surface)] border-[#FF4D6D]/80 shadow-[0_0_16px_rgba(255,77,109,0.12)]"
                          : "bg-[var(--bg-surface)] border-[var(--border-dark)] hover:border-zinc-500"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <button
                        onClick={(e) =>
                          togglePlannerTask(
                            activeDayObj.dayNumber,
                            task.id,
                            getPointerCoords(e)
                          )
                        }
                        className="mt-0.5 cursor-pointer shrink-0"
                        title="Complete Task (+35 XP / +12 π)"
                      >
                        {task.completed ? (
                          <CheckCircle2 className="w-6 h-6 text-[var(--accent-lime)]" />
                        ) : (
                          <Circle
                            className={`w-6 h-6 ${
                              isRolled ? "text-[#FF4D6D]" : "text-zinc-500 hover:text-[var(--accent-lime)]"
                            }`}
                          />
                        )}
                      </button>

                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          {isRolled && (
                            <span className="font-mono text-[10px] font-extrabold px-2 py-0.5 rounded bg-[#FF4D6D] text-white">
                              ROLLED FROM DAY {task.rolledFromDay} • DO FIRST
                            </span>
                          )}
                          <span
                            className={`font-mono text-[10px] px-2 py-0.5 rounded border ${CATEGORY_BADGE[task.category]}`}
                          >
                            {task.category}
                          </span>
                          <span
                            className={`font-bold text-sm ${
                              task.completed
                                ? "line-through text-zinc-400"
                                : "text-white"
                            }`}
                          >
                            {task.title}
                          </span>
                        </div>

                        {task.subtitle && (
                          <p className="text-xs text-zinc-400 mt-1">
                            {task.subtitle}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 pl-9 sm:pl-0">
                      {task.url && (
                        <a
                          href={task.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-dark)] text-xs font-mono text-[var(--accent-core-cyan)] hover:border-[var(--accent-core-cyan)]"
                        >
                          {task.urlLabel || "Open"}
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}

                      {!task.completed && (
                        <button
                          onClick={(e) =>
                            pushPlannerTask(
                              activeDayObj.dayNumber,
                              task.id,
                              getPointerCoords(e)
                            )
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-dark)] hover:border-[var(--accent-pie-gold)] text-xs font-mono text-zinc-300 hover:text-[var(--accent-pie-gold)] cursor-pointer transition"
                          title={`Push task to Day ${activeDayObj.dayNumber + 1}`}
                        >
                          Push → D{activeDayObj.dayNumber + 1}
                        </button>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

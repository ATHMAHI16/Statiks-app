"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  CAREER_SEED,
  CUSTOM_REWARDS_SEED,
  DAILY_QUESTS_SEED,
  HACKATHONS_SEED,
  RANK_LADDER,
} from "@/data/seed";
import {
  CURATED_CS_CORE_MODULES,
  CURATED_DSA_TOPICS,
  hydrateCsCoreModules,
  hydrateDsaTopics,
} from "@/data/statiksSeed";
import {
  emitFloatingReward,
  fireGrandmasterConfetti,
  fireStatiksConfetti,
} from "@/lib/fx";
import { buildAdaptivePlan } from "@/lib/plannerEngine";
import { playCoinChime, playLevelUpChime, playTapClick } from "@/lib/sound";
import {
  CareerOpportunity,
  CareerStatus,
  ContestLog,
  CoreStatus,
  CsCoreModule,
  CustomReward,
  DailyQuest,
  DsaTopic,
  HackathonProject,
  HackathonStatus,
  NavTab,
  PlannerConfig,
  PlannerState,
  ProblemLog,
  RankDef,
  ThemeId,
  TopicStatus,
} from "@/types/statiks";

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

function dayDiff(fromDate: string, toDate: string): number {
  const a = new Date(fromDate + "T00:00:00Z").getTime();
  const b = new Date(toDate + "T00:00:00Z").getTime();
  return Math.round((b - a) / (1000 * 60 * 60 * 24));
}

export function getRankForXp(xp: number): {
  current: RankDef;
  next: RankDef | null;
  progressPct: number;
} {
  let current = RANK_LADDER[0];
  let next: RankDef | null = RANK_LADDER[1] ?? null;

  for (let i = 0; i < RANK_LADDER.length; i++) {
    if (xp >= RANK_LADDER[i].minXp) {
      current = RANK_LADDER[i];
      next = RANK_LADDER[i + 1] ?? null;
    }
  }

  if (!next) {
    return { current, next: null, progressPct: 100 };
  }

  const span = next.minXp - current.minXp;
  const gained = xp - current.minXp;
  const progressPct = Math.max(0, Math.min(100, Math.round((gained / span) * 100)));
  return { current, next, progressPct };
}

interface AwardCoords {
  x: number;
  y: number;
}

const INITIAL_PLANNER: PlannerState = {
  config: null,
  days: [],
  currentDay: 1,
  perfectDaysCount: 0,
  totalRolledCount: 0,
};

export interface StatiksState {
  // Profile & Gamification
  xp: number;
  pieCoins: number;
  streakDays: number;
  lastActiveDate: string;
  boostRemaining: number;
  freezeShields: number;
  activeTheme: ThemeId;
  unlockedThemes: ThemeId[];
  soundEnabled: boolean;
  cfHandle: string;
  lcHandle: string;
  activeTab: NavTab;

  // Data Collections
  dsaTopics: DsaTopic[];
  csCoreModules: CsCoreModule[];
  problemLogs: ProblemLog[];
  contestLogs: ContestLog[];
  careerOpportunities: CareerOpportunity[];
  hackathonsProjects: HackathonProject[];
  dailyQuests: DailyQuest[];
  customRewards: CustomReward[];

  // Part 2: Adaptive Day-by-Day Planner
  planner: PlannerState;

  // Internal award helper
  awardXpAndPie: (
    baseXp: number,
    basePie: number,
    coords?: AwardCoords,
    celebrate?: boolean
  ) => { finalXp: number; finalPie: number; rankedUp: boolean };

  // Navigation & Settings
  setActiveTab: (tab: NavTab) => void;
  toggleSound: () => void;
  setHandles: (cfHandle: string, lcHandle: string) => void;
  checkInStreak: (coords?: AwardCoords) => void;

  // Quests & Blitz
  claimQuest: (questId: string, coords?: AwardCoords) => void;
  completeBlitzSprint: (minutes: number, coords?: AwardCoords) => void;

  // Adaptive Planner Actions
  generatePlan: (config: PlannerConfig, coords?: AwardCoords) => void;
  setPlannerCurrentDay: (dayNumber: number) => void;
  togglePlannerTask: (dayNumber: number, taskId: string, coords?: AwardCoords) => void;
  addCustomPlannerTask: (dayNumber: number, title: string, url?: string) => void;
  pushPlannerTask: (fromDay: number, taskId: string, coords?: AwardCoords) => void;
  endDayAndRollover: (coords?: AwardCoords) => void;
  resetPlanner: () => void;

  // DSA Topics
  incrementTopicSolve: (topicId: string, coords?: AwardCoords) => void;
  decrementTopicSolve: (topicId: string) => void;
  cycleTopicStatus: (topicId: string, coords?: AwardCoords) => void;
  setTopicConfidence: (topicId: string, confidence: number) => void;
  updateTopicNotes: (topicId: string, notes: string) => void;

  // CS Core Modules
  cycleCoreStatus: (moduleId: string, coords?: AwardCoords) => void;
  setCoreConfidence: (moduleId: string, confidence: number) => void;

  // Problem Logs
  addProblemLog: (log: Omit<ProblemLog, "id">, coords?: AwardCoords) => void;
  importProblemLogs: (logs: Omit<ProblemLog, "id">[]) => number;
  toggleProblemResolveDue: (id: string) => void;
  deleteProblemLog: (id: string) => void;

  // Contest Logs
  addContestLog: (log: Omit<ContestLog, "id">, coords?: AwardCoords) => void;
  importContestLogs: (logs: Omit<ContestLog, "id">[]) => number;
  deleteContestLog: (id: string) => void;

  // Career & Hackathons
  addCareerOpportunity: (item: Omit<CareerOpportunity, "id">) => void;
  advanceCareerStatus: (
    id: string,
    status: CareerStatus,
    coords?: AwardCoords
  ) => void;
  deleteCareerOpportunity: (id: string) => void;

  addHackathonProject: (item: Omit<HackathonProject, "id">) => void;
  advanceHackathonStatus: (
    id: string,
    status: HackathonStatus,
    coords?: AwardCoords
  ) => void;
  deleteHackathonProject: (id: string) => void;

  // Pie Vault Shop
  buyXpOverdrive: (coords?: AwardCoords) => boolean;
  buyStreakFreeze: (coords?: AwardCoords) => boolean;
  unlockOrEquipTheme: (theme: ThemeId, coords?: AwardCoords) => boolean;
  addCustomReward: (title: string, cost: number, emoji: string) => void;
  redeemCustomReward: (id: string, coords?: AwardCoords) => boolean;
  deleteCustomReward: (id: string) => void;

  // Backup / Reset
  exportSnapshot: () => string;
  importSnapshot: (json: string) => boolean;
  resetAllData: () => void;
}

export const useStatiksStore = create<StatiksState>()(
  persist(
    (set, get) => ({
      xp: 0,
      pieCoins: 150,
      streakDays: 1,
      lastActiveDate: todayStr(),
      boostRemaining: 0,
      freezeShields: 1,
      activeTheme: "default",
      unlockedThemes: ["default"],
      soundEnabled: true,
      cfHandle: "",
      lcHandle: "",
      activeTab: "arena",

      dsaTopics: CURATED_DSA_TOPICS,
      csCoreModules: CURATED_CS_CORE_MODULES,
      problemLogs: [],
      contestLogs: [],
      careerOpportunities: CAREER_SEED,
      hackathonsProjects: HACKATHONS_SEED,
      dailyQuests: DAILY_QUESTS_SEED,
      customRewards: CUSTOM_REWARDS_SEED,
      planner: INITIAL_PLANNER,

      awardXpAndPie: (baseXp, basePie, coords, celebrate = false) => {
        const state = get();
        const prevRank = getRankForXp(state.xp).current.badge;
        const hasBoost = state.boostRemaining > 0 && baseXp > 0;
        const finalXp = hasBoost ? baseXp * 2 : baseXp;
        const finalPie = basePie;
        const nextXp = state.xp + finalXp;
        const nextRank = getRankForXp(nextXp).current.badge;
        const rankedUp = nextRank !== prevRank;

        const today = todayStr();
        let nextStreak = state.streakDays;
        let nextShields = state.freezeShields;
        if (state.lastActiveDate !== today) {
          const diff = dayDiff(state.lastActiveDate, today);
          if (diff === 1) {
            nextStreak += 1;
          } else if (diff > 1) {
            if (nextShields > 0) {
              nextShields -= 1;
              nextStreak += 1;
            } else {
              nextStreak = 1;
            }
          }
        }

        set({
          xp: nextXp,
          pieCoins: state.pieCoins + finalPie,
          boostRemaining: hasBoost ? state.boostRemaining - 1 : state.boostRemaining,
          lastActiveDate: today,
          streakDays: nextStreak,
          freezeShields: nextShields,
        });

        const parts: string[] = [];
        if (finalXp > 0) parts.push(`+${finalXp} XP`);
        if (finalPie > 0) parts.push(`+${finalPie} π`);
        if (parts.length > 0) {
          emitFloatingReward(parts.join("  "), coords, hasBoost);
        }

        if (rankedUp) {
          playLevelUpChime(state.soundEnabled);
          fireGrandmasterConfetti();
        } else if (celebrate) {
          playCoinChime(state.soundEnabled);
          fireStatiksConfetti();
        } else if (finalXp > 0 || finalPie > 0) {
          playCoinChime(state.soundEnabled);
        }

        return { finalXp, finalPie, rankedUp };
      },

      setActiveTab: (tab) => {
        playTapClick(get().soundEnabled);
        set({ activeTab: tab });
      },

      toggleSound: () => set((s) => ({ soundEnabled: !s.soundEnabled })),

      setHandles: (cfHandle, lcHandle) => set({ cfHandle, lcHandle }),

      checkInStreak: (coords) => {
        const state = get();
        const today = todayStr();
        if (state.lastActiveDate === today) {
          emitFloatingReward("STREAK LOCKED ✓", coords);
          playTapClick(state.soundEnabled);
          return;
        }
        state.awardXpAndPie(25, 10, coords, true);
      },

      claimQuest: (questId, coords) => {
        const state = get();
        const today = todayStr();
        const quest = state.dailyQuests.find((q) => q.id === questId);
        if (!quest || quest.claimedDate === today) return;

        set({
          dailyQuests: state.dailyQuests.map((q) =>
            q.id === questId ? { ...q, claimedDate: today } : q
          ),
        });
        get().awardXpAndPie(quest.xpReward, quest.pieReward, coords, true);
      },

      completeBlitzSprint: (minutes, coords) => {
        const xp = Math.max(20, Math.round(minutes * 1.5));
        const pie = Math.max(5, Math.round(minutes / 3));
        get().awardXpAndPie(xp, pie, coords, true);
      },

      // ======================================================================
      // PART 2: ADAPTIVE DAY-BY-DAY PLANNER ACTIONS
      // ======================================================================
      generatePlan: (config, coords) => {
        const days = buildAdaptivePlan(config);
        set({
          planner: {
            config,
            days,
            currentDay: 1,
            perfectDaysCount: 0,
            totalRolledCount: 0,
          },
        });
        get().awardXpAndPie(50, 20, coords, true);
      },

      setPlannerCurrentDay: (dayNumber) => {
        playTapClick(get().soundEnabled);
        set((s) => ({
          planner: { ...s.planner, currentDay: dayNumber },
        }));
      },

      togglePlannerTask: (dayNumber, taskId, coords) => {
        const state = get();
        const day = state.planner.days.find((d) => d.dayNumber === dayNumber);
        const task = day?.tasks.find((t) => t.id === taskId);
        if (!task) return;

        const nextCompleted = !task.completed;
        set({
          planner: {
            ...state.planner,
            days: state.planner.days.map((d) =>
              d.dayNumber === dayNumber
                ? {
                    ...d,
                    tasks: d.tasks.map((t) =>
                      t.id === taskId ? { ...t, completed: nextCompleted } : t
                    ),
                  }
                : d
            ),
          },
        });

        if (nextCompleted) {
          get().awardXpAndPie(35, 12, coords, false);
        } else {
          playTapClick(state.soundEnabled);
        }
      },

      addCustomPlannerTask: (dayNumber, title, url) => {
        playTapClick(get().soundEnabled);
        set((s) => ({
          planner: {
            ...s.planner,
            days: s.planner.days.map((d) =>
              d.dayNumber === dayNumber
                ? {
                    ...d,
                    tasks: [
                      ...d.tasks,
                      {
                        id: `plan-custom-${Date.now()}`,
                        title,
                        category: "Custom",
                        url: url?.trim() || undefined,
                        urlLabel: url?.trim() ? "Link" : undefined,
                        completed: false,
                      },
                    ],
                  }
                : d
            ),
          },
        }));
      },

      pushPlannerTask: (fromDay, taskId, coords) => {
        const state = get();
        const sourceDay = state.planner.days.find((d) => d.dayNumber === fromDay);
        const task = sourceDay?.tasks.find((t) => t.id === taskId);
        if (!task) return;

        const targetDayNum = fromDay + 1;
        const rolledTask = {
          ...task,
          completed: false,
          rolledFromDay: task.rolledFromDay ?? fromDay,
        };

        const daysCopy = state.planner.days.map((d) =>
          d.dayNumber === fromDay
            ? { ...d, tasks: d.tasks.filter((t) => t.id !== taskId) }
            : d
        );

        const targetExists = daysCopy.some((d) => d.dayNumber === targetDayNum);
        const updatedDays = targetExists
          ? daysCopy.map((d) =>
              d.dayNumber === targetDayNum
                ? { ...d, tasks: [rolledTask, ...d.tasks] }
                : d
            )
          : [...daysCopy, { dayNumber: targetDayNum, tasks: [rolledTask] }];

        playTapClick(state.soundEnabled);
        emitFloatingReward(`PUSHED → D${targetDayNum}`, coords);

        set({
          planner: {
            ...state.planner,
            days: updatedDays,
            totalRolledCount: state.planner.totalRolledCount + 1,
          },
        });
      },

      endDayAndRollover: (coords) => {
        const state = get();
        const x = state.planner.currentDay;
        const dayX = state.planner.days.find((d) => d.dayNumber === x);
        if (!dayX) return;

        const unfinished = dayX.tasks.filter((t) => !t.completed);
        const nextDayNum = x + 1;

        if (unfinished.length === 0) {
          // Perfect Day!
          const updatedDays = state.planner.days.map((d) =>
            d.dayNumber === x
              ? { ...d, completedAt: todayStr(), isPerfect: true }
              : d
          );
          if (!updatedDays.some((d) => d.dayNumber === nextDayNum)) {
            updatedDays.push({ dayNumber: nextDayNum, tasks: [] });
          }

          set({
            streakDays: state.streakDays + 1,
            planner: {
              ...state.planner,
              days: updatedDays,
              currentDay: nextDayNum,
              perfectDaysCount: state.perfectDaysCount + 1,
            },
          });

          get().awardXpAndPie(100, 40, coords, true);
        } else {
          // Auto-Rollover unfinished tasks to VERY TOP of Day X + 1
          const finishedOnly = dayX.tasks.filter((t) => t.completed);
          const rolledTasks = unfinished.map((t) => ({
            ...t,
            rolledFromDay: t.rolledFromDay ?? x,
          }));

          const daysWithoutUnfinished = state.planner.days.map((d) =>
            d.dayNumber === x
              ? { ...d, tasks: finishedOnly, completedAt: todayStr(), isPerfect: false }
              : d
          );

          const nextExists = daysWithoutUnfinished.some(
            (d) => d.dayNumber === nextDayNum
          );
          const finalDays = nextExists
            ? daysWithoutUnfinished.map((d) =>
                d.dayNumber === nextDayNum
                  ? { ...d, tasks: [...rolledTasks, ...d.tasks] }
                  : d
              )
            : [
                ...daysWithoutUnfinished,
                { dayNumber: nextDayNum, tasks: rolledTasks },
              ];

          playTapClick(state.soundEnabled);
          emitFloatingReward(
            `ROLLED ${unfinished.length} → D${nextDayNum}`,
            coords
          );

          set({
            planner: {
              ...state.planner,
              days: finalDays,
              currentDay: nextDayNum,
              totalRolledCount: state.planner.totalRolledCount + unfinished.length,
            },
          });
        }
      },

      resetPlanner: () => {
        playTapClick(get().soundEnabled);
        set({ planner: INITIAL_PLANNER });
      },

      incrementTopicSolve: (topicId, coords) => {
        const state = get();
        const topic = state.dsaTopics.find((t) => t.id === topicId);
        if (!topic) return;

        const nextSolved = topic.solved_problems + 1;
        const justMastered =
          topic.status !== "Mastered" && nextSolved >= topic.target_problems;
        const nextStatus: TopicStatus = justMastered
          ? "Mastered"
          : topic.status === "Not Started"
            ? "In Progress"
            : topic.status;

        set({
          dsaTopics: state.dsaTopics.map((t) =>
            t.id === topicId
              ? { ...t, solved_problems: nextSolved, status: nextStatus }
              : t
          ),
        });

        if (justMastered) {
          get().awardXpAndPie(15 + 150, 5 + 50, coords, true);
        } else {
          get().awardXpAndPie(15, 5, coords, false);
        }
      },

      decrementTopicSolve: (topicId) => {
        set((s) => ({
          dsaTopics: s.dsaTopics.map((t) =>
            t.id === topicId
              ? { ...t, solved_problems: Math.max(0, t.solved_problems - 1) }
              : t
          ),
        }));
      },

      cycleTopicStatus: (topicId, coords) => {
        const state = get();
        const topic = state.dsaTopics.find((t) => t.id === topicId);
        if (!topic) return;

        const order: TopicStatus[] = ["Not Started", "In Progress", "Mastered"];
        const nextStatus =
          order[(order.indexOf(topic.status) + 1) % order.length];
        const becameMastered =
          topic.status !== "Mastered" && nextStatus === "Mastered";

        set({
          dsaTopics: state.dsaTopics.map((t) =>
            t.id === topicId ? { ...t, status: nextStatus } : t
          ),
        });

        if (becameMastered) {
          get().awardXpAndPie(150, 50, coords, true);
        } else {
          playTapClick(state.soundEnabled);
        }
      },

      setTopicConfidence: (topicId, confidence) => {
        playTapClick(get().soundEnabled);
        set((s) => ({
          dsaTopics: s.dsaTopics.map((t) =>
            t.id === topicId ? { ...t, confidence } : t
          ),
        }));
      },

      updateTopicNotes: (topicId, notes) => {
        set((s) => ({
          dsaTopics: s.dsaTopics.map((t) =>
            t.id === topicId ? { ...t, notes } : t
          ),
        }));
      },

      cycleCoreStatus: (moduleId, coords) => {
        const state = get();
        const mod = state.csCoreModules.find((m) => m.id === moduleId);
        if (!mod) return;

        const order: CoreStatus[] = [
          "Not Started",
          "In Progress",
          "Revised",
          "Interview-Ready",
        ];
        const nextStatus =
          order[(order.indexOf(mod.status) + 1) % order.length];

        set({
          csCoreModules: state.csCoreModules.map((m) =>
            m.id === moduleId
              ? {
                  ...m,
                  status: nextStatus,
                  last_revised:
                    nextStatus === "Revised" || nextStatus === "Interview-Ready"
                      ? todayStr()
                      : m.last_revised,
                }
              : m
          ),
        });

        if (nextStatus === "Revised") {
          get().awardXpAndPie(40, 15, coords, false);
        } else if (nextStatus === "Interview-Ready") {
          get().awardXpAndPie(85, 30, coords, true);
        } else {
          playTapClick(state.soundEnabled);
        }
      },

      setCoreConfidence: (moduleId, confidence) => {
        playTapClick(get().soundEnabled);
        set((s) => ({
          csCoreModules: s.csCoreModules.map((m) =>
            m.id === moduleId ? { ...m, confidence } : m
          ),
        }));
      },

      addProblemLog: (log, coords) => {
        const newLog: ProblemLog = {
          ...log,
          id: `prob-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        };
        set((s) => ({ problemLogs: [newLog, ...s.problemLogs] }));

        const isBonus =
          log.independent === "Yes" || log.solve_type === "Upsolve";
        const xp = 40 + (isBonus ? 25 : 0);
        const pie = 15 + (isBonus ? 10 : 0);
        get().awardXpAndPie(xp, pie, coords, isBonus);
      },

      importProblemLogs: (logs) => {
        const existingNames = new Set(
          get().problemLogs.map((p) => `${p.platform}:${p.problem_name}`)
        );
        const fresh = logs
          .filter((l) => !existingNames.has(`${l.platform}:${l.problem_name}`))
          .map((l, idx) => ({
            ...l,
            id: `cf-prob-${Date.now()}-${idx}`,
          }));

        if (fresh.length === 0) return 0;

        set((s) => ({ problemLogs: [...fresh, ...s.problemLogs] }));
        get().awardXpAndPie(
          Math.min(300, fresh.length * 15),
          Math.min(100, fresh.length * 5),
          undefined,
          true
        );
        return fresh.length;
      },

      toggleProblemResolveDue: (id) => {
        playTapClick(get().soundEnabled);
        set((s) => ({
          problemLogs: s.problemLogs.map((p) =>
            p.id === id ? { ...p, resolve_due: !p.resolve_due } : p
          ),
        }));
      },

      deleteProblemLog: (id) => {
        set((s) => ({
          problemLogs: s.problemLogs.filter((p) => p.id !== id),
        }));
      },

      addContestLog: (log, coords) => {
        const newLog: ContestLog = {
          ...log,
          id: `cont-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        };
        set((s) => ({ contestLogs: [newLog, ...s.contestLogs] }));

        const upsolveBonus = log.upsolved_count >= 2;
        const xp = 120 + (upsolveBonus ? 50 : 0);
        const pie = 40 + (upsolveBonus ? 20 : 0);
        get().awardXpAndPie(xp, pie, coords, true);
      },

      importContestLogs: (logs) => {
        const existingNames = new Set(
          get().contestLogs.map((c) => `${c.platform}:${c.contest_name}`)
        );
        const fresh = logs
          .filter((l) => !existingNames.has(`${l.platform}:${l.contest_name}`))
          .map((l, idx) => ({
            ...l,
            id: `cf-cont-${Date.now()}-${idx}`,
          }));

        if (fresh.length === 0) return 0;
        set((s) => ({ contestLogs: [...fresh, ...s.contestLogs] }));
        get().awardXpAndPie(
          Math.min(400, fresh.length * 30),
          Math.min(120, fresh.length * 10),
          undefined,
          true
        );
        return fresh.length;
      },

      deleteContestLog: (id) => {
        set((s) => ({
          contestLogs: s.contestLogs.filter((c) => c.id !== id),
        }));
      },

      addCareerOpportunity: (item) => {
        playTapClick(get().soundEnabled);
        set((s) => ({
          careerOpportunities: [
            { ...item, id: `car-${Date.now()}` },
            ...s.careerOpportunities,
          ],
        }));
      },

      advanceCareerStatus: (id, status, coords) => {
        const state = get();
        const current = state.careerOpportunities.find((c) => c.id === id);
        if (!current || current.status === status) return;

        set({
          careerOpportunities: state.careerOpportunities.map((c) =>
            c.id === id ? { ...c, status } : c
          ),
        });

        if (status === "Offer") {
          get().awardXpAndPie(300, 100, coords, true);
        } else if (status !== "Rejected" && status !== "Target") {
          get().awardXpAndPie(40, 10, coords, false);
        } else {
          playTapClick(state.soundEnabled);
        }
      },

      deleteCareerOpportunity: (id) => {
        set((s) => ({
          careerOpportunities: s.careerOpportunities.filter((c) => c.id !== id),
        }));
      },

      addHackathonProject: (item) => {
        playTapClick(get().soundEnabled);
        set((s) => ({
          hackathonsProjects: [
            { ...item, id: `hack-${Date.now()}` },
            ...s.hackathonsProjects,
          ],
        }));
      },

      advanceHackathonStatus: (id, status, coords) => {
        const state = get();
        const current = state.hackathonsProjects.find((h) => h.id === id);
        if (!current || current.status === status) return;

        set({
          hackathonsProjects: state.hackathonsProjects.map((h) =>
            h.id === id ? { ...h, status } : h
          ),
        });

        if (status === "Submitted" || status === "Won") {
          get().awardXpAndPie(200, 75, coords, true);
        } else if (status === "Active" || status === "Finalist") {
          get().awardXpAndPie(40, 15, coords, false);
        } else {
          playTapClick(state.soundEnabled);
        }
      },

      deleteHackathonProject: (id) => {
        set((s) => ({
          hackathonsProjects: s.hackathonsProjects.filter((h) => h.id !== id),
        }));
      },

      buyXpOverdrive: (coords) => {
        const state = get();
        if (state.pieCoins < 120) return false;
        set({
          pieCoins: state.pieCoins - 120,
          boostRemaining: state.boostRemaining + 5,
        });
        playCoinChime(state.soundEnabled);
        emitFloatingReward("2X XP OVERDRIVE (+5)", coords, true);
        return true;
      },

      buyStreakFreeze: (coords) => {
        const state = get();
        if (state.pieCoins < 100) return false;
        set({
          pieCoins: state.pieCoins - 100,
          freezeShields: state.freezeShields + 1,
        });
        playCoinChime(state.soundEnabled);
        emitFloatingReward("+1 STREAK SHIELD 🛡️", coords);
        return true;
      },

      unlockOrEquipTheme: (theme, coords) => {
        const state = get();
        if (state.unlockedThemes.includes(theme)) {
          set({ activeTheme: theme });
          playTapClick(state.soundEnabled);
          return true;
        }
        if (state.pieCoins < 150) return false;
        set({
          pieCoins: state.pieCoins - 150,
          unlockedThemes: [...state.unlockedThemes, theme],
          activeTheme: theme,
        });
        playLevelUpChime(state.soundEnabled);
        fireStatiksConfetti();
        emitFloatingReward(`THEME UNLOCKED!`, coords);
        return true;
      },

      addCustomReward: (title, cost, emoji) => {
        playTapClick(get().soundEnabled);
        set((s) => ({
          customRewards: [
            ...s.customRewards,
            {
              id: `rew-${Date.now()}`,
              title,
              cost: Math.max(10, cost),
              emoji: emoji || "🎁",
              redeemedCount: 0,
            },
          ],
        }));
      },

      redeemCustomReward: (id, coords) => {
        const state = get();
        const reward = state.customRewards.find((r) => r.id === id);
        if (!reward || state.pieCoins < reward.cost) return false;
        set({
          pieCoins: state.pieCoins - reward.cost,
          customRewards: state.customRewards.map((r) =>
            r.id === id ? { ...r, redeemedCount: r.redeemedCount + 1 } : r
          ),
        });
        playCoinChime(state.soundEnabled);
        fireStatiksConfetti();
        emitFloatingReward(`REDEEMED ${reward.emoji}`, coords);
        return true;
      },

      deleteCustomReward: (id) => {
        set((s) => ({
          customRewards: s.customRewards.filter((r) => r.id !== id),
        }));
      },

      exportSnapshot: () => {
        const s = get();
        return JSON.stringify(
          {
            xp: s.xp,
            pieCoins: s.pieCoins,
            streakDays: s.streakDays,
            lastActiveDate: s.lastActiveDate,
            boostRemaining: s.boostRemaining,
            freezeShields: s.freezeShields,
            activeTheme: s.activeTheme,
            unlockedThemes: s.unlockedThemes,
            cfHandle: s.cfHandle,
            lcHandle: s.lcHandle,
            dsaTopics: s.dsaTopics,
            csCoreModules: s.csCoreModules,
            problemLogs: s.problemLogs,
            contestLogs: s.contestLogs,
            careerOpportunities: s.careerOpportunities,
            hackathonsProjects: s.hackathonsProjects,
            dailyQuests: s.dailyQuests,
            customRewards: s.customRewards,
            planner: s.planner,
          },
          null,
          2
        );
      },

      importSnapshot: (json) => {
        try {
          const parsed = JSON.parse(json);
          if (typeof parsed.xp !== "number" || !Array.isArray(parsed.dsaTopics)) {
            return false;
          }
          set({
            xp: parsed.xp ?? 0,
            pieCoins: parsed.pieCoins ?? 150,
            streakDays: parsed.streakDays ?? 1,
            lastActiveDate: parsed.lastActiveDate ?? todayStr(),
            boostRemaining: parsed.boostRemaining ?? 0,
            freezeShields: parsed.freezeShields ?? 1,
            activeTheme: parsed.activeTheme ?? "default",
            unlockedThemes: parsed.unlockedThemes ?? ["default"],
            cfHandle: parsed.cfHandle ?? "",
            lcHandle: parsed.lcHandle ?? "",
            dsaTopics: hydrateDsaTopics(parsed.dsaTopics),
            csCoreModules: hydrateCsCoreModules(parsed.csCoreModules),
            problemLogs: parsed.problemLogs ?? [],
            contestLogs: parsed.contestLogs ?? [],
            careerOpportunities: parsed.careerOpportunities ?? CAREER_SEED,
            hackathonsProjects: parsed.hackathonsProjects ?? HACKATHONS_SEED,
            dailyQuests: parsed.dailyQuests ?? DAILY_QUESTS_SEED,
            customRewards: parsed.customRewards ?? CUSTOM_REWARDS_SEED,
            planner: parsed.planner ?? INITIAL_PLANNER,
          });
          return true;
        } catch {
          return false;
        }
      },

      resetAllData: () => {
        set({
          xp: 0,
          pieCoins: 150,
          streakDays: 1,
          lastActiveDate: todayStr(),
          boostRemaining: 0,
          freezeShields: 1,
          activeTheme: "default",
          unlockedThemes: ["default"],
          dsaTopics: CURATED_DSA_TOPICS,
          csCoreModules: CURATED_CS_CORE_MODULES,
          problemLogs: [],
          contestLogs: [],
          careerOpportunities: CAREER_SEED,
          hackathonsProjects: HACKATHONS_SEED,
          dailyQuests: DAILY_QUESTS_SEED,
          customRewards: CUSTOM_REWARDS_SEED,
          planner: INITIAL_PLANNER,
        });
      },
    }),
    {
      name: "statiks-cp-os-v1",
      merge: (persistedState, currentState) => {
        const persisted = (persistedState || {}) as Partial<StatiksState>;
        return {
          ...currentState,
          ...persisted,
          dsaTopics: hydrateDsaTopics(persisted.dsaTopics),
          csCoreModules: hydrateCsCoreModules(persisted.csCoreModules),
          planner: persisted.planner ?? currentState.planner,
        };
      },
    }
  )
);

"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Award,
  BookOpen,
  Briefcase,
  CalendarDays,
  Code2,
  Flame,
  ListChecks,
  Shield,
  ShoppingBag,
  Swords,
  Trophy,
  Volume2,
  VolumeX,
  X,
  Zap,
} from "lucide-react";
import { RANK_LADDER } from "@/data/seed";
import { getPointerCoords } from "@/lib/fx";
import { getRankForXp, useStatiksStore } from "@/store/useStatiksStore";
import { NavTab } from "@/types/statiks";
import { StatiksLogo } from "./StatiksLogo";

const NAV_TABS: { id: NavTab; label: string; icon: React.ReactNode }[] = [
  { id: "arena", label: "Arena & Quests", icon: <Swords className="w-4 h-4" /> },
  { id: "planner", label: "Daily Planner", icon: <CalendarDays className="w-4 h-4" /> },
  { id: "dsa", label: "DSA & CP (28)", icon: <Code2 className="w-4 h-4" /> },
  { id: "cscore", label: "CS Core (26)", icon: <BookOpen className="w-4 h-4" /> },
  { id: "problems", label: "Problem Log", icon: <ListChecks className="w-4 h-4" /> },
  { id: "contests", label: "Contests", icon: <Trophy className="w-4 h-4" /> },
  { id: "career", label: "Career & Hacks", icon: <Briefcase className="w-4 h-4" /> },
  { id: "vault", label: "π Vault", icon: <ShoppingBag className="w-4 h-4" /> },
];

export function StatiksHud() {
  const {
    xp,
    pieCoins,
    streakDays,
    boostRemaining,
    freezeShields,
    soundEnabled,
    activeTab,
    setActiveTab,
    toggleSound,
    checkInStreak,
  } = useStatiksStore();

  const [rankModalOpen, setRankModalOpen] = useState(false);
  const { current, next, progressPct } = getRankForXp(xp);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[var(--border-dark)] bg-[#111214]/90 backdrop-blur-md">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6">
          {/* Top HUD Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 py-3">
            <StatiksLogo size="md" />

            {/* XP Progress & Rank Pill */}
            <div className="flex items-center gap-3 flex-1 max-w-md min-w-[220px]">
              <button
                onClick={() => setRankModalOpen(true)}
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-dark)] hover:border-zinc-500 transition cursor-pointer shrink-0"
                title="View Rank Ladder"
              >
                <span
                  className="font-mono text-xs font-extrabold px-1.5 py-0.5 rounded text-black"
                  style={{ backgroundColor: current.color }}
                >
                  {current.badge}
                </span>
                <span className="font-display text-base tracking-wider text-white hidden sm:inline">
                  {current.title}
                </span>
              </button>

              <div className="flex-1">
                <div className="flex items-center justify-between text-[11px] font-mono mb-1">
                  <span className="text-[var(--accent-lime)] font-bold">
                    {xp.toLocaleString()} XP
                  </span>
                  <span className="text-zinc-400">
                    {next ? `${next.minXp.toLocaleString()} XP` : "MAX RANK"}
                  </span>
                </div>
                <div className="relative h-2.5 w-full rounded-full bg-[var(--bg-surface-2)] border border-[var(--border-dark)] overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${progressPct}%` }}
                    transition={{ type: "spring", stiffness: 180, damping: 22 }}
                    className="relative h-full rounded-full bg-[var(--accent-lime)] overflow-hidden"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/35 to-transparent animate-xp-shimmer" />
                  </motion.div>
                </div>
              </div>
            </div>

            {/* Right Telemetry Pills */}
            <div className="flex items-center gap-2">
              {boostRemaining > 0 && (
                <div
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[var(--accent-pie-gold)]/15 border border-[var(--accent-pie-gold)]/50 text-[var(--accent-pie-gold)] font-mono text-xs font-bold"
                  title="2x XP Overdrive Charges"
                >
                  <Zap className="w-3.5 h-3.5 fill-current" />
                  <span>2X ({boostRemaining})</span>
                </div>
              )}

              <button
                onClick={(e) => checkInStreak(getPointerCoords(e))}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-dark)] hover:border-[var(--accent-streak-red)]/60 transition cursor-pointer"
                title="Daily Streak Check-In"
              >
                <Flame className="w-4 h-4 text-[var(--accent-streak-red)] fill-[var(--accent-streak-red)]" />
                <span className="font-mono text-xs font-bold text-white">
                  {streakDays}d
                </span>
                {freezeShields > 0 && (
                  <span className="flex items-center gap-0.5 text-[10px] font-mono text-[var(--accent-core-cyan)] ml-1">
                    <Shield className="w-3 h-3" />
                    {freezeShields}
                  </span>
                )}
              </button>

              <button
                onClick={() => setActiveTab("vault")}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--accent-pie-gold)]/35 hover:border-[var(--accent-pie-gold)] transition cursor-pointer"
                title="Open π Vault"
              >
                <span className="font-mono text-sm font-extrabold text-[var(--accent-pie-gold)]">
                  π
                </span>
                <span className="font-mono text-xs font-bold text-white">
                  {pieCoins.toLocaleString()}
                </span>
              </button>

              <button
                onClick={toggleSound}
                className="p-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-dark)] text-zinc-400 hover:text-white transition cursor-pointer"
                title={soundEnabled ? "Mute Synth SFX" : "Enable Synth SFX"}
              >
                {soundEnabled ? (
                  <Volume2 className="w-4 h-4 text-[var(--accent-lime)]" />
                ) : (
                  <VolumeX className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {/* 7-Tab Responsive Nav */}
          <nav className="flex items-center gap-1.5 overflow-x-auto pb-2.5 pt-1 no-scrollbar">
            {NAV_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                    isActive
                      ? "bg-[var(--accent-lime)] text-black font-bold border-b-2 border-[var(--accent-lime-shadow)]"
                      : "bg-[var(--bg-surface)]/70 text-zinc-400 hover:text-zinc-100 hover:bg-[var(--bg-surface-2)] border border-[var(--border-dark)]"
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Rank Ladder Modal */}
      <AnimatePresence>
        {rankModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
            onClick={() => setRankModalOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.94, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.94, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-dark)] p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-[var(--accent-lime)]" />
                  <h2 className="font-display text-2xl tracking-wider text-white">
                    COMPETITIVE RANK LADDER
                  </h2>
                </div>
                <button
                  onClick={() => setRankModalOpen(false)}
                  className="p-1.5 rounded-lg bg-[var(--bg-surface-2)] text-zinc-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2.5">
                {RANK_LADDER.map((r) => {
                  const unlocked = xp >= r.minXp;
                  const isCurrent = current.badge === r.badge;
                  return (
                    <div
                      key={r.badge}
                      className={`flex items-center justify-between p-3 rounded-xl border ${
                        isCurrent
                          ? "bg-[var(--bg-surface-2)] border-[var(--accent-lime)]"
                          : unlocked
                            ? "bg-[var(--bg-surface-2)]/60 border-[var(--border-dark)]"
                            : "bg-[#16181C] border-[var(--border-dark)]/50 opacity-55"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className="font-mono text-xs font-extrabold px-2 py-1 rounded text-black w-10 text-center"
                          style={{ backgroundColor: r.color }}
                        >
                          {r.badge}
                        </span>
                        <div>
                          <div className="font-display text-lg tracking-wider text-white leading-none">
                            {r.title}
                          </div>
                          {isCurrent && (
                            <span className="font-mono text-[10px] text-[var(--accent-lime)]">
                              CURRENT RANK
                            </span>
                          )}
                        </div>
                      </div>
                      <span className="font-mono text-xs text-zinc-300">
                        {r.minXp.toLocaleString()} XP
                      </span>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

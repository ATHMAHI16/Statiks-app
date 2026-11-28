"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  ExternalLink,
  Lightbulb,
  Minus,
  Plus,
  Search,
  Star,
  StickyNote,
} from "lucide-react";
import { getPointerCoords } from "@/lib/fx";
import { useStatiksStore } from "@/store/useStatiksStore";
import { TopicStatus } from "@/types/statiks";
import { TactileButton } from "../TactileButton";

const STATUS_BADGE: Record<TopicStatus, string> = {
  "Not Started": "bg-zinc-800 text-zinc-400 border-zinc-700",
  "In Progress":
    "bg-[var(--accent-core-cyan)]/15 text-[var(--accent-core-cyan)] border-[var(--accent-core-cyan)]/40",
  Mastered:
    "bg-[var(--accent-lime)]/15 text-[var(--accent-lime)] border-[var(--accent-lime)]/50",
};

export function DsaView() {
  const {
    dsaTopics,
    incrementTopicSolve,
    decrementTopicSolve,
    cycleTopicStatus,
    setTopicConfidence,
    updateTopicNotes,
  } = useStatiksStore();

  const [query, setQuery] = useState("");
  const [phaseFilter, setPhaseFilter] = useState("All");
  const [openNoteId, setOpenNoteId] = useState<string | null>(null);

  const phases = useMemo(() => {
    const set = new Set(dsaTopics.map((t) => t.phase));
    return ["All", ...Array.from(set)];
  }, [dsaTopics]);

  const filtered = useMemo(() => {
    return dsaTopics.filter((t) => {
      const matchesPhase = phaseFilter === "All" || t.phase === phaseFilter;
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        t.id.toLowerCase().includes(q) ||
        t.topic.toLowerCase().includes(q) ||
        t.subtopics.toLowerCase().includes(q) ||
        (t.tip && t.tip.toLowerCase().includes(q));
      return matchesPhase && matchesQuery;
    });
  }, [dsaTopics, phaseFilter, query]);

  const totalSolved = dsaTopics.reduce((s, t) => s + t.solved_problems, 0);
  const totalTarget = dsaTopics.reduce((s, t) => s + t.target_problems, 0);

  return (
    <div className="space-y-5">
      {/* Header & Filters */}
      <div className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-dark)] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-3xl tracking-wider text-white">
              DSA & PURE CP ROADMAP (28 TOPICS)
            </h1>
            <p className="text-xs text-zinc-400">
              +15 XP / +5 π per solve • +150 XP / +50 π Mastery Bonus on completion
            </p>
          </div>
          <div className="font-mono text-sm px-3.5 py-2 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-dark)]">
            <span className="text-[var(--accent-lime)] font-bold">{totalSolved}</span>
            <span className="text-zinc-500"> / {totalTarget} TARGET SOLVES</span>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search DSA-01..28, topics, subtopics, or CP tips..."
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-dark)] text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[var(--accent-lime)]"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {phases.map((phase) => {
            const active = phaseFilter === phase;
            const shortLabel = phase === "All" ? "All Phases (28)" : phase;
            return (
              <button
                key={phase}
                onClick={() => setPhaseFilter(phase)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition ${
                  active
                    ? "bg-[var(--accent-lime)] text-black font-bold"
                    : "bg-[var(--bg-surface-2)] text-zinc-400 hover:text-white border border-[var(--border-dark)]"
                }`}
              >
                {shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* Topic Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((t) => {
          const pct = Math.min(
            100,
            Math.round((t.solved_problems / Math.max(1, t.target_problems)) * 100)
          );
          const noteOpen = openNoteId === t.id;

          return (
            <motion.div
              key={t.id}
              whileHover={{ y: -2 }}
              transition={{ type: "spring", stiffness: 420, damping: 28 }}
              className={`p-4 rounded-2xl bg-[var(--bg-surface)] border transition-colors ${
                t.status === "Mastered"
                  ? "border-[var(--accent-lime)]/55"
                  : "border-[var(--border-dark)] hover:border-zinc-500"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-[var(--bg-surface-2)] border border-[var(--border-dark)] text-[var(--accent-lime)]">
                      {t.id}
                    </span>
                    <span className="font-mono text-[10px] text-zinc-500 uppercase">
                      {t.phase}
                    </span>
                  </div>
                  <h3 className="font-bold text-base text-white mt-1">{t.topic}</h3>
                </div>
                <button
                  onClick={(e) => cycleTopicStatus(t.id, getPointerCoords(e))}
                  className={`font-mono text-[11px] px-2.5 py-1 rounded-lg border cursor-pointer shrink-0 ${STATUS_BADGE[t.status]}`}
                  title="Click to cycle status"
                >
                  {t.status === "Mastered" && (
                    <CheckCircle2 className="w-3 h-3 inline mr-1" />
                  )}
                  {t.status}
                </button>
              </div>

              <p className="text-xs text-zinc-400 mt-1.5">{t.subtopics}</p>

              {/* Curated CP Tip */}
              {t.tip && (
                <div className="mt-2.5 px-2.5 py-1.5 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-dark)] flex items-start gap-2">
                  <Lightbulb className="w-3.5 h-3.5 text-[var(--accent-pie-gold)] shrink-0 mt-0.5" />
                  <span className="font-mono text-[11px] text-zinc-200 leading-snug">
                    {t.tip}
                  </span>
                </div>
              )}

              {/* Progress Bar */}
              <div className="mt-3">
                <div className="flex items-center justify-between font-mono text-xs mb-1">
                  <span className="text-zinc-300">
                    {t.solved_problems} / {t.target_problems} solved
                  </span>
                  <span className="text-[var(--accent-lime)] font-bold">{pct}%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-[var(--bg-surface-2)] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[var(--accent-lime)] transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              {/* Actions Row */}
              <div className="mt-3.5 pt-3 border-t border-[var(--border-dark)] flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <TactileButton
                    variant="lime"
                    size="sm"
                    onClick={(e) => incrementTopicSolve(t.id, getPointerCoords(e))}
                  >
                    <Plus className="w-3.5 h-3.5" />1 Solve
                  </TactileButton>
                  <button
                    onClick={() => decrementTopicSolve(t.id)}
                    className="p-1.5 rounded-lg bg-[var(--bg-surface-2)] border border-[var(--border-dark)] text-zinc-400 hover:text-white cursor-pointer"
                    title="Decrement"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setOpenNoteId(noteOpen ? null : t.id)}
                    className={`p-1.5 rounded-lg border cursor-pointer ${
                      t.notes
                        ? "bg-[var(--accent-pie-gold)]/15 border-[var(--accent-pie-gold)]/40 text-[var(--accent-pie-gold)]"
                        : "bg-[var(--bg-surface-2)] border-[var(--border-dark)] text-zinc-400 hover:text-white"
                    }`}
                    title="Topic Notes"
                  >
                    <StickyNote className="w-3.5 h-3.5" />
                  </button>
                  {t.ref_url && (
                    <a
                      href={t.ref_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--bg-surface-2)] border border-[var(--border-dark)] text-[11px] font-mono text-[var(--accent-core-cyan)] hover:border-[var(--accent-core-cyan)]"
                    >
                      {t.ref_label || "Docs"}
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>

                {/* Confidence Stars */}
                <div className="flex items-center gap-0.5" title="Confidence">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onClick={() => setTopicConfidence(t.id, star)}
                      className="p-0.5 cursor-pointer"
                    >
                      <Star
                        className={`w-3.5 h-3.5 ${
                          star <= t.confidence
                            ? "text-[var(--accent-pie-gold)] fill-[var(--accent-pie-gold)]"
                            : "text-zinc-600"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              {noteOpen && (
                <div className="mt-3">
                  <textarea
                    value={t.notes ?? ""}
                    onChange={(e) => updateTopicNotes(t.id, e.target.value)}
                    placeholder="Key invariants, templates, or common pitfalls..."
                    rows={2}
                    className="w-full p-2.5 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-dark)] text-xs text-zinc-200 focus:outline-none focus:border-[var(--accent-lime)]"
                  />
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

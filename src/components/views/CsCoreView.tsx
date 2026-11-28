"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  BookMarked,
  BookOpen,
  ExternalLink,
  PlayCircle,
  Search,
  Star,
  Target,
} from "lucide-react";
import { getPointerCoords } from "@/lib/fx";
import { useStatiksStore } from "@/store/useStatiksStore";
import { CoreStatus, InterviewWeight } from "@/types/statiks";
import { TactileButton } from "../TactileButton";

const WEIGHT_STYLE: Record<InterviewWeight, string> = {
  Critical:
    "bg-[var(--accent-streak-red)]/15 text-[var(--accent-streak-red)] border-[var(--accent-streak-red)]/40",
  High: "bg-[var(--accent-pie-gold)]/15 text-[var(--accent-pie-gold)] border-[var(--accent-pie-gold)]/40",
  Medium: "bg-zinc-800 text-zinc-300 border-zinc-700",
};

const CORE_STATUS_STYLE: Record<CoreStatus, string> = {
  "Not Started": "bg-zinc-800 text-zinc-400 border-zinc-700",
  "In Progress":
    "bg-[var(--accent-core-cyan)]/15 text-[var(--accent-core-cyan)] border-[var(--accent-core-cyan)]/40",
  Revised:
    "bg-[var(--accent-pie-gold)]/15 text-[var(--accent-pie-gold)] border-[var(--accent-pie-gold)]/40",
  "Interview-Ready":
    "bg-[var(--accent-lime)]/15 text-[var(--accent-lime)] border-[var(--accent-lime)]/50",
};

export function CsCoreView() {
  const { csCoreModules, cycleCoreStatus, setCoreConfidence } = useStatiksStore();
  const [query, setQuery] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("All");

  const subjects = useMemo(() => {
    const set = new Set(csCoreModules.map((m) => m.subject));
    return ["All", ...Array.from(set)];
  }, [csCoreModules]);

  const filtered = useMemo(() => {
    return csCoreModules.filter((m) => {
      const matchSub = subjectFilter === "All" || m.subject === subjectFilter;
      const q = query.trim().toLowerCase();
      const matchQuery =
        !q ||
        m.id.toLowerCase().includes(q) ||
        m.module_name.toLowerCase().includes(q) ||
        m.subject.toLowerCase().includes(q) ||
        m.drill.toLowerCase().includes(q) ||
        m.book_label.toLowerCase().includes(q) ||
        m.video_label.toLowerCase().includes(q);
      return matchSub && matchQuery;
    });
  }, [csCoreModules, subjectFilter, query]);

  const readyCount = csCoreModules.filter(
    (m) => m.status === "Interview-Ready"
  ).length;
  const revisedCount = csCoreModules.filter(
    (m) => m.status === "Revised" || m.status === "Interview-Ready"
  ).length;

  return (
    <div className="space-y-5">
      <div className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-dark)] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-3xl tracking-wider text-white">
              CS CORE & QUANT SUBJECTS (26 MODULES)
            </h1>
            <p className="text-xs text-zinc-400">
              +40 XP / +15 π on Revised • +85 XP / +30 π on Interview-Ready
            </p>
          </div>
          <div className="flex gap-2 font-mono text-xs">
            <span className="px-3 py-2 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-dark)] text-[var(--accent-core-cyan)]">
              REVISED: {revisedCount}/26
            </span>
            <span className="px-3 py-2 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-dark)] text-[var(--accent-lime)] font-bold">
              INTERVIEW-READY: {readyCount}/26
            </span>
          </div>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search CS-01..26, OS, DBMS, OSTEP, Stat 110, drills..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-dark)] text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[var(--accent-core-cyan)]"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {subjects.map((sub) => (
            <button
              key={sub}
              onClick={() => setSubjectFilter(sub)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition ${
                subjectFilter === sub
                  ? "bg-[var(--accent-core-cyan)] text-black font-bold"
                  : "bg-[var(--bg-surface-2)] text-zinc-400 hover:text-white border border-[var(--border-dark)]"
              }`}
            >
              {sub}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((m) => (
          <motion.div
            key={m.id}
            whileHover={{ y: -2 }}
            transition={{ type: "spring", stiffness: 420, damping: 28 }}
            className={`p-4 rounded-2xl bg-[var(--bg-surface)] border transition-colors flex flex-col justify-between ${
              m.status === "Interview-Ready"
                ? "border-[var(--accent-lime)]/55"
                : "border-[var(--border-dark)] hover:border-zinc-500"
            }`}
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-[var(--bg-surface-2)] border border-[var(--border-dark)] text-[var(--accent-core-cyan)]">
                      {m.id}
                    </span>
                    <span className="font-mono text-[10px] text-[var(--accent-core-cyan)] uppercase">
                      {m.subject}
                    </span>
                    <span
                      className={`font-mono text-[10px] px-1.5 py-0.5 rounded border ${WEIGHT_STYLE[m.interview_weight]}`}
                    >
                      {m.interview_weight}
                    </span>
                  </div>
                  <h3 className="font-bold text-base text-white mt-1.5">
                    {m.module_name}
                  </h3>
                </div>

                <span
                  className={`font-mono text-[11px] px-2.5 py-1 rounded-lg border shrink-0 ${CORE_STATUS_STYLE[m.status]}`}
                >
                  {m.status}
                </span>
              </div>

              {/* Book/Docs Pill + Video/Course Pill */}
              <div className="flex flex-wrap gap-2 mt-3">
                <a
                  href={m.book_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--accent-core-cyan)]/35 hover:border-[var(--accent-core-cyan)] text-xs font-mono text-[var(--accent-core-cyan)] transition"
                >
                  <BookMarked className="w-3.5 h-3.5 shrink-0" />
                  <span>{m.book_label}</span>
                  <ExternalLink className="w-3 h-3 opacity-75" />
                </a>

                <a
                  href={m.video_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--accent-pie-gold)]/35 hover:border-[var(--accent-pie-gold)] text-xs font-mono text-[var(--accent-pie-gold)] transition"
                >
                  <PlayCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{m.video_label}</span>
                  <ExternalLink className="w-3 h-3 opacity-75" />
                </a>
              </div>

              {/* Must-Know Interview Drill */}
              <div className="mt-3 p-2.5 rounded-xl bg-[#16181C] border border-[var(--border-dark)] flex items-start gap-2">
                <Target className="w-3.5 h-3.5 text-[var(--accent-lime)] shrink-0 mt-0.5" />
                <div className="text-xs text-zinc-300 leading-snug">
                  <span className="font-mono text-[10px] text-[var(--accent-lime)] font-bold uppercase mr-1.5">
                    MUST-KNOW DRILL:
                  </span>
                  {m.drill}
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-[var(--border-dark)] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <TactileButton
                  variant={m.status === "Revised" ? "lime" : "cyan"}
                  size="sm"
                  onClick={(e) => cycleCoreStatus(m.id, getPointerCoords(e))}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  Advance Status
                </TactileButton>
                {m.last_revised && (
                  <span className="font-mono text-[10px] text-zinc-500">
                    Rev: {m.last_revised}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setCoreConfidence(m.id, star)}
                    className="p-0.5 cursor-pointer"
                  >
                    <Star
                      className={`w-3.5 h-3.5 ${
                        star <= m.confidence
                          ? "text-[var(--accent-pie-gold)] fill-[var(--accent-pie-gold)]"
                          : "text-zinc-600"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

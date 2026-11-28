"use client";

import React, { useMemo, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Plus, RefreshCw, Trash2, Trophy } from "lucide-react";
import { useStatiksStore } from "@/store/useStatiksStore";
import { PlatformType } from "@/types/statiks";
import { TactileButton } from "../TactileButton";

export function ContestsView() {
  const {
    contestLogs,
    cfHandle,
    setHandles,
    addContestLog,
    importContestLogs,
    deleteContestLog,
  } = useStatiksStore();

  const [platform, setPlatform] = useState<PlatformType>("Codeforces");
  const [contestName, setContestName] = useState("");
  const [format, setFormat] = useState<"Rated" | "Virtual">("Rated");
  const [solvedCount, setSolvedCount] = useState(3);
  const [totalProblems, setTotalProblems] = useState(6);
  const [upsolvedCount, setUpsolvedCount] = useState(2);
  const [oldRating, setOldRating] = useState(1200);
  const [newRating, setNewRating] = useState(1285);
  const [reflection, setReflection] = useState("");

  const [syncHandle, setSyncHandle] = useState(cfHandle);
  const [syncMsg, setSyncMsg] = useState("");
  const [syncing, setSyncing] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contestName.trim()) return;
    addContestLog({
      contest_date: new Date().toISOString().slice(0, 10),
      platform,
      contest_name: contestName.trim(),
      format,
      solved_count: Number(solvedCount) || 0,
      total_problems: Number(totalProblems) || 6,
      upsolved_count: Number(upsolvedCount) || 0,
      old_rating: Number(oldRating) || undefined,
      new_rating: Number(newRating) || undefined,
      reflection: reflection.trim() || undefined,
    });
    setContestName("");
    setReflection("");
  };

  const handleCfRatingSync = async () => {
    const h = syncHandle.trim();
    if (!h) return;
    setHandles(h, "");
    setSyncing(true);
    setSyncMsg("");
    try {
      const res = await fetch(
        `https://codeforces.com/api/user.rating?handle=${encodeURIComponent(h)}`
      );
      const data = await res.json();
      if (data.status !== "OK") {
        setSyncMsg(data.comment || "Codeforces API error");
        setSyncing(false);
        return;
      }
      const logs = (data.result || []).slice(-12).map(
        (c: {
          contestName: string;
          rank: number;
          oldRating: number;
          newRating: number;
          ratingUpdateTimeSeconds: number;
        }) => ({
          contest_date: new Date(c.ratingUpdateTimeSeconds * 1000)
            .toISOString()
            .slice(0, 10),
          platform: "Codeforces" as PlatformType,
          contest_name: c.contestName,
          format: "Rated" as const,
          solved_count: 0,
          total_problems: 6,
          upsolved_count: 0,
          rank_achieved: `#${c.rank}`,
          old_rating: c.oldRating,
          new_rating: c.newRating,
          reflection: "Synced from Codeforces API",
        })
      );
      const added = importContestLogs(logs);
      setSyncMsg(
        added > 0
          ? `Imported ${added} rated contests for ${h}!`
          : `No new rated contests found for ${h}.`
      );
    } catch {
      setSyncMsg("Network error reaching Codeforces API.");
    } finally {
      setSyncing(false);
    }
  };

  const chartData = useMemo(() => {
    return [...contestLogs]
      .filter((c) => typeof c.new_rating === "number")
      .reverse()
      .map((c) => ({
        date: c.contest_date,
        name: c.contest_name.slice(0, 18),
        rating: c.new_rating,
      }));
  }, [contestLogs]);

  const latestRating =
    contestLogs.find((c) => typeof c.new_rating === "number")?.new_rating ?? "—";

  return (
    <div className="space-y-6">
      {/* Rating Trajectory Chart + CF Sync */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-dark)]">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-[var(--accent-pie-gold)]" />
              <h2 className="font-display text-2xl tracking-wider text-white">
                RATING TRAJECTORY
              </h2>
            </div>
            <div className="font-mono text-sm px-3 py-1 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-dark)] text-[var(--accent-lime)] font-bold">
              LATEST: {latestRating}
            </div>
          </div>

          {chartData.length === 0 ? (
            <div className="h-56 flex items-center justify-center text-sm text-zinc-500 border border-dashed border-[var(--border-dark)] rounded-xl">
              Log a contest with New Rating or sync Codeforces to plot your rating curve.
            </div>
          ) : (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2E323B" />
                  <XAxis
                    dataKey="date"
                    tick={{ fill: "#A1A1AA", fontSize: 11, fontFamily: "JetBrains Mono" }}
                  />
                  <YAxis
                    domain={["auto", "auto"]}
                    tick={{ fill: "#A1A1AA", fontSize: 11, fontFamily: "JetBrains Mono" }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1E2024",
                      borderColor: "#2E323B",
                      borderRadius: "12px",
                      fontSize: "12px",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="rating"
                    stroke="var(--accent-lime)"
                    strokeWidth={3}
                    dot={{ r: 4, fill: "var(--accent-pie-gold)" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="lg:col-span-4 p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-dark)] flex flex-col justify-between">
          <div>
            <h3 className="font-display text-2xl tracking-wider text-white mb-2">
              CODEFORCES RATING SYNC
            </h3>
            <p className="text-xs text-zinc-400 mb-4">
              Pull your latest rated contest history directly from Codeforces public API.
            </p>
            <input
              type="text"
              value={syncHandle}
              onChange={(e) => setSyncHandle(e.target.value)}
              placeholder="Codeforces handle"
              className="w-full px-3 py-2 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-dark)] text-sm text-white mb-3"
            />
            <TactileButton
              variant="gold"
              className="w-full"
              onClick={handleCfRatingSync}
              disabled={syncing}
            >
              <RefreshCw className={`w-4 h-4 ${syncing ? "animate-spin" : ""}`} />
              Import Rated Contests
            </TactileButton>
            {syncMsg && (
              <p className="font-mono text-xs text-[var(--accent-lime)] mt-3">
                {syncMsg}
              </p>
            )}
          </div>

          <div className="mt-4 p-3 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-dark)] font-mono text-xs text-zinc-300">
            +120 XP / +40 π per contest •{" "}
            <span className="text-[var(--accent-lime)]">+50 XP / +20 π</span> for ≥2 upsolves!
          </div>
        </div>
      </div>

      {/* Log Contest Form */}
      <form
        onSubmit={handleSubmit}
        className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-dark)] space-y-4"
      >
        <h2 className="font-display text-2xl tracking-wider text-white">
          LOG CONTEST & UPSOLVE
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <select
            value={platform}
            onChange={(e) => setPlatform(e.target.value as PlatformType)}
            className="px-3 py-2 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-dark)] text-sm text-white"
          >
            <option value="Codeforces">Codeforces</option>
            <option value="LeetCode">LeetCode</option>
            <option value="AtCoder">AtCoder</option>
            <option value="CodeChef">CodeChef</option>
          </select>

          <input
            type="text"
            required
            value={contestName}
            onChange={(e) => setContestName(e.target.value)}
            placeholder="Contest Name (e.g. CF Round 991 Div. 3)"
            className="px-3 py-2 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-dark)] text-sm text-white"
          />

          <select
            value={format}
            onChange={(e) => setFormat(e.target.value as "Rated" | "Virtual")}
            className="px-3 py-2 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-dark)] text-sm text-white"
          >
            <option value="Rated">Rated</option>
            <option value="Virtual">Virtual</option>
          </select>

          <div className="flex gap-2">
            <input
              type="number"
              min={0}
              value={solvedCount}
              onChange={(e) => setSolvedCount(Number(e.target.value))}
              placeholder="Solved"
              title="Live Solved"
              className="w-1/2 px-3 py-2 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-dark)] text-sm text-white"
            />
            <input
              type="number"
              min={1}
              value={totalProblems}
              onChange={(e) => setTotalProblems(Number(e.target.value))}
              placeholder="Total"
              title="Total Problems"
              className="w-1/2 px-3 py-2 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-dark)] text-sm text-white"
            />
          </div>

          <input
            type="number"
            min={0}
            value={upsolvedCount}
            onChange={(e) => setUpsolvedCount(Number(e.target.value))}
            placeholder="Upsolved Count"
            title="Upsolved Count"
            className="px-3 py-2 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-dark)] text-sm text-white"
          />

          <input
            type="number"
            value={oldRating}
            onChange={(e) => setOldRating(Number(e.target.value))}
            placeholder="Old Rating"
            className="px-3 py-2 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-dark)] text-sm text-white"
          />

          <input
            type="number"
            value={newRating}
            onChange={(e) => setNewRating(Number(e.target.value))}
            placeholder="New Rating"
            className="px-3 py-2 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-dark)] text-sm text-white"
          />

          <TactileButton type="submit" variant="lime">
            <Plus className="w-4 h-4" /> Log Contest
          </TactileButton>
        </div>

        <input
          type="text"
          value={reflection}
          onChange={(e) => setReflection(e.target.value)}
          placeholder="Post-contest reflection (what blocked C/D?)"
          className="w-full px-3 py-2 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-dark)] text-sm text-white"
        />
      </form>

      {/* Contest History */}
      <div className="space-y-2.5">
        {contestLogs.map((c) => {
          const delta =
            typeof c.new_rating === "number" && typeof c.old_rating === "number"
              ? c.new_rating - c.old_rating
              : null;
          return (
            <div
              key={c.id}
              className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-dark)] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-[var(--bg-surface-2)] text-[var(--accent-core-cyan)]">
                    {c.platform} • {c.format}
                  </span>
                  <span className="font-bold text-sm text-white">
                    {c.contest_name}
                  </span>
                  {c.upsolved_count >= 2 && (
                    <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-[var(--accent-lime)]/15 text-[var(--accent-lime)]">
                      +2 UPSOLVE BONUS
                    </span>
                  )}
                </div>
                <div className="text-xs text-zinc-400 mt-1 flex flex-wrap gap-3 font-mono">
                  <span>{c.contest_date}</span>
                  <span>
                    Solved: {c.solved_count}/{c.total_problems}
                  </span>
                  <span>Upsolved: {c.upsolved_count}</span>
                  {c.new_rating && (
                    <span>
                      Rating: {c.new_rating}{" "}
                      {delta !== null && (
                        <span
                          className={
                            delta >= 0
                              ? "text-[var(--accent-lime)]"
                              : "text-[var(--accent-streak-red)]"
                          }
                        >
                          ({delta >= 0 ? `+${delta}` : delta})
                        </span>
                      )}
                    </span>
                  )}
                </div>
                {c.reflection && (
                  <p className="text-xs text-zinc-300 mt-1">{c.reflection}</p>
                )}
              </div>

              <button
                onClick={() => deleteContestLog(c.id)}
                className="p-1.5 rounded-lg bg-[var(--bg-surface-2)] text-zinc-500 hover:text-[var(--accent-streak-red)] cursor-pointer self-end sm:self-center"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

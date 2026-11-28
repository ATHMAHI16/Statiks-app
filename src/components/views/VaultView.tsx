"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Check,
  Database,
  Download,
  Gift,
  Palette,
  Plus,
  Shield,
  ShoppingBag,
  Trash2,
  Upload,
  Zap,
} from "lucide-react";
import { getPointerCoords } from "@/lib/fx";
import { isSupabaseConfigured } from "@/lib/supabase";
import { useStatiksStore } from "@/store/useStatiksStore";
import { ThemeId } from "@/types/statiks";
import { TactileButton } from "../TactileButton";

const THEMES: { id: ThemeId; name: string; color: string; cost: number }[] = [
  { id: "default", name: "Statiks Lime", color: "#9BEC00", cost: 0 },
  { id: "cyber", name: "Cyber Neon", color: "#00F5D4", cost: 150 },
  { id: "solar", name: "Solar Grandmaster", color: "#FF9F1C", cost: 150 },
];

export function VaultView() {
  const {
    pieCoins,
    boostRemaining,
    freezeShields,
    activeTheme,
    unlockedThemes,
    customRewards,
    buyXpOverdrive,
    buyStreakFreeze,
    unlockOrEquipTheme,
    addCustomReward,
    redeemCustomReward,
    deleteCustomReward,
    exportSnapshot,
    importSnapshot,
    resetAllData,
  } = useStatiksStore();

  const [rewardTitle, setRewardTitle] = useState("");
  const [rewardCost, setRewardCost] = useState(80);
  const [rewardEmoji, setRewardEmoji] = useState("☕");
  const [backupMsg, setBackupMsg] = useState("");

  const handleAddReward = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rewardTitle.trim()) return;
    addCustomReward(rewardTitle.trim(), Number(rewardCost) || 50, rewardEmoji);
    setRewardTitle("");
  };

  const handleExport = () => {
    const json = exportSnapshot();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `statiks-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupMsg("Exported JSON snapshot!");
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = importSnapshot(String(reader.result || ""));
      setBackupMsg(ok ? "Backup restored successfully!" : "Invalid backup JSON.");
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6">
      {/* Wallet Banner */}
      <div className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--accent-pie-gold)]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[var(--accent-pie-gold)]/15 border border-[var(--accent-pie-gold)]/40 flex items-center justify-center">
            <ShoppingBag className="w-6 h-6 text-[var(--accent-pie-gold)]" />
          </div>
          <div>
            <h1 className="font-display text-3xl tracking-wider text-white">
              THE π VAULT & POWER-UPS
            </h1>
            <p className="text-xs text-zinc-400">
              Spend earned Pie Coins on XP Overdrive, Streak Shields, Themes & Real-Life Rewards
            </p>
          </div>
        </div>
        <div className="px-5 py-3 rounded-2xl bg-[var(--bg-surface-2)] border border-[var(--accent-pie-gold)]/50 text-center">
          <div className="font-mono text-[10px] text-zinc-400">AVAILABLE BALANCE</div>
          <div className="font-display text-4xl text-[var(--accent-pie-gold)] leading-none mt-1">
            {pieCoins.toLocaleString()} π
          </div>
        </div>
      </div>

      {/* Power-Ups & Theme Unlocks */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* 2x XP Overdrive */}
        <motion.div
          whileHover={{ y: -2 }}
          className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-dark)] flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between">
              <Zap className="w-6 h-6 text-[var(--accent-pie-gold)] fill-current" />
              <span className="font-mono text-xs px-2.5 py-1 rounded-lg bg-[var(--bg-surface-2)] text-zinc-300">
                Active: {boostRemaining} charges
              </span>
            </div>
            <h3 className="font-display text-2xl text-white mt-3">
              2X XP OVERDRIVE
            </h3>
            <p className="text-xs text-zinc-400 mt-1">
              Adds +5 Overdrive charges. Doubles XP earned on your next 5 XP-granting actions.
            </p>
          </div>
          <TactileButton
            variant="gold"
            className="w-full mt-4"
            disabled={pieCoins < 120}
            onClick={(e) => buyXpOverdrive(getPointerCoords(e))}
          >
            Buy (+5 Charges) — 120 π
          </TactileButton>
        </motion.div>

        {/* Streak Freeze */}
        <motion.div
          whileHover={{ y: -2 }}
          className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-dark)] flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between">
              <Shield className="w-6 h-6 text-[var(--accent-core-cyan)]" />
              <span className="font-mono text-xs px-2.5 py-1 rounded-lg bg-[var(--bg-surface-2)] text-zinc-300">
                Owned: {freezeShields} shields
              </span>
            </div>
            <h3 className="font-display text-2xl text-white mt-3">
              STREAK FREEZE SHIELD
            </h3>
            <p className="text-xs text-zinc-400 mt-1">
              Automatically protects your daily streak if you miss a calendar day.
            </p>
          </div>
          <TactileButton
            variant="cyan"
            className="w-full mt-4"
            disabled={pieCoins < 100}
            onClick={(e) => buyStreakFreeze(getPointerCoords(e))}
          >
            Buy (+1 Shield) — 100 π
          </TactileButton>
        </motion.div>

        {/* Theme Accents */}
        <motion.div
          whileHover={{ y: -2 }}
          className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-dark)] flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center gap-2">
              <Palette className="w-5 h-5 text-[var(--accent-lime)]" />
              <h3 className="font-display text-2xl text-white">
                ARENA THEME ACCENTS
              </h3>
            </div>
            <div className="space-y-2 mt-3">
              {THEMES.map((t) => {
                const unlocked = unlockedThemes.includes(t.id);
                const equipped = activeTheme === t.id;
                return (
                  <button
                    key={t.id}
                    disabled={!unlocked && pieCoins < t.cost}
                    onClick={(e) => unlockOrEquipTheme(t.id, getPointerCoords(e))}
                    className={`w-full flex items-center justify-between p-2.5 rounded-xl border text-xs cursor-pointer transition disabled:opacity-45 ${
                      equipped
                        ? "bg-[var(--bg-surface-2)] border-[var(--accent-lime)] text-white"
                        : "bg-[var(--bg-surface-2)]/60 border-[var(--border-dark)] text-zinc-300 hover:border-zinc-500"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="w-3.5 h-3.5 rounded-full"
                        style={{ backgroundColor: t.color }}
                      />
                      <span className="font-semibold">{t.name}</span>
                    </div>
                    <span className="font-mono text-[11px]">
                      {equipped ? (
                        <span className="text-[var(--accent-lime)] flex items-center gap-1">
                          <Check className="w-3.5 h-3.5" /> Active
                        </span>
                      ) : unlocked ? (
                        "Equip"
                      ) : (
                        `${t.cost} π`
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Custom Real-Life Rewards */}
      <div className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-dark)] space-y-4">
        <div className="flex items-center gap-2">
          <Gift className="w-5 h-5 text-[var(--accent-pie-gold)]" />
          <h2 className="font-display text-2xl tracking-wider text-white">
            CUSTOM REAL-LIFE REWARDS
          </h2>
        </div>

        <form onSubmit={handleAddReward} className="flex flex-wrap gap-2.5">
          <input
            type="text"
            value={rewardEmoji}
            onChange={(e) => setRewardEmoji(e.target.value)}
            className="w-14 text-center px-2 py-2 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-dark)] text-sm text-white"
            placeholder="🎁"
          />
          <input
            type="text"
            required
            value={rewardTitle}
            onChange={(e) => setRewardTitle(e.target.value)}
            placeholder="Reward (e.g. Cold Coffee, Anime Episode)"
            className="flex-1 min-w-[200px] px-3 py-2 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-dark)] text-sm text-white"
          />
          <input
            type="number"
            min={10}
            value={rewardCost}
            onChange={(e) => setRewardCost(Number(e.target.value))}
            className="w-28 px-3 py-2 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-dark)] text-sm text-white"
          />
          <TactileButton type="submit" variant="lime" size="sm">
            <Plus className="w-4 h-4" /> Add Reward
          </TactileButton>
        </form>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {customRewards.map((r) => (
            <div
              key={r.id}
              className="p-4 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-dark)] flex items-center justify-between gap-2"
            >
              <div>
                <div className="font-semibold text-sm text-white">
                  {r.emoji} {r.title}
                </div>
                <div className="font-mono text-[11px] text-zinc-400">
                  Redeemed: {r.redeemedCount}x
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <TactileButton
                  variant="gold"
                  size="sm"
                  disabled={pieCoins < r.cost}
                  onClick={(e) => redeemCustomReward(r.id, getPointerCoords(e))}
                >
                  {r.cost} π
                </TactileButton>
                <button
                  onClick={() => deleteCustomReward(r.id)}
                  className="p-1.5 rounded-lg text-zinc-500 hover:text-[var(--accent-streak-red)] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Persistence, Supabase & JSON Backup */}
      <div className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-dark)] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-[var(--accent-core-cyan)]" />
            <h3 className="font-display text-xl tracking-wider text-white">
              DATA PERSISTENCE & BACKUP
            </h3>
            <span
              className={`font-mono text-[10px] px-2 py-0.5 rounded ${
                isSupabaseConfigured
                  ? "bg-[var(--accent-lime)]/15 text-[var(--accent-lime)]"
                  : "bg-zinc-800 text-zinc-400"
              }`}
            >
              {isSupabaseConfigured ? "SUPABASE CONNECTED" : "LOCAL-FIRST ZUSTAND"}
            </span>
          </div>
          <p className="text-xs text-zinc-400">
            All progress auto-saves locally. Export or restore a full JSON snapshot anytime.
          </p>
          {backupMsg && (
            <p className="font-mono text-xs text-[var(--accent-lime)]">{backupMsg}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <TactileButton variant="surface" size="sm" onClick={handleExport}>
            <Download className="w-3.5 h-3.5" /> Export JSON
          </TactileButton>
          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg-surface-2)] border border-[var(--border-dark)] border-b-4 border-b-[#13151A] text-xs font-semibold text-zinc-100 hover:border-zinc-500 cursor-pointer">
            <Upload className="w-3.5 h-3.5" /> Import JSON
            <input
              type="file"
              accept="application/json"
              onChange={handleImport}
              className="hidden"
            />
          </label>
          <TactileButton
            variant="danger"
            size="sm"
            onClick={() => {
              if (window.confirm("Reset all Statiks progress to initial seed?")) {
                resetAllData();
                setBackupMsg("Reset complete.");
              }
            }}
          >
            Reset Seed
          </TactileButton>
        </div>
      </div>
    </div>
  );
}

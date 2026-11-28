"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { subscribeFloatingRewards } from "@/lib/fx";
import { FloatingReward } from "@/types/statiks";

export function FloatingRewardsLayer() {
  const [items, setItems] = useState<FloatingReward[]>([]);

  useEffect(() => {
    return subscribeFloatingRewards((reward) => {
      setItems((prev) => [...prev.slice(-10), reward]);
      setTimeout(() => {
        setItems((prev) => prev.filter((item) => item.id !== reward.id));
      }, 1150);
    });
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-[100] overflow-hidden">
      <AnimatePresence>
        {items.map((item) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 6, scale: 0.8 }}
            animate={{ opacity: [0, 1, 0], y: -64, scale: [0.8, 1.08, 0.95] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.1, ease: "easeOut" }}
            style={{ left: item.x, top: item.y }}
            className={`fixed -translate-x-1/2 -translate-y-1/2 px-3 py-1.5 rounded-full font-mono text-xs font-extrabold tracking-wide shadow-lg border backdrop-blur-sm ${
              item.boosted
                ? "bg-[var(--accent-pie-gold)] text-black border-white/50 shadow-[0_0_20px_rgba(255,225,0,0.45)]"
                : "bg-[#1E2024]/95 text-[var(--accent-lime)] border-[var(--accent-lime)]/50 shadow-[0_0_16px_rgba(155,236,0,0.25)]"
            }`}
          >
            {item.boosted ? "⚡2X " : ""}
            {item.text}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FloatingRewardsLayer } from "@/components/FloatingRewardsLayer";
import { StatiksHud } from "@/components/StatiksHud";
import { ArenaView } from "@/components/views/ArenaView";
import { CareerView } from "@/components/views/CareerView";
import { ContestsView } from "@/components/views/ContestsView";
import { CsCoreView } from "@/components/views/CsCoreView";
import { DsaView } from "@/components/views/DsaView";
import { PlannerView } from "@/components/views/PlannerView";
import { ProblemsView } from "@/components/views/ProblemsView";
import { VaultView } from "@/components/views/VaultView";
import { useStatiksStore } from "@/store/useStatiksStore";

export default function HomePage() {
  const activeTab = useStatiksStore((s) => s.activeTab);
  const activeTheme = useStatiksStore((s) => s.activeTheme);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("data-theme", activeTheme);
    }
  }, [activeTheme]);

  if (!mounted) {
    return (
      <div className="min-h-screen bg-[var(--bg-canvas)] flex items-center justify-center">
        <div className="font-display text-3xl tracking-widest text-[var(--accent-lime)] animate-pulse">
          INITIALIZING STATIKS // CP OS...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-zinc-100 flex flex-col">
      <FloatingRewardsLayer />
      <StatiksHud />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16 }}
          >
            {activeTab === "arena" && <ArenaView />}
            {activeTab === "planner" && <PlannerView />}
            {activeTab === "dsa" && <DsaView />}
            {activeTab === "cscore" && <CsCoreView />}
            {activeTab === "problems" && <ProblemsView />}
            {activeTab === "contests" && <ContestsView />}
            {activeTab === "career" && <CareerView />}
            {activeTab === "vault" && <VaultView />}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

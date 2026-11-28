"use client";

import React from "react";
import { motion } from "framer-motion";

interface StatiksLogoProps {
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
}

export function StatiksLogo({ size = "md", showWordmark = true }: StatiksLogoProps) {
  const iconSize = size === "sm" ? 30 : size === "lg" ? 46 : 38;

  return (
    <div className="flex items-center gap-2.5 select-none group">
      <motion.div
        whileHover={{ scale: 1.06, rotate: -2 }}
        whileTap={{ scale: 0.95 }}
        transition={{ type: "spring", stiffness: 420, damping: 24 }}
        className="relative flex items-center justify-center shrink-0"
        style={{ width: iconSize, height: iconSize }}
      >
        <svg
          width={iconSize}
          height={iconSize}
          viewBox="0 0 128 128"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="drop-shadow-[0_0_10px_color-mix(in_srgb,var(--accent-lime)_35%,transparent)]"
        >
          <defs>
            <linearGradient id="statiks-shield-bg" x1="16" y1="8" x2="112" y2="120" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#252830" />
              <stop offset="100%" stopColor="#111214" />
            </linearGradient>
          </defs>
          <polygon
            points="64,6 114,28 114,92 64,122 14,92 14,28"
            fill="url(#statiks-shield-bg)"
            stroke="var(--border-dark)"
            strokeWidth="3.5"
          />
          <polygon
            points="64,14 106,33 106,87 64,114 22,87 22,33"
            fill="none"
            stroke="var(--accent-lime)"
            strokeOpacity="0.28"
            strokeWidth="1.5"
          />
          <path
            d="M22 44 L22 33 L33 28"
            stroke="var(--accent-lime)"
            strokeWidth="3"
            strokeLinecap="square"
          />
          <path
            d="M106 84 L106 87 L95 94"
            stroke="var(--accent-pie-gold)"
            strokeWidth="3"
            strokeLinecap="square"
          />
          <path
            d="M84 36 H50 L38 56 H76 L64 76 H88 L44 96 L56 76 H34 L48 52 H78 Z"
            fill="var(--accent-lime)"
          />
          <circle cx="94" cy="36" r="5" fill="var(--accent-pie-gold)" />
        </svg>
      </motion.div>

      {showWordmark && (
        <div className="flex flex-col leading-none">
          <div className="flex items-baseline gap-1.5">
            <span className="font-display text-2xl sm:text-[28px] tracking-[0.06em] text-white">
              STATIKS
            </span>
            <span
              className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-[var(--bg-surface-2)] border border-[var(--border-dark)] text-[var(--accent-lime)] tracking-wider"
            >
              CP OS
            </span>
          </div>
          <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-zinc-500 hidden sm:block">
            ARENA • QUANT • PLACEMENTS
          </span>
        </div>
      )}
    </div>
  );
}

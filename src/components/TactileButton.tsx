"use client";

import React from "react";
import { motion, HTMLMotionProps } from "framer-motion";

type Variant = "lime" | "gold" | "surface" | "danger" | "cyan";

interface TactileButtonProps extends Omit<HTMLMotionProps<"button">, "children"> {
  variant?: Variant;
  size?: "sm" | "md" | "lg";
  children: React.ReactNode;
}

const VARIANT_CLASSES: Record<Variant, string> = {
  lime: "bg-[var(--accent-lime)] text-black border-b-4 border-[var(--accent-lime-shadow)] hover:brightness-105 font-bold",
  gold: "bg-[var(--accent-pie-gold)] text-black border-b-4 border-[#B8A100] hover:brightness-105 font-bold",
  surface:
    "bg-[var(--bg-surface-2)] text-zinc-100 border border-[var(--border-dark)] border-b-4 border-b-[#13151A] hover:border-zinc-600 font-semibold",
  danger:
    "bg-[var(--accent-streak-red)] text-white border-b-4 border-[#B81D3B] hover:brightness-110 font-bold",
  cyan: "bg-[var(--accent-core-cyan)] text-black border-b-4 border-[#0284C7] hover:brightness-105 font-bold",
};

const SIZE_CLASSES = {
  sm: "px-3 py-1.5 text-xs rounded-lg",
  md: "px-4 py-2 text-sm rounded-xl",
  lg: "px-5 py-2.5 text-base rounded-xl",
};

export function TactileButton({
  variant = "lime",
  size = "md",
  className = "",
  disabled,
  children,
  ...props
}: TactileButtonProps) {
  return (
    <motion.button
      whileTap={disabled ? undefined : { y: 3 }}
      transition={{ duration: 0.08 }}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 select-none cursor-pointer transition-all disabled:opacity-45 disabled:cursor-not-allowed active:border-b ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
}

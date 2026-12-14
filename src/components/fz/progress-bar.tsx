"use client";

import { motion, useReducedMotion } from "motion/react";

// 10px track with a forest fill that springs to its value (§8.10). value is 0..1.
export function ProgressBar({ value, label = "Progress" }: { value: number; label?: string }) {
  const reduced = useReducedMotion();
  const pct = Math.round(Math.min(1, Math.max(0, value)) * 100);
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} className="h-2.5 w-full overflow-hidden rounded-pill bg-line">
      <motion.div
        className="h-full rounded-pill bg-forest"
        initial={false}
        animate={{ width: `${pct}%` }}
        transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 30 }}
      />
    </div>
  );
}

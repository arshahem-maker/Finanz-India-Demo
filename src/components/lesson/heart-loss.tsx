"use client";

import { motion, useReducedMotion } from "motion/react";

import { Emoji } from "@/components/fz/emoji";

// A wrong answer costs a heart (MASTER_PROMPT_V2 §11): a green-heart badge reading minus one floats up from the hearts pill and fades.
// Reduced motion keeps the badge still, fading in and out.
export function HeartLossBadge() {
  const reduced = useReducedMotion();
  return (
    <motion.span
      aria-hidden="true"
      className="text-bad pointer-events-none absolute -top-6 right-2 flex items-center gap-1 text-[15px] font-bold"
      initial={{ opacity: 0, y: 0 }}
      animate={{ opacity: [0, 1, 0], y: reduced ? 0 : -22 }}
      transition={{ duration: 0.9, ease: "easeOut" }}
    >
      −1 <Emoji name="green-heart" size={18} />
    </motion.span>
  );
}

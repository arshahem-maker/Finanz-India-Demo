"use client";

import type { ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

// Card change in a lesson (MASTER_PROMPT_V2 §11): the outgoing card fades and shifts −16 px in 110 ms,
// then the incoming card fades from +16 px over 220 ms. Reduced motion keeps a 150 ms fade only.
const EASE = [0.2, 0.8, 0.2, 1] as const;

export function CardTransition({ cardKey, children }: { cardKey: number; children: ReactNode }) {
  const reduced = useReducedMotion();
  const offset = reduced ? 0 : 16;
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={cardKey}
        initial={{ opacity: 0, x: offset }}
        animate={{ opacity: 1, x: 0, transition: { duration: reduced ? 0.15 : 0.22, ease: EASE } }}
        exit={{ opacity: 0, x: -offset, transition: { duration: reduced ? 0.15 : 0.11, ease: EASE } }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

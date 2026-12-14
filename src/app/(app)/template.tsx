"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

// Screen change inside the learner app (MASTER_PROMPT_V2 §11): content fades and rises 8 px in 180 ms.
// A template re-mounts on every navigation, while the layout (top bar, tab bar) stays put.
export default function AppTemplate({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      initial={{ opacity: 0, y: reduced ? 0 : 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduced ? 0.15 : 0.18, ease: [0.2, 0.8, 0.2, 1] }}
    >
      {children}
    </motion.div>
  );
}

// Lesson paths: which lessons each path holds, in order. No lesson bodies here.

/**
 * Lessons in each path, in order (spec §9.2). The SIP path needs all five to complete, so it stays
 * incomplete until Phase 6 writes the three missing lessons. Missing ids are simply not in LESSONS yet.
 */
export const PATH_LESSONS: Record<string, string[]> = {
  "credit-path": [
    "welcome-to-finanz",
    "credit-score-basics",
    "credit-full-vs-minimum",
    "credit-first-card",
  ],
  "safety-path": ["welcome-to-finanz", "safety-emergency-fund", "safety-where-to-park"],
  "shield-path": ["welcome-to-finanz", "shield-tip-groups", "shield-upi-kyc-frauds"],
  "salary-path": [
    "welcome-to-finanz",
    "salary-ctc-vs-inhand",
    "salary-day-split",
    "salary-lifestyle-creep",
  ],
  "sip-path": [
    "welcome-to-finanz",
    "sip-what-is-investing",
    "sip-habit-not-hype",
    "sip-direct-vs-regular",
    "sip-fno-is-not-a-shortcut",
    "sip-first-checklist",
  ],
};

/** Number of lessons on the SIP path (five in the spec). Available to consumers that need the SIP path length. */
export const MAX_SIP_LESSONS = PATH_LESSONS["sip-path"].length;

/** A path is complete once every lesson listed for it is completed. */
export function pathComplete(pathId: string, completed: ReadonlySet<string>): boolean {
  const ids = PATH_LESSONS[pathId];
  return !!ids && ids.length > 0 && ids.every((id) => completed.has(id));
}


// The lesson catalogue as ids only. Importing this does not load any lesson body, so the journey
// logic (which runs on Home) stays light. The test in lesson-ids.test.ts keeps it equal to LESSONS.
export const LESSON_IDS: readonly string[] = [
  "sip-first-checklist",
  "sip-habit-not-hype",
  "salary-ctc-vs-inhand",
  "credit-score-basics",
  "credit-full-vs-minimum",
  "credit-first-card",
  "sip-when-markets-dip",
  "welcome-to-finanz",
  "safety-emergency-fund",
  "safety-where-to-park",
  "shield-tip-groups",
  "shield-upi-kyc-frauds",
  "sip-what-is-investing",
  "sip-direct-vs-regular",
  "sip-fno-is-not-a-shortcut",
  "salary-day-split",
  "salary-lifestyle-creep",
];

export const LESSON_ID_SET: ReadonlySet<string> = new Set(LESSON_IDS);

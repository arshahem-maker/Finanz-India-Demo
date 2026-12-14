import type { Lesson } from "../schema";
import { sipFirstChecklist } from "./sip-first-checklist";
import { sipHabitNotHype } from "./sip-habit-not-hype";
import { salaryCtcVsInhand } from "./salary-ctc-vs-inhand";
import { creditScoreBasics } from "./credit-score-basics";
import { creditFullVsMinimum } from "./credit-full-vs-minimum";
import { creditFirstCard } from "./credit-first-card";
import { sipWhenMarketsDip } from "./sip-when-markets-dip";
import { welcomeToFinanz } from "./welcome-to-finanz";

import { safetyEmergencyFund } from "./safety-emergency-fund";
import { safetyWhereToPark } from "./safety-where-to-park";
import { shieldTipGroups } from "./shield-tip-groups";
import { shieldUpiKycFrauds } from "./shield-upi-kyc-frauds";

import { sipWhatIsInvesting } from "./sip-what-is-investing";
import { sipDirectVsRegular } from "./sip-direct-vs-regular";
import { sipFnoIsNotAShortcut } from "./sip-fno-is-not-a-shortcut";
import { salaryDaySplit } from "./salary-day-split";
import { salaryLifestyleCreep } from "./salary-lifestyle-creep";

/** Every lesson that exists so far. Other lessons arrive in Phase 6. */
export const LESSONS: Record<string, Lesson> = {
  [welcomeToFinanz.id]: welcomeToFinanz,
  [sipHabitNotHype.id]: sipHabitNotHype,
  [sipFirstChecklist.id]: sipFirstChecklist,
  [salaryCtcVsInhand.id]: salaryCtcVsInhand,
  [creditScoreBasics.id]: creditScoreBasics,
  [creditFullVsMinimum.id]: creditFullVsMinimum,
  [creditFirstCard.id]: creditFirstCard,
  [sipWhenMarketsDip.id]: sipWhenMarketsDip,
  [safetyEmergencyFund.id]: safetyEmergencyFund,
  [safetyWhereToPark.id]: safetyWhereToPark,
  [shieldTipGroups.id]: shieldTipGroups,
  [shieldUpiKycFrauds.id]: shieldUpiKycFrauds,
  [sipWhatIsInvesting.id]: sipWhatIsInvesting,
  [sipDirectVsRegular.id]: sipDirectVsRegular,
  [sipFnoIsNotAShortcut.id]: sipFnoIsNotAShortcut,
  [salaryDaySplit.id]: salaryDaySplit,
  [salaryLifestyleCreep.id]: salaryLifestyleCreep,
};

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

export function getLesson(id: string): Lesson | undefined {
  return LESSONS[id];
}

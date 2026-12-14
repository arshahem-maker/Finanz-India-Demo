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

export { PATH_LESSONS, MAX_SIP_LESSONS, pathComplete } from "./paths";

export function getLesson(id: string): Lesson | undefined {
  return LESSONS[id];
}

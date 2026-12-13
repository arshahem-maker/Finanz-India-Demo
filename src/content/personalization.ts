// Personalisation rules (MASTER_PROMPT §8.1). Pure functions, unit-tested.

export type Stage = "student" | "first_job" | "experienced" | "self_employed";
export type Goal = "first_sip" | "emergency_fund" | "credit_score" | "payday_gap" | "salary_slip";
export type IncomeBand = "lt_25k" | "25k_50k" | "50k_1l" | "gt_1l" | "undisclosed";

export type PathId = "sip-path" | "safety-path" | "credit-path" | "salary-path" | "shield-path";

export interface PersonalAnswers {
  stage?: Stage;
  goal?: Goal;
  incomeBand?: IncomeBand;
}

const PATH_FOR_GOAL: Record<Goal, PathId> = {
  first_sip: "sip-path",
  emergency_fund: "safety-path",
  credit_score: "credit-path",
  payday_gap: "salary-path",
  salary_slip: "salary-path",
};

export const PATH_TITLES: Record<PathId, string> = {
  "sip-path": "FIRST SALARY → FIRST SIP",
  "safety-path": "YOUR SAFETY NET",
  "credit-path": "CREDIT SCORE FROM DAY ONE",
  "salary-path": "SALARY DAY, SORTED",
  "shield-path": "SCAM SHIELD",
};

/** The three preview steps shown on the plan reveal, per path (§8.1). */
export const PATH_PREVIEW: Record<PathId, readonly [string, string, string]> = {
  "shield-path": ["Spot the warning signs", "Check before you pay", "Guard your OTP and UPI PIN"],
  "sip-path": ["Salary day, sorted", "SIP: the habit, not the hype", "Your first SIP checklist"],
  "safety-path": [
    "Why an emergency fund comes first",
    "Where to park it safely",
    "Your month-end cushion",
  ],
  "credit-path": ["What a credit score is", "Full bill vs minimum due", "Your first card, checked"],
  "salary-path": ["CTC is not in-hand", "Split it on day one", "The EMI trap"],
};

export function pathFor(answers: PersonalAnswers): PathId {
  return answers.goal && Object.hasOwn(PATH_FOR_GOAL, answers.goal) ? PATH_FOR_GOAL[answers.goal] : "sip-path";
}

/** Students never get a card offer, and low or undisclosed income never gets a card CTA. */
export function cardOfferAllowed(answers: PersonalAnswers): boolean {
  if (answers.stage === "student") return false;
  if (answers.incomeBand === "lt_25k" || answers.incomeBand === "undisclosed") return false;
  return true;
}

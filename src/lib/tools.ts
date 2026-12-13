// Pure, illustrative helpers for /tools (MASTER_PROMPT §8.9). Every function is unit-tested.
// Nothing here predicts returns or gives advice: the SIP is an assumed constant growth rate.

export type BucketId = "needs" | "family" | "invest" | "wants";
export type Split = Record<BucketId, number>; // whole percentages that sum to 100

export const BUCKETS: readonly BucketId[] = ["needs", "family", "invest", "wants"];

export const PRESETS: Record<"fifty-thirty-twenty" | "india-starter", { label: string; split: Split }> = {
  "fifty-thirty-twenty": {
    label: "50/30/20",
    split: { needs: 50, family: 0, invest: 20, wants: 30 },
  },
  "india-starter": {
    label: "India starter",
    split: { needs: 50, family: 10, invest: 20, wants: 20 },
  },
};

/**
 * Sets one bucket to `value` (whole percent, 0-100) and rescales the others so the total stays 100.
 * The others keep their relative sizes. If they are all zero, the remainder is shared equally.
 */
export function adjustSplit(current: Split, id: BucketId, value: number): Split {
  const target = Math.min(100, Math.max(0, Math.round(value)));
  const others = BUCKETS.filter((b) => b !== id);
  const remaining = 100 - target;
  const othersTotal = others.reduce((sum, b) => sum + current[b], 0);
  const next: Split = { ...current, [id]: target };

  if (othersTotal === 0) {
    const share = Math.floor(remaining / others.length);
    others.forEach((b, i) => {
      next[b] = i === others.length - 1 ? remaining - share * (others.length - 1) : share;
    });
    return next;
  }

  let allocated = 0;
  others.forEach((b, i) => {
    if (i === others.length - 1) {
      next[b] = remaining - allocated;
    } else {
      const part = Math.round((current[b] / othersTotal) * remaining);
      next[b] = part;
      allocated += part;
    }
  });
  return next;
}

/** Rupee amount per bucket. The amounts always add up to the take-home figure exactly. */
export function amountsFor(takeHome: number, split: Split): Split {
  const amount = (b: BucketId) => Math.floor((takeHome * split[b]) / 100);
  const result = { needs: 0, family: 0, invest: 0, wants: 0 } as Split;
  for (const b of BUCKETS.slice(0, -1)) result[b] = amount(b);
  result.wants = takeHome - result.needs - result.family - result.invest;
  return result;
}

export function isValidSplit(split: Split): boolean {
  return BUCKETS.every((b) => Number.isInteger(split[b]) && split[b] >= 0) &&
    BUCKETS.reduce((sum, b) => sum + split[b], 0) === 100;
}

/** Emergency fund: target range in rupees for a monthly essential-expense figure, three to six months. */
export function emergencyTarget(monthlyEssentials: number): { min: number; max: number } {
  return {
    min: Math.round(monthlyEssentials * 3),
    max: Math.round(monthlyEssentials * 6),
  };
}

/** Months of essentials the savings cover, to one decimal. Zero or negative inputs count as zero. */
export function monthsCovered(savings: number, monthlyEssentials: number): number {
  if (monthlyEssentials <= 0 || savings <= 0) return 0;
  return Math.round((savings / monthlyEssentials) * 10) / 10;
}

/** Ring fill from 0 to 1, against the six-month ceiling. */
export function ringFill(savings: number, monthlyEssentials: number): number {
  return Math.min(1, Math.max(0, monthsCovered(savings, monthlyEssentials) / 6));
}

// Credit readiness: habits only, no credit score. Each answer is 0, 1 or 2 points.
export interface ReadinessQuestion {
  id: string;
  question: string;
  options: { label: string; points: 0 | 1 | 2; tip: string }[];
}

export const CREDIT_QUESTIONS: readonly ReadinessQuestion[] = [
  {
    id: "on-time",
    question: "How do you usually pay bills?",
    options: [
      { label: "Always on time, often on autopay", points: 2, tip: "Keep autopay on for at least the minimum due." },
      { label: "Usually on time, sometimes late", points: 1, tip: "Set reminders two days before each due date." },
      { label: "Often late or I forget", points: 0, tip: "Start with one reminder for the card's due date." },
    ],
  },
  {
    id: "statement",
    question: "When a card bill arrives, you usually…",
    options: [
      { label: "Pay the full amount", points: 2, tip: "Full payment keeps interest off, which is the best habit." },
      { label: "Pay more than the minimum", points: 1, tip: "Try to clear the full balance over the next months." },
      { label: "Pay only the minimum due", points: 0, tip: "The minimum keeps you current, but interest keeps running." },
    ],
  },
  {
    id: "usage",
    question: "How much of your card limit do you use each month?",
    options: [
      { label: "A small part of it", points: 2, tip: "Low use of the limit is a healthy sign." },
      { label: "About half", points: 1, tip: "Aim to spend less than half of the limit." },
      { label: "Most or all of it", points: 0, tip: "High use of the limit can signal stress. Ease it gradually." },
    ],
  },
  {
    id: "apply",
    question: "How often do you apply for new credit?",
    options: [
      { label: "Rarely, when I need it", points: 2, tip: "Each application leaves a mark. Apply only when needed." },
      { label: "Now and then", points: 1, tip: "Space out applications where you can." },
      { label: "Several times in a few months", points: 0, tip: "Pause applications for a while and build history first." },
    ],
  },
  {
    id: "check",
    question: "Have you checked your own credit report?",
    options: [
      { label: "Yes, and I know what it says", points: 2, tip: "Checking your report is the first step to fixing errors." },
      { label: "No, but I know where to check", points: 1, tip: "Check your report once a year with a credit bureau." },
      { label: "No, and I'm not sure how", points: 0, tip: "Look up credit bureaus in India and request your free report." },
    ],
  },
];

export function creditReadiness(answers: Record<string, number>): {
  points: number;
  max: number;
  level: "getting-started" | "building" | "ready";
  tips: string[];
} {
  const max = CREDIT_QUESTIONS.length * 2;
  let points = 0;
  const tips: string[] = [];
  for (const q of CREDIT_QUESTIONS) {
    const index = answers[q.id];
    const option = index === undefined ? undefined : q.options[index];
    if (!option) continue;
    points += option.points;
    if (option.points < 2) tips.push(option.tip);
  }
  const level = points >= 8 ? "ready" : points >= 4 ? "building" : "getting-started";
  return { points, max, level, tips };
}

/** A shareable challenge with no values, names, scores or identifiers. It opens the exercise at its fictional defaults. */
export function blankChallengeUrl(origin: string): string {
  return `${origin.replace(/\/+$/, "")}/tools/splitter`;
}

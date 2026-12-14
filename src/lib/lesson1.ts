// Numbers for Lesson 1 "Real problems, real solutions" and "What if we'd invested it?" (MASTER_PROMPT_V2 §10.1).
// Every figure is derived here and unit-tested; nothing is typed into the lesson copy by hand.
//
// Scenario: ₹2,000 saved every month for 20 years (240 months).
// - Saved: the plain total of deposits.
// - Real value: each deposit deflated at 5% a year for the time left until the end (the spec's method).
// - Invested: the same deposits at an assumed 8% a year, compounded monthly (effective annual rate).
// Illustrative only. Real returns vary and can be negative.

export const LESSON1 = {
  monthly: 2000,
  months: 240,
  inflation: 0.05,
  growth: 0.08,
} as const;

const monthlyGrowth = Math.pow(1 + LESSON1.growth, 1 / 12) - 1;

/** Plain total of deposits, in rupees. */
export function savedTotal(): number {
  return LESSON1.monthly * LESSON1.months;
}

/** Each deposit deflated at the inflation rate for the time left until the end (spec §10.1, row 5). */
export function realValueAfter(months: number): number {
  let total = 0;
  for (let k = 1; k <= months; k++) {
    total += LESSON1.monthly / Math.pow(1 + LESSON1.inflation, (months - k) / 12);
  }
  return total;
}

/** Deposits compounded at the assumed growth rate, monthly. */
export function investedAfter(months: number): number {
  return (LESSON1.monthly * (Math.pow(1 + monthlyGrowth, months) - 1)) / monthlyGrowth;
}

/** Rupees to lakh with one decimal place: 480000 → "4.8". */
export function lakh(rupees: number): string {
  return (rupees / 100000).toFixed(1);
}

export type Lesson1ChartKind = "lesson1-inflation" | "lesson1-invested";

/** Tiles and yearly series for a Lesson 1 chart card, computed from the functions above. */
export function lesson1Chart(kind: Lesson1ChartKind) {
  const years = Array.from({ length: LESSON1.months / 12 + 1 }, (_, y) => y);
  const saved = years.map((y) => LESSON1.monthly * 12 * y);
  const real = years.map((y) => realValueAfter(12 * y));
  const invested = years.map((y) => investedAfter(12 * y));
  const finalSaved = savedTotal();
  const finalReal = realValueAfter(LESSON1.months);
  const finalInvested = investedAfter(LESSON1.months);

  if (kind === "lesson1-inflation") {
    return {
      tiles: [
        { value: `₹${lakh(finalSaved)} LAKH`, caption: "Saved", tone: "good" as const },
        { value: `−₹${lakh(finalSaved - finalReal)} LAKH`, caption: "Inflation", tone: "bad" as const },
      ],
      series: [
        { label: "You save", tone: "good" as const, dashed: true, points: saved },
        { label: "Real value", tone: "bad" as const, points: real },
      ],
    };
  }

  return {
    tiles: [
      { value: `₹${lakh(finalSaved)} LAKH`, caption: "You save", tone: "good" as const },
      { value: `₹${lakh(finalInvested)} LAKH`, caption: "Invested", tone: "forest" as const },
    ],
    series: [
      { label: "You save", tone: "good" as const, dashed: true, points: saved },
      { label: "Real value", tone: "bad" as const, points: real },
      { label: "Invested", tone: "forest" as const, points: invested },
    ],
  };
}

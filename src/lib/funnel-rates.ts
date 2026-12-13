// Conversion rates that never mix units. People and applications are separate, and an undefined rate is null, never a guess.

export type Unit = "people" | "applications";

export interface Stage {
  label: string;
  unit: Unit;
  /** null means the count is withheld or unknown. */
  count: number | null;
}

/** Step conversion from the previous stage, only within the same unit. Null when either side is unknown or the denominator is zero. */
export function stageRates(stages: Stage[]): (number | null)[] {
  return stages.map((stage, index) => {
    if (index === 0) return null;
    const prev = stages[index - 1];
    if (prev.unit !== stage.unit || prev.count === null || stage.count === null || prev.count <= 0) return null;
    return Math.min(100, Math.round((stage.count / prev.count) * 100));
  });
}

/** Share of qualified people who progressed. Null when the cohort is empty or the count exceeds the cohort (a data error). */
export function personConversion(qualifiedPeople: number | null, progressedPeople: number | null): number | null {
  if (qualifiedPeople === null || progressedPeople === null || qualifiedPeople <= 0) return null;
  if (progressedPeople > qualifiedPeople) return null;
  return Math.round((progressedPeople / qualifiedPeople) * 100);
}

/** Applications per distinct person. This is a ratio, not a percentage, so it can exceed 1. */
export function applicationsPerPerson(applications: number | null, people: number | null): number | null {
  if (applications === null || people === null || people <= 0) return null;
  return Math.round((applications / people) * 100) / 100;
}

/** A cash-free illustration: payable events at a stated fee. Confirmed receipts are always zero in the demo. */
export function ledger(payableEvents: number, feeInr: number) {
  return { illustrativeInr: payableEvents * feeInr, confirmedInr: 0 };
}

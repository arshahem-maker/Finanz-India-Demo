// SIP maths (MASTER_PROMPT §9.4). Pure and illustrative: an assumed constant yearly growth, never a prediction.
//
// Monthly rate r = (1 + annual)^(1/12) - 1, months n = years * 12, contributions at the start of each month:
//   FV = P * [((1 + r)^n - 1) / r] * (1 + r)     and FV = P * n when annual = 0.

export interface SipInput {
  monthly: number; // rupees per month, integer
  years: number; // whole years, 1 to 20
  annualRate: number; // e.g. 0.08 for 8%
}

export interface SipResult {
  invested: number;
  value: number; // illustrative value, rounded to whole rupees
  gain: number;
}

export function sipFutureValue({ monthly, years, annualRate }: SipInput): SipResult {
  const months = years * 12;
  const invested = monthly * months;
  if (annualRate === 0) {
    return { invested, value: invested, gain: 0 };
  }
  const r = (1 + annualRate) ** (1 / 12) - 1;
  const value = monthly * (((1 + r) ** months - 1) / r) * (1 + r);
  const rounded = Math.round(value);
  return { invested, value: rounded, gain: rounded - invested };
}

/** Growth chips used by the showcase slider (§9.3). */
export const SIP_RATE_CHIPS = [0.04, 0.08, 0.12] as const;

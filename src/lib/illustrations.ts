// Illustrative maths for lesson sliders (MASTER_PROMPT §9.2). Every result is labelled "illustration"
// in the UI. Nothing here predicts a return or a price, and every assumption is a parameter the UI shows.

/** Yearly fee drag: two costs on the same growth, over the same years, for the same monthly amount. */
export function expenseComparison(input: { monthly: number; years: number; grossRate: number; costLow: number; costHigh: number }) {
  const { monthly, years, grossRate, costLow, costHigh } = input;
  const months = years * 12;
  const net = (cost: number) => {
    const rate = grossRate - cost;
    if (rate === 0) return monthly * months;
    const r = (1 + rate) ** (1 / 12) - 1;
    return Math.round(monthly * (((1 + r) ** months - 1) / r) * (1 + r));
  };
  const low = net(costLow);
  const high = net(costHigh);
  return { lowCostValue: low, highCostValue: high, gap: low - high };
}

/**
 * Minimum-due trap: a balance repaid at a fixed monthly payment with interest added monthly.
 * Returns the months to clear and the total paid, or null when the payment never covers interest.
 */
export function payoffPlan(input: { balance: number; annualRate: number; monthlyPayment: number }): { months: number; totalPaid: number; interestPaid: number } | null {
  const { balance, annualRate, monthlyPayment } = input;
  if (balance <= 0) return { months: 0, totalPaid: 0, interestPaid: 0 };
  const monthlyRate = annualRate / 12;
  if (monthlyPayment <= balance * monthlyRate) return null;
  let owed = balance;
  let months = 0;
  let totalPaid = 0;
  while (owed > 0 && months < 600) {
    owed += owed * monthlyRate;
    const pay = Math.min(monthlyPayment, owed);
    owed -= pay;
    totalPaid += pay;
    months += 1;
  }
  if (owed > 0) return null;
  return { months, totalPaid: Math.round(totalPaid), interestPaid: Math.round(totalPaid - balance) };
}

/**
 * Illustrative CTC to take-home. Assumes basic pay is 40% of the monthly CTC, and PF is 12% of basic on
 * both sides (general rule, G-02). Tax and other deductions are not modelled, so this is before tax.
 */
export function ctcToMonthlyInHand(annualCtc: number): { monthlyCtc: number; monthlyPaid: number; employeePf: number; takeHomeBeforeTax: number } {
  const monthlyCtc = annualCtc / 12;
  const basic = monthlyCtc * 0.4;
  const pf = basic * 0.12;
  const monthlyPaid = monthlyCtc - pf; // the employer's share of PF is part of CTC but not paid monthly
  const takeHomeBeforeTax = monthlyPaid - pf;
  return {
    monthlyCtc: Math.round(monthlyCtc),
    monthlyPaid: Math.round(monthlyPaid),
    employeePf: Math.round(pf),
    takeHomeBeforeTax: Math.round(takeHomeBeforeTax),
  };
}

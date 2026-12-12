import { describe, expect, it } from "vitest";
import { ctcToMonthlyInHand, expenseComparison, payoffPlan } from "./illustrations";
import { sipFutureValue } from "./sip";

describe("expense comparison", () => {
  it("the lower yearly cost always leaves more", () => {
    const r = expenseComparison({ monthly: 2000, years: 20, grossRate: 0.08, costLow: 0.003, costHigh: 0.01 });
    expect(r.lowCostValue).toBeGreaterThan(r.highCostValue);
    expect(r.gap).toBeGreaterThan(0);
  });

  it("with equal costs there is no gap", () => {
    const r = expenseComparison({ monthly: 2000, years: 10, grossRate: 0.08, costLow: 0.01, costHigh: 0.01 });
    expect(r.gap).toBe(0);
  });

  it("matches the SIP engine for a zero cost", () => {
    const r = expenseComparison({ monthly: 2000, years: 10, grossRate: 0.08, costLow: 0, costHigh: 0 });
    expect(r.lowCostValue).toBe(sipFutureValue({ monthly: 2000, years: 10, annualRate: 0.08 }).value);
  });
});

describe("payoff plan (minimum-due trap)", () => {
  it("a balance cleared in the next statement pays one month of interest on top", () => {
    // Interest accrues on the balance before the payment is taken: 3% a month here.
    expect(payoffPlan({ balance: 10_000, annualRate: 0.36, monthlyPayment: 10_300 })).toEqual({ months: 1, totalPaid: 10_300, interestPaid: 300 });
  });

  it("paying only the interest never clears the balance", () => {
    expect(payoffPlan({ balance: 10_000, annualRate: 0.36, monthlyPayment: 300 })).toBeNull();
  });

  it("a bigger monthly payment clears sooner and costs less interest", () => {
    const slow = payoffPlan({ balance: 10_000, annualRate: 0.36, monthlyPayment: 600 });
    const fast = payoffPlan({ balance: 10_000, annualRate: 0.36, monthlyPayment: 1500 });
    expect(slow).not.toBeNull();
    expect(fast).not.toBeNull();
    expect(fast!.months).toBeLessThan(slow!.months);
    expect(fast!.interestPaid).toBeLessThan(slow!.interestPaid);
  });

  it("a zero balance needs nothing", () => {
    expect(payoffPlan({ balance: 0, annualRate: 0.36, monthlyPayment: 0 })?.months).toBe(0);
  });
});

describe("CTC to in-hand (illustrative)", () => {
  it("a ₹6 lakh CTC pays less than ₹50,000 a month before tax, as the lesson quiz says", () => {
    const r = ctcToMonthlyInHand(600_000);
    expect(r.monthlyCtc).toBe(50_000);
    expect(r.monthlyPaid).toBeLessThan(50_000);
    expect(r.takeHomeBeforeTax).toBeLessThan(r.monthlyPaid);
  });

  it("the take-home is never more than the CTC share paid monthly", () => {
    for (const ctc of [300_000, 900_000, 2_400_000]) {
      const r = ctcToMonthlyInHand(ctc);
      expect(r.takeHomeBeforeTax).toBeLessThanOrEqual(r.monthlyCtc);
      expect(r.takeHomeBeforeTax).toBeGreaterThan(0);
    }
  });
});

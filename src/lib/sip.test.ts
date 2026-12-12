import { describe, expect, it } from "vitest";

import { sipFutureValue } from "./sip";

// Same formula, computed independently from first principles in the test.
function reference(P: number, years: number, annual: number): number {
  const n = years * 12;
  if (annual === 0) return P * n;
  const r = Math.pow(1 + annual, 1 / 12) - 1;
  let total = 0;
  for (let i = 0; i < n; i += 1) total += P * Math.pow(1 + r, n - i);
  return total;
}

describe("sipFutureValue", () => {
  it("matches the spec example: ₹2,000 a month, 10 years, 8% gives about ₹3.7 lakh", () => {
    const result = sipFutureValue({ monthly: 2000, years: 10, annualRate: 0.08 });
    expect(result.invested).toBe(240000);
    expect(result.value).toBeGreaterThanOrEqual(360000);
    expect(result.value).toBeLessThanOrEqual(375000);
    expect(result.value).toBe(Math.round(reference(2000, 10, 0.08)));
  });

  it("returns the invested amount when the rate is zero", () => {
    expect(sipFutureValue({ monthly: 500, years: 2, annualRate: 0 })).toEqual({
      invested: 12000,
      value: 12000,
      gain: 0,
    });
  });

  it("handles the shortest and longest supported horizons", () => {
    const one = sipFutureValue({ monthly: 250, years: 1, annualRate: 0.12 });
    expect(one.value).toBe(Math.round(reference(250, 1, 0.12)));
    const max = sipFutureValue({ monthly: 20000, years: 20, annualRate: 0.12 });
    expect(max.value).toBe(Math.round(reference(20000, 20, 0.12)));
    expect(max.gain).toBeGreaterThan(0);
  });

  it("grows with the rate for the same contributions", () => {
    const low = sipFutureValue({ monthly: 2000, years: 10, annualRate: 0.04 }).value;
    const high = sipFutureValue({ monthly: 2000, years: 10, annualRate: 0.12 }).value;
    expect(high).toBeGreaterThan(low);
  });
});

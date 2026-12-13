import { describe, expect, it } from "vitest";
import { acquisition, forecast, FORECAST_SCENARIOS } from "./forecast";

describe("illustrative commercial model", () => {
  it("calculates the base and stretch acquisition scenarios", () => {
    expect(acquisition(20, 1000, .2, .65, 4, 10000, .12, .6, .1)).toBe(4932);
    expect(acquisition(30, 1500, .22, .7, 6, 12000, .14, .65, .15)).toBeCloseTo(11459.7);
  });
  it("keeps receipts one month behind earned revenue and excludes retained users from referrals", () => {
    const rows = forecast(FORECAST_SCENARIOS.base);
    expect(rows).toHaveLength(12);
    expect(rows[0].costs).toBe(275900);
    expect(rows[4].sponsor).toBe(50000);
    expect(rows[4].receipts).toBe(0);
    expect(rows[5].receipts).toBe(50000);
    expect(rows[6].grossReferral).toBeCloseTo(rows[6].newUsers * .4 * .25 * .18 * .6 * .4 * 800);
  });
});

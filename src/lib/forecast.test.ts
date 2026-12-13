import { describe, expect, it } from "vitest";
import { acquisition, acquisitionSummary, forecast, FORECAST_SCENARIOS, summarizeForecast } from "./forecast";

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

describe("forecast summary and streams", () => {
  it("states the break-even as none when no month is positive, and never forces it", () => {
    const rows = forecast({ ...FORECAST_SCENARIOS.downside, streams: { sponsor: false, referral: false } });
    const summary = summarizeForecast(rows);
    expect(summary.breakEven).toBe("none");
    expect(summary.firstPositiveMonth).toBeNull();
    expect(summary.costPerPaidActivation).toBeNull();
  });
  it("reports the funding need as the deepest cash position", () => {
    const summary = summarizeForecast(forecast(FORECAST_SCENARIOS.base));
    expect(summary.fundingNeed).toBeGreaterThan(0);
    expect(summary.m12Net).toBe(forecast(FORECAST_SCENARIOS.base)[11].net);
  });
  it("switching a stream off removes only its revenue", () => {
    const on = forecast(FORECAST_SCENARIOS.base);
    const noSponsor = forecast({ ...FORECAST_SCENARIOS.base, streams: { sponsor: false, referral: true } });
    expect(noSponsor[4].sponsor).toBe(0);
    expect(noSponsor[4].grossReferral).toBe(on[4].grossReferral);
  });
  it("acquisition shows the miss against target, zero paid spend, and labour per active learner", () => {
    const a = acquisitionSummary(4932);
    expect(a.meetsTarget).toBe(false);
    expect(a.gap).toBe(-5068);
    expect(a.paidSpendInr).toBe(0);
    expect(a.costPerActiveInr).toBe(22.71);
  });
});

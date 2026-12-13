import { describe, expect, it } from "vitest";
import { applicationsPerPerson, ledger, personConversion, stageRates } from "./funnel-rates";

describe("funnel rates", () => {
  it("never divides people by applications", () => {
    const rates = stageRates([
      { label: "Learners", unit: "people", count: 40 },
      { label: "Qualified", unit: "people", count: 26 },
      { label: "Applications", unit: "applications", count: 28 },
    ]);
    expect(rates).toEqual([null, 65, null]);
  });
  it("caps a same-unit step at 100 and withholds a missing count", () => {
    expect(stageRates([{ label: "a", unit: "people", count: 5 }, { label: "b", unit: "people", count: 9 }])).toEqual([null, 100]);
    expect(stageRates([{ label: "a", unit: "people", count: null }, { label: "b", unit: "people", count: 3 }])).toEqual([null, null]);
  });
  it("shows 26 qualified people and 28 applications as 1.08 applications per person, not 107.7%", () => {
    expect(applicationsPerPerson(28, 26)).toBe(1.08);
  });
  it("person conversion is null for an empty cohort and for progressed greater than qualified", () => {
    expect(personConversion(0, 0)).toBeNull();
    expect(personConversion(26, 30)).toBeNull();
    expect(personConversion(26, 13)).toBe(50);
  });
  it("shows 21 payable events at ₹800 as illustrative value, with zero confirmed receipts", () => {
    expect(ledger(21, 800)).toEqual({ illustrativeInr: 16800, confirmedInr: 0 });
  });
});

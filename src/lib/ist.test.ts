import { describe, expect, it } from "vitest";

import { daysUntilPayday, istDate, istDayKey } from "./ist";

describe("IST dates", () => {
  it("uses Asia/Kolkata, not UTC: 20:00 UTC on 12 Dec is 13 Dec in IST", () => {
    const instant = new Date("2026-12-12T20:00:00Z");
    expect(istDate(instant)).toEqual({ year: 2026, month: 12, day: 13 });
    expect(istDayKey(instant)).toBe("2026-12-13");
  });
});

describe("daysUntilPayday", () => {
  it("counts forward within the month", () => {
    expect(daysUntilPayday(18, { year: 2026, month: 12, day: 12 })).toBe(6);
  });

  it("returns 0 on payday itself", () => {
    expect(daysUntilPayday(12, { year: 2026, month: 12, day: 12 })).toBe(0);
  });

  it("rolls into the next month, across the year boundary", () => {
    expect(daysUntilPayday(1, { year: 2026, month: 12, day: 12 })).toBe(20);
  });

  it("clamps a payday of 31 to the last day of shorter months", () => {
    // 31 Mar -> 30 Apr is clamped to 30 Apr: 30 days from 1 Apr to 30 Apr.
    expect(daysUntilPayday(31, { year: 2026, month: 4, day: 1 })).toBe(29);
    // February 2027 has 28 days.
    expect(daysUntilPayday(31, { year: 2027, month: 2, day: 1 })).toBe(27);
  });
});

import { describe, expect, it } from "vitest";
import { buildPaydayReviewIcs } from "./ics";
describe("payday reminder", () => {
  it("clamps the 31st to February and handles leap years", () => {
    expect(buildPaydayReviewIcs(31, new Date("2028-02-01T00:00:00Z"), "test")).toContain("DTSTART:20280229T033000Z");
    expect(buildPaydayReviewIcs(31, new Date("2027-02-01T00:00:00Z"), "test")).toContain("DTSTART:20270228T033000Z");
  });
  it("uses India time and moves to next month after the reminder time", () => {
    expect(buildPaydayReviewIcs(1, new Date("2026-12-01T04:00:00Z"), "test")).toContain("DTSTART:20270101T033000Z");
    expect(() => buildPaydayReviewIcs(32, new Date(), "test")).toThrow(RangeError);
  });
});

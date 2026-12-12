import { describe, expect, it } from "vitest";
import { istDayStartIso, LIMITS } from "./rate-limits";

describe("IST day boundary for the daily lead cap", () => {
  it("20:00 UTC is already the next day in IST (01:30 IST), so the cap resets then", () => {
    expect(istDayStartIso(new Date("2026-12-12T20:00:00Z"))).toBe("2026-12-13T00:00:00+05:30");
  });

  it("just before IST midnight still counts toward the same day", () => {
    expect(istDayStartIso(new Date("2026-12-12T18:29:00Z"))).toBe("2026-12-12T00:00:00+05:30");
  });

  it("the caps are positive and the total consent cap exceeds the daily lead cap", () => {
    expect(LIMITS.leadsPerDay).toBeGreaterThan(0);
    expect(LIMITS.consentsTotal).toBeGreaterThan(LIMITS.leadsPerDay);
  });
});

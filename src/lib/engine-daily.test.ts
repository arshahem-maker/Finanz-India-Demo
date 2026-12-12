import { describe, expect, it } from "vitest";

import { dailyFromLeads, istDay } from "@/lib/engine-daily";

describe("istDay", () => {
  it("uses the IST calendar day, not UTC", () => {
    // 2026-12-12T20:00:00Z is 2026-12-13 01:30 IST.
    expect(istDay(new Date("2026-12-12T20:00:00Z"))).toBe("2026-12-13");
    expect(istDay(new Date("2026-12-12T17:00:00Z"))).toBe("2026-12-12");
  });
});

describe("dailyFromLeads", () => {
  const now = new Date("2026-12-12T06:00:00Z"); // 11:30 IST on 12 Dec

  it("returns one point per day, oldest first, ending today", () => {
    const points = dailyFromLeads([], 3, now);
    expect(points.map((p) => p.day)).toEqual(["2026-12-10", "2026-12-11", "2026-12-12"]);
  });

  it("masks counts from 1 to 4 and keeps zero and five and above", () => {
    const leads = [
      ...Array.from({ length: 5 }, () => ({
        createdAt: "2026-12-12T05:00:00Z",
        status: "created",
      })),
      { createdAt: "2026-12-11T05:00:00Z", status: "activated" },
    ];
    const points = dailyFromLeads(leads, 2, now);
    expect(points[0]).toEqual({ day: "2026-12-11", leads: -1, activated: -1 });
    expect(points[1]).toEqual({ day: "2026-12-12", leads: 5, activated: 0 });
  });

  it("counts a lead on the IST day it was created, across the UTC midnight", () => {
    // 2026-12-11T20:00Z is 12 Dec 01:30 IST.
    const points = dailyFromLeads(
      Array.from({ length: 6 }, () => ({ createdAt: "2026-12-11T20:00:00Z", status: "created" })),
      2,
      now,
    );
    expect(points[1]).toEqual({ day: "2026-12-12", leads: 6, activated: 0 });
  });

  it("ignores leads outside the window and invalid dates", () => {
    const points = dailyFromLeads(
      [
        { createdAt: "2026-11-01T05:00:00Z", status: "created" },
        { createdAt: "not a date", status: "created" },
      ],
      2,
      now,
    );
    expect(points.every((p) => p.leads === 0)).toBe(true);
  });
});

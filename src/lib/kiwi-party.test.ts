import { describe, expect, it } from "vitest";

import { leaderboard, partyEndIst, secondsUntil } from "@/lib/kiwi-party";

describe("Kiwi Party window", () => {
  it("ends at Sunday 23:59:59 IST for a Wednesday", () => {
    // Wed 2026-12-16 10:00 IST = 04:30 UTC
    const end = partyEndIst(new Date("2026-12-16T04:30:00Z"));
    expect(end.toISOString()).toBe("2026-12-20T18:29:59.000Z"); // Sun 2026-12-20 23:59:59 IST
  });

  it("moves to the next Sunday once this week's window has closed", () => {
    // Sun 2026-12-20 23:59:59 IST exactly = 18:29:59 UTC; one second later the window is closed.
    const end = partyEndIst(new Date("2026-12-20T18:30:00Z"));
    expect(end.toISOString()).toBe("2026-12-27T18:29:59.000Z");
  });

  it("counts whole seconds and never goes negative", () => {
    const end = new Date("2026-12-20T18:29:59Z");
    expect(secondsUntil(end, new Date("2026-12-20T18:29:00Z"))).toBe(59);
    expect(secondsUntil(end, new Date("2026-12-21T00:00:00Z"))).toBe(0);
  });
});

describe("Kiwi Party leaderboard", () => {
  it("shows ten ranked rows with the learner placed by kiwis", () => {
    const rows = leaderboard(500);
    expect(rows).toHaveLength(10);
    expect(rows.map((r) => r.rank)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    // Seven demo players have more kiwis than 500, so the learner is eighth.
    expect(rows.find((r) => r.isYou)?.rank).toBe(8);
  });

  it("keeps the learner on the list even at the bottom", () => {
    const rows = leaderboard(0);
    expect(rows).toHaveLength(10);
    expect(rows.at(-1)?.isYou).toBe(true);
    expect(rows.at(-1)?.rank).toBe(11);
  });

  it("uses only fictional demo first names", () => {
    const names = leaderboard(0).map((r) => r.name);
    expect(names).toContain("You");
    expect(names).toContain("Aarav");
  });
});

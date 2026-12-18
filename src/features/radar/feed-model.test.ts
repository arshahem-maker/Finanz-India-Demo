import { it, expect } from "vitest";
import {
  after,
  buildFeed,
  canNotify,
  initialFeed,
  lifecycle,
  mark,
  restoreFeed,
} from "./feed-model";
import { fixture } from "./records";
import { sampleEvidence } from "./rules";
const day = "2026-12-30";
const card = sampleEvidence("C6", "it", day);
it("applies cross-midnight quiet hours, refuses by default and deduplicates notifications", () => {
  const state = initialFeed();
  expect(canNotify(state, card, day, 14)).toBe(false);
  state.permission = "allowed";
  for (const h of [22, 23, 0, 6]) expect(canNotify(state, card, day, h)).toBe(false);
  for (const h of [7, 21]) expect(canNotify(state, card, day, h)).toBe(true);
  state.delivered.push(card.origin + day);
  expect(canNotify(state, card, day, 14)).toBe(false);
  expect(canNotify(mark(state, "C6", "opened", day), card, day, 14)).toBe(false);
});
it("restores snoozed tips only during validity and never confirms a saving on open", () => {
  const state = mark(initialFeed(), "C6", "snoozed", day, 3);
  expect(lifecycle(card, state, "2027-01-01")).toBe("snoozed");
  expect(lifecycle(card, state, "2027-01-02")).toBe("opened");
  expect(lifecycle(card, state, card.expires)).toBe("expired");
  expect(lifecycle({ ...card, approved: false }, state, day)).toBe("withdrawn");
  expect(restoreFeed(JSON.stringify(state))).toEqual(state);
  expect(restoreFeed("bad")).toEqual(initialFeed());
});
it("deduplicates across sources, clears alerts on removal and suppresses completed, declined and expired items", () => {
  const rows = fixture("in", "bill"),
    base = { base: day };
  const list = (state = initialFeed()) => buildFeed("in", day, rows, [0], state, base);
  expect(list().live.filter((e) => e.id === "B4")).toHaveLength(1);
  expect(buildFeed("in", day, [], [0], initialFeed(), base).live.some((e) => e.id === "B4")).toBe(
    false,
  );
  for (const phase of ["dismissed", "completed", "uninterested"] as const)
    expect(list(mark(initialFeed(), "B4", phase, day)).live.some((e) => e.id === "B4")).toBe(false);
  expect(buildFeed("in", after(day, 7), rows, [0], initialFeed(), base).live).toEqual([]);
});

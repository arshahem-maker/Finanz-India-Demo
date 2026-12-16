import { describe, expect, it } from "vitest";

import { LESSON_ID_SET } from "@/content/lessons/ids";
import { qualifyingLessons, RADAR_UNLOCK_AT } from "./radar-unlock";

const done = (ids: string[]) => Object.fromEntries(ids.map((id) => [id, { completed: true }]));
const ids = [...LESSON_ID_SET];

describe("radar unlock count", () => {
  it("has enough real lessons to reach the threshold", () => {
    expect(ids.length).toBeGreaterThanOrEqual(RADAR_UNLOCK_AT + 1);
  });

  it("counts nine, ten and eleven distinct lessons", () => {
    expect(qualifyingLessons(done(ids.slice(0, 9)))).toBe(9);
    expect(qualifyingLessons(done(ids.slice(0, 10)))).toBe(10);
    expect(qualifyingLessons(done(ids.slice(0, 11)))).toBe(11);
  });

  it("ignores unfinished lessons and ids that are not lessons", () => {
    expect(qualifyingLessons({ ...done(["story-global"]), [ids[0]]: { completed: false } })).toBe(0);
  });
});

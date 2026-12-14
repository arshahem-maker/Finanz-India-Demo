import { describe, expect, it } from "vitest";

import { LESSONS } from "./index";
import { LESSON_IDS } from "./ids";

describe("lesson ids", () => {
  it("match the lesson catalogue exactly, so the light list cannot drift from the bodies", () => {
    expect([...LESSON_IDS].sort()).toEqual(Object.keys(LESSONS).sort());
  });
});

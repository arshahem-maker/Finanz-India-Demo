import {
  describe,
  expect,
  it } from "vitest";

import {
  applyWrongAnswer,
  awardForLessonCompletion,
  HEART_REFILL_MS,
  MAX_HEARTS,
  refillHearts,
  touchStreak,
  pathCompletionBonus,
  PATH_COMPLETION_KIWIS,
} from "./gamification";

const T0 = 1_000_000_000_000;

describe("hearts", () => {
  it("a wrong answer costs one heart and starts the refill clock", () => {
    const next = applyWrongAnswer({ hearts: 5, heartsRefillAt: null }, T0);
    expect(next).toEqual({ hearts: 4, heartsRefillAt: T0 + HEART_REFILL_MS });
  });

  it("never goes below zero", () => {
    expect(applyWrongAnswer({ hearts: 0, heartsRefillAt: T0 }, T0).hearts).toBe(0);
  });

  it("refills one heart per full 30 minutes, carrying the remainder", () => {
    const state = { hearts: 2, heartsRefillAt: T0 + HEART_REFILL_MS };
    expect(refillHearts(state, T0 + HEART_REFILL_MS - 1)).toEqual(state);
    expect(refillHearts(state, T0 + HEART_REFILL_MS)).toEqual({ hearts: 3, heartsRefillAt: T0 + HEART_REFILL_MS * 2 });
    const after = refillHearts(state, T0 + HEART_REFILL_MS * 2 + 1000);
    expect(after).toEqual({ hearts: 4, heartsRefillAt: T0 + HEART_REFILL_MS * 3 });
  });

  it("caps at five hearts and stops the clock", () => {
    expect(refillHearts({ hearts: 4, heartsRefillAt: T0 }, T0 + HEART_REFILL_MS * 10)).toEqual({
      hearts: MAX_HEARTS,
      heartsRefillAt: null,
    });
  });
});

describe("awardForLessonCompletion", () => {
  it("awards per correct first try, +10 completion, +5 for a perfect run", () => {
    expect(
      awardForLessonCompletion({ correctFirstTry: 2, totalQuizzes: 3, isFirstCompletion: true }),
    ).toEqual({
      kiwis: 2 * 5 + 10,
      xp: 20,
    });
    expect(
      awardForLessonCompletion({ correctFirstTry: 3, totalQuizzes: 3, isFirstCompletion: true })
        .kiwis,
    ).toBe(30);
  });

  it("repeat completions award no kiwis, only 2 xp", () => {
    expect(
      awardForLessonCompletion({ correctFirstTry: 3, totalQuizzes: 3, isFirstCompletion: false }),
    ).toEqual({
      kiwis: 0,
      xp: 2,
    });
  });
});

describe("touchStreak", () => {
  const base = { count: 3, best: 3, freezes: 1, lastActiveDay: "2026-12-10" };

  it("same day is a no-op", () => {
    expect(touchStreak(base, "2026-12-10")).toEqual(base);
  });

  it("the next day adds one", () => {
    expect(touchStreak(base, "2026-12-11")).toMatchObject({
      count: 4,
      best: 4,
      lastActiveDay: "2026-12-11",
    });
  });

  it("one missed day uses a freeze and keeps the streak", () => {
    expect(touchStreak(base, "2026-12-12")).toMatchObject({ count: 4, freezes: 0 });
  });

  it("a longer gap resets to 1 but keeps the best", () => {
    expect(touchStreak(base, "2026-12-15")).toMatchObject({ count: 1, best: 3 });
  });

  it("the first activity starts at 1", () => {
    expect(
      touchStreak({ count: 0, best: 0, freezes: 1, lastActiveDay: null }, "2026-12-12"),
    ).toMatchObject({ count: 1, best: 1 });
  });
});

describe("streak with a clock that moved back", () => {
  it("keeps the streak when the stored day is after today", () => {
    const state = { count: 4, best: 4, freezes: 0, lastActiveDay: "2026-12-10" };
    expect(touchStreak(state, "2026-12-09")).toEqual(state);
  });
});

describe("pathCompletionBonus (ADR-055)", () => {
  const path = ["a", "b", "c"];
  const done = (...ids: string[]) => (id: string) => ids.includes(id);

  it("pays once, on the completion that finishes the path", () => {
    expect(pathCompletionBonus({ isFirstCompletion: true, lessonId: "c", pathLessonIds: path, isCompleted: done("a", "b") })).toBe(PATH_COMPLETION_KIWIS);
  });

  it("pays nothing while other lessons on the path are still open", () => {
    expect(pathCompletionBonus({ isFirstCompletion: true, lessonId: "b", pathLessonIds: path, isCompleted: done("a") })).toBe(0);
  });

  it("pays nothing on a repeat completion, even of the last lesson", () => {
    expect(pathCompletionBonus({ isFirstCompletion: false, lessonId: "c", pathLessonIds: path, isCompleted: done("a", "b", "c") })).toBe(0);
  });

  it("pays nothing for a lesson that is not on the path", () => {
    expect(pathCompletionBonus({ isFirstCompletion: true, lessonId: "z", pathLessonIds: path, isCompleted: done("a", "b") })).toBe(0);
  });
});

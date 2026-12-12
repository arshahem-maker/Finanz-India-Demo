import { describe, expect, it } from "vitest";

import { applyPracticeCorrect, HEART_REFILL_MS, MAX_HEARTS } from "@/lib/gamification";
import { isPracticeCorrect, practiceSet } from "@/lib/practice";

const NOW = 1_000_000_000_000;

describe("applyPracticeCorrect", () => {
  it("adds one heart per correct answer", () => {
    expect(
      applyPracticeCorrect({ hearts: 0, heartsRefillAt: NOW + HEART_REFILL_MS }, 2, NOW),
    ).toEqual({
      hearts: 2,
      heartsRefillAt: NOW + HEART_REFILL_MS,
    });
  });

  it("caps at five and stops the refill clock", () => {
    expect(applyPracticeCorrect({ hearts: 4, heartsRefillAt: NOW + 1 }, 3, NOW)).toEqual({
      hearts: MAX_HEARTS,
      heartsRefillAt: null,
    });
  });

  it("starts the refill clock when a practice leaves hearts below five", () => {
    expect(applyPracticeCorrect({ hearts: 0, heartsRefillAt: null }, 1, NOW)).toEqual({
      hearts: 1,
      heartsRefillAt: NOW + HEART_REFILL_MS,
    });
  });

  it("zero correct answers changes nothing but the refill rule", () => {
    expect(
      applyPracticeCorrect({ hearts: 1, heartsRefillAt: NOW + HEART_REFILL_MS }, 0, NOW).hearts,
    ).toBe(1);
  });
});

describe("practiceSet", () => {
  it("is empty when no lesson is completed", () => {
    expect(practiceSet([], 0)).toEqual([]);
  });

  it("returns at most three questions, each from a completed lesson", () => {
    const items = practiceSet(["sip-habit-not-hype", "credit-score-basics"], 0);
    expect(items.length).toBeGreaterThan(0);
    expect(items.length).toBeLessThanOrEqual(3);
    for (const item of items) {
      expect(["sip-habit-not-hype", "credit-score-basics"]).toContain(item.lessonId);
      expect(item.quiz.type).toBe("quiz");
    }
  });

  it("rotates the start with the seed", () => {
    const ids = ["sip-habit-not-hype", "sip-first-checklist", "salary-ctc-vs-inhand"];
    const a = practiceSet(ids, 0).map((i) => i.quiz.id);
    const b = practiceSet(ids, 1).map((i) => i.quiz.id);
    expect(a).not.toEqual(b);
  });

  it("marks correct options", () => {
    const [item] = practiceSet(["sip-habit-not-hype"], 0);
    const right = item.quiz.options.find((o) => o.correct);
    const wrong = item.quiz.options.find((o) => !o.correct);
    expect(right && isPracticeCorrect(item, right.id)).toBe(true);
    expect(wrong && isPracticeCorrect(item, wrong.id)).toBe(false);
  });
});

import { buyStreakFreeze, STREAK_FREEZE_PRICE } from "@/lib/gamification";

describe("buyStreakFreeze", () => {
  it("spends 100 kiwis for one freeze", () => {
    expect(buyStreakFreeze({ kiwis: 150, freezes: 1 })).toEqual({ kiwis: 50, freezes: 2 });
  });

  it("refuses when the balance is short", () => {
    expect(buyStreakFreeze({ kiwis: STREAK_FREEZE_PRICE - 1, freezes: 0 })).toBeNull();
  });

  it("allows an exact balance", () => {
    expect(buyStreakFreeze({ kiwis: 100, freezes: 0 })).toEqual({ kiwis: 0, freezes: 1 });
  });
});

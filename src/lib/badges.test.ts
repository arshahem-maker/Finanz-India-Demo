import { describe, expect, it } from "vitest";
import { badgesFor } from "./badges";

const none = { completedLessonIds: new Set<string>(), streakBest: 0, savedSplit: false };

describe("badges", () => {
  it("a new learner has no badges", () => {
    expect(badgesFor(none).every((b) => !b.earned)).toBe(true);
  });

  it("completing one lesson earns the first-lesson badge only", () => {
    const earned = badgesFor({ ...none, completedLessonIds: new Set(["sip-habit-not-hype"]) }).filter((b) => b.earned);
    expect(earned.map((b) => b.id)).toEqual(["first-lesson"]);
  });

  it("the SIP badge needs the whole SIP path", () => {
    const sip = ["sip-what-is-investing", "sip-habit-not-hype", "sip-direct-vs-regular", "sip-fno-is-not-a-shortcut", "sip-first-checklist"];
    expect(badgesFor({ ...none, completedLessonIds: new Set(sip.slice(0, 4)) }).find((b) => b.id === "sip-ready")?.earned).toBe(false);
    expect(badgesFor({ ...none, completedLessonIds: new Set(sip) }).find((b) => b.id === "sip-ready")?.earned).toBe(true);
  });

  it("streak, planner and scam badges follow their own inputs", () => {
    const b = badgesFor({ completedLessonIds: new Set(["shield-tip-groups", "shield-upi-kyc-frauds"]), streakBest: 3, savedSplit: true });
    expect(b.find((x) => x.id === "streak-3")?.earned).toBe(true);
    expect(b.find((x) => x.id === "planner")?.earned).toBe(true);
    expect(b.find((x) => x.id === "scam-spotter")?.earned).toBe(true);
  });
});

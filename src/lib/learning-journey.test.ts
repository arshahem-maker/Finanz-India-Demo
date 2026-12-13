import { describe, expect, it } from "vitest";
import { PATH_LESSONS } from "@/content/lessons";
import { learningJourney } from "./learning-journey";

describe("learning journey", () => {
  it("keeps a deliberately selected path separate from the onboarding goal", () => {
    expect(learningJourney({ goal: "first_sip" }, {}, "credit-path").nextId).toBe("credit-score-basics");
  });
  it("recovers from an unknown goal or saved path", () => {
    expect(learningJourney({ goal: "removed-goal" as never }, {}, "removed-path" as never).path).toBe("sip-path");
  });
  it.each([
    ["first_sip", "sip-path"],
    ["emergency_fund", "safety-path"],
    ["credit_score", "credit-path"],
    ["payday_gap", "salary-path"],
    ["salary_slip", "salary-path"],
  ] as const)("uses the %s goal", (goal, path) => {
    const journey = learningJourney({ goal }, {});
    expect(journey.path).toBe(path);
    expect(journey.nextId).toBe(PATH_LESSONS[path][0]);
    expect(journey.total).toBe(PATH_LESSONS[path].length);
    const complete = Object.fromEntries(PATH_LESSONS[path].map((id) => [id, { completed: true }]));
    const result = learningJourney({ goal }, complete);
    expect(result.complete).toBe(true);
    expect(result.nextId).toBeUndefined();
    expect(result.nextHref).toBe(path === "sip-path" ? "/offer/peepal-first-sip" : "/learn");
  });
});

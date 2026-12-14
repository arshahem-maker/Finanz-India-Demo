import { describe, expect, it } from "vitest";
import { PATH_LESSONS } from "@/content/lessons";
import { pathFor } from "@/content/personalization";
import { currentPath, learningJourney, orderedPaths, PATH_ORDER } from "./learning-journey";

describe("learning journey", () => {
  it("keeps a deliberately selected path separate from the onboarding goal", () => {
    // Every path starts with Lesson 1 (MASTER_PROMPT_V2 §10.1), so a fresh learner begins there.
    expect(learningJourney({ goal: "first_sip" }, {}, "credit-path").nextId).toBe("welcome-to-finanz");
    const afterWelcome = { "welcome-to-finanz": { completed: true } };
    expect(learningJourney({ goal: "first_sip" }, afterWelcome, "credit-path").nextId).toBe("credit-score-basics");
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
    expect(result.nextHref).toBe(path === "sip-path" ? "/offer/peepal-first-sip" : "/academy");
  });
});

describe("path selection across views", () => {
  const answers = { goal: "first_sip", stage: "first_job" } as const;
  it("uses the learner's own switch over the goal", () => {
    expect(currentPath(answers as never, "shield-path")).toBe("shield-path");
  });
  it("falls back to the goal's path when there is no switch", () => {
    expect(currentPath(answers as never, null)).toBe(pathFor(answers as never));
  });
  it("lists the current path first and every path exactly once", () => {
    const order = orderedPaths(answers as never, "safety-path");
    expect(order[0]).toBe("safety-path");
    expect(new Set(order).size).toBe(PATH_ORDER.length);
  });
});

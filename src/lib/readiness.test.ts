import { describe, expect, it } from "vitest";

import { readinessScore } from "./readiness";

describe("readinessScore", () => {
  it("is 0 when nothing is done", () => {
    expect(
      readinessScore({
        sipLessonsDone: 0,
        sipLessonsTotal: 5,
        checklistConfirmed: 0,
        checklistTotal: 4,
        quizAccuracy: 0,
      }),
    ).toBe(0);
  });

  it("weights path, checklist and accuracy at 50, 30 and 20", () => {
    // 5/5 lessons (50), 0/4 checklist (0), 0% accuracy (0) = 50
    expect(
      readinessScore({
        sipLessonsDone: 5,
        sipLessonsTotal: 5,
        checklistConfirmed: 0,
        checklistTotal: 4,
        quizAccuracy: 0,
      }),
    ).toBe(50);
    // 0 lessons, 4/4 checklist (30), 100% accuracy (20) = 50
    expect(
      readinessScore({
        sipLessonsDone: 0,
        sipLessonsTotal: 5,
        checklistConfirmed: 4,
        checklistTotal: 4,
        quizAccuracy: 1,
      }),
    ).toBe(50);
  });

  it("reaches 100 when everything is complete, and clamps out-of-range input", () => {
    expect(
      readinessScore({
        sipLessonsDone: 5,
        sipLessonsTotal: 5,
        checklistConfirmed: 4,
        checklistTotal: 4,
        quizAccuracy: 1,
      }),
    ).toBe(100);
    expect(
      readinessScore({
        sipLessonsDone: 9,
        sipLessonsTotal: 5,
        checklistConfirmed: 0,
        checklistTotal: 4,
        quizAccuracy: 3,
      }),
    ).toBe(70);
  });
});

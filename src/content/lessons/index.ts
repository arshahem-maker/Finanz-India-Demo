import { lessonSchema, type Lesson } from "../schema";
import { sipFirstChecklist } from "./sip-first-checklist";
import { sipHabitNotHype } from "./sip-habit-not-hype";

/** Every lesson that exists so far. Other lessons arrive in Phase 6. */
export const LESSONS: Record<string, Lesson> = {
  [sipHabitNotHype.id]: lessonSchema.parse(sipHabitNotHype),
  [sipFirstChecklist.id]: lessonSchema.parse(sipFirstChecklist),
};

/**
 * Lessons in each path, in order (spec §9.2). The SIP path needs all five to complete, so it stays
 * incomplete until Phase 6 writes the three missing lessons. Missing ids are simply not in LESSONS yet.
 */
export const PATH_LESSONS: Record<string, string[]> = {
  "sip-path": [
    "sip-what-is-investing",
    "sip-habit-not-hype",
    "sip-direct-vs-regular",
    "sip-fno-is-not-a-shortcut",
    "sip-first-checklist",
  ],
};

/** Number of lessons on the SIP path (five in the spec). Drives the readiness meter. */
export const MAX_SIP_LESSONS = PATH_LESSONS["sip-path"].length;

/** A path is complete once every lesson listed for it is completed. */
export function pathComplete(pathId: string, completed: ReadonlySet<string>): boolean {
  const ids = PATH_LESSONS[pathId];
  return !!ids && ids.length > 0 && ids.every((id) => completed.has(id));
}

export function getLesson(id: string): Lesson | undefined {
  return LESSONS[id];
}

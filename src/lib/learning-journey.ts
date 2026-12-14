import { PATH_LESSONS } from "@/content/lessons/paths";
import { LESSON_ID_SET } from "@/content/lessons/ids";
import { PATH_TITLES, pathFor, type PathId, type PersonalAnswers } from "@/content/personalization";

/** Derive the next step from the learner's selected goal and actual lesson progress. */
export function learningJourney(answers: PersonalAnswers, progress: Record<string, { completed: boolean }>, activePath?: PathId | null) {
  const path = activePath && Object.hasOwn(PATH_TITLES, activePath) ? activePath : pathFor(answers);
  const ids = PATH_LESSONS[path] ?? [];
  const done = ids.filter((id) => progress[id]?.completed).length;
  const nextId = ids.find((id) => !progress[id]?.completed && LESSON_ID_SET.has(id));
  const complete = ids.length > 0 && done === ids.length && ids.every((id) => LESSON_ID_SET.has(id));
  const nextHref = nextId ? `/lesson/${nextId}` : complete && path === "sip-path" ? "/offer/peepal-first-sip" : "/academy";
  return { path, title: PATH_TITLES[path], done, total: ids.length, nextId, complete, nextHref };
}

export const PATH_ORDER: PathId[] = ["sip-path", "salary-path", "safety-path", "credit-path", "shield-path"];

/** The path the learner is on: their own switch if they set one, otherwise the path their goal implies. */
export function currentPath(answers: PersonalAnswers, activePath?: PathId | null): PathId {
  return activePath && Object.hasOwn(PATH_TITLES, activePath) ? activePath : pathFor(answers);
}

/** Every path, with the learner's current path first, so every view leads with the same path. */
export function orderedPaths(answers: PersonalAnswers, activePath?: PathId | null): PathId[] {
  const current = currentPath(answers, activePath);
  return [current, ...PATH_ORDER.filter((id) => id !== current)];
}

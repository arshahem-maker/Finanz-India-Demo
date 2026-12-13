import { LESSONS, PATH_LESSONS } from "@/content/lessons";
import { PATH_TITLES, pathFor, type PathId, type PersonalAnswers } from "@/content/personalization";

/** Derive the next step from the learner's selected goal and actual lesson progress. */
export function learningJourney(answers: PersonalAnswers, progress: Record<string, { completed: boolean }>, activePath?: PathId | null) {
  const path = activePath && Object.hasOwn(PATH_TITLES, activePath) ? activePath : pathFor(answers);
  const ids = PATH_LESSONS[path] ?? [];
  const done = ids.filter((id) => progress[id]?.completed).length;
  const nextId = ids.find((id) => !progress[id]?.completed && LESSONS[id]);
  const complete = ids.length > 0 && done === ids.length && ids.every((id) => Boolean(LESSONS[id]));
  const nextHref = nextId ? `/lesson/${nextId}` : complete && path === "sip-path" ? "/offer/peepal-first-sip" : "/learn";
  return { path, title: PATH_TITLES[path], done, total: ids.length, nextId, complete, nextHref };
}

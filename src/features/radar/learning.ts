import { z } from "zod";
import { PATH_LESSONS, pathComplete } from "@/content/lessons/paths";
import {
  applyWrongAnswer,
  awardForLessonCompletion,
  refillHearts,
  touchStreak,
  PATH_COMPLETION_KIWIS,
} from "@/lib/gamification";
import { RADAR_UNLOCK_AT } from "@/lib/radar-unlock";
import { bonus, courses, paths, type Unit } from "./courses";
import type { LabMarket } from "@/lib/lab/scenario";

const count = z.number().int().nonnegative();
const record = z.object({
  done: z.array(z.string()).max(22),
  path: z.string(),
  radar: z.enum(["waiting", "offer", "later", "active"]),
  hearts: count.max(5),
  heartsRefillAt: count.nullable(),
  kiwis: count,
  count,
  best: count,
  freezes: count,
  lastActiveDay: z.iso.date().nullable(),
  review: z.enum(["unknown", "reviewed", "skipped"]),
  answers: z.record(z.string(), z.union([z.literal(0), z.literal(1)])),
});
export type Progress = z.infer<typeof record>;
export function fresh(m: LabMarket, ten = false): Progress {
  return {
    done: ten ? courses[m].slice(0, 10).map((x) => x.id) : [],
    path: paths[0],
    radar: ten ? "active" : "waiting",
    hearts: 5,
    heartsRefillAt: null,
    kiwis: 0,
    count: 0,
    best: 0,
    freezes: 0,
    lastActiveDay: null,
    review: "unknown",
    answers: {},
  };
}
export function readProgress(m: LabMarket, raw: string | null) {
  try {
    const p = record.parse(JSON.parse(raw ?? "null"));
    const ids = new Set(courses[m].map((u) => u.id));
    if (
      !paths.includes(p.path) ||
      new Set(p.done).size !== p.done.length ||
      [...p.done, ...Object.keys(p.answers)].some((id) => !ids.has(id)) ||
      p.done.length < RADAR_UNLOCK_AT !== (p.radar === "waiting")
    )
      return null;
    return p;
  } catch {
    return null;
  }
}
export const urgent = (u: Unit) => u.id.startsWith("shield-");
export function visibleUnits(m: LabMarket, p: Progress) {
  if (m === "it") return courses.it;
  const list = PATH_LESSONS[p.path];
  return courses.in.filter((u) => list.includes(u.id) || (p.path === "sip-path" && u.id === bonus));
}
export function available(m: LabMarket, p: Progress, u: Unit) {
  if (urgent(u) || p.done.includes(u.id)) return true;
  if (u.id === bonus) return pathComplete("sip-path", new Set(p.done));
  if (m === "it") return courses.it.find((x) => !p.done.includes(x.id))?.id === u.id;
  return paths.some((path) => PATH_LESSONS[path].find((id) => !p.done.includes(id)) === u.id);
}
export function answer(p: Progress, u: Unit, i: number, now: number): Progress {
  if ((i !== 0 && i !== 1) || p.answers[u.id] !== undefined) return p;
  const health = refillHearts(p, now);
  if (!health.hearts && !urgent(u) && !p.done.includes(u.id)) return p;
  const penalty = i !== u.correct && !urgent(u) && !p.done.includes(u.id);
  return {
    ...p,
    ...(penalty ? applyWrongAnswer(health, now) : health),
    answers: { ...p.answers, [u.id]: i },
  };
}
export function finish(p: Progress, u: Unit, day: string): Progress {
  const choice = p.answers[u.id];
  if (choice === undefined || (u.id === "sip-first-checklist" && p.review === "unknown")) return p;
  const answers = { ...p.answers };
  delete answers[u.id];
  if (p.done.includes(u.id)) return { ...p, answers };
  const done = [...p.done, u.id];
  const reward = awardForLessonCompletion({
    correctFirstTry: Number(choice === u.correct),
    totalQuizzes: 1,
    isFirstCompletion: true,
  });
  const earned = paths.filter(
    (path) => pathComplete(path, new Set(done)) && !pathComplete(path, new Set(p.done)),
  ).length;
  return {
    ...p,
    ...touchStreak(p, day),
    done,
    answers,
    kiwis: p.kiwis + reward.kiwis + earned * PATH_COMPLETION_KIWIS,
    radar: done.length === RADAR_UNLOCK_AT ? "offer" : p.radar,
  };
}

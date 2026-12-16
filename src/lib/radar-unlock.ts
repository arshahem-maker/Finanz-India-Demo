// When the Radar unlocks. Separate from path completion and from partner eligibility on purpose.
import { LESSON_ID_SET } from "@/content/lessons/ids";

export const RADAR_UNLOCK_AT = 10;

export type RadarChoice = "active" | "later";

/** Distinct real lessons finished. Replays add nothing, and ids that are not lessons do not count. */
export function qualifyingLessons(progress: Record<string, { completed: boolean }>): number {
  return Object.entries(progress).filter(([id, p]) => p.completed && LESSON_ID_SET.has(id)).length;
}

/** The Radar screen is not built yet, so the offer stays off unless a build turns it on. */
export function radarUnlockEnabled(): boolean {
  return process.env.NEXT_PUBLIC_RADAR_UNLOCK === "true";
}

// Badges (MASTER_PROMPT §8.11). Derived from what the learner has done, so nothing is stored twice.
import { pathComplete } from "@/content/lessons/paths";

export interface BadgeInput {
  completedLessonIds: ReadonlySet<string>;
  streakBest: number;
  savedSplit: boolean;
}

export interface Badge {
  id: string;
  label: string;
  earned: boolean;
}

export function badgesFor({ completedLessonIds, streakBest, savedSplit }: BadgeInput): Badge[] {
  return [
    { id: "first-lesson", label: "First lesson", earned: completedLessonIds.size >= 1 },
    { id: "sip-ready", label: "First SIP ready", earned: pathComplete("sip-path", completedLessonIds) },
    { id: "scam-spotter", label: "Scam spotter", earned: pathComplete("shield-path", completedLessonIds) },
    { id: "streak-3", label: "3-day streak", earned: streakBest >= 3 },
    { id: "planner", label: "Planner", earned: savedSplit },
  ];
}

// First-SIP readiness (MASTER_PROMPT §8.2): 50% SIP-path lessons, 30% checklist, 20% quiz accuracy.

export interface ReadinessInput {
  sipLessonsDone: number;
  sipLessonsTotal: number;
  checklistConfirmed: number;
  checklistTotal: number;
  quizAccuracy: number; // 0-1
}

/** Integer 0-100. A category with zero total counts as complete, so an empty path never blocks the meter. */
export function readinessScore(input: ReadinessInput): number {
  const share = (done: number, total: number) => (total <= 0 ? 1 : Math.min(done, total) / total);
  const raw =
    0.5 * share(input.sipLessonsDone, input.sipLessonsTotal) +
    0.3 * share(input.checklistConfirmed, input.checklistTotal) +
    0.2 * Math.min(Math.max(input.quizAccuracy, 0), 1);
  return Math.round(raw * 100);
}

import { LESSONS } from "@/content/lessons";
import type { Lesson, LessonCard } from "@/content/schema";
import { PRACTICE_QUESTIONS } from "@/lib/gamification";

export type PracticeQuiz = Extract<LessonCard, { type: "quiz" }>;

export interface PracticeItem {
  lessonId: string;
  quiz: PracticeQuiz;
}

function quizzesOf(lesson: Lesson): PracticeItem[] {
  return lesson.cards
    .filter((c): c is PracticeQuiz => c.type === "quiz")
    .map((quiz) => ({ lessonId: lesson.id, quiz }));
}

/**
 * Picks up to `count` quiz questions from completed lessons. Order follows the catalogue,
 * and `seed` rotates the start so repeat practice sessions see different questions.
 */
export function practiceSet(
  completedLessonIds: Iterable<string>,
  seed: number,
  count: number = PRACTICE_QUESTIONS,
): PracticeItem[] {
  const done = new Set(completedLessonIds);
  const pool = Object.values(LESSONS)
    .filter((lesson) => done.has(lesson.id))
    .flatMap(quizzesOf);
  if (pool.length === 0) return [];
  const start = Math.abs(Math.trunc(seed)) % pool.length;
  const rotated = [...pool.slice(start), ...pool.slice(0, start)];
  return rotated.slice(0, count);
}

/** True when the choice is the correct option of that quiz. */
export function isPracticeCorrect(item: PracticeItem, choiceId: string): boolean {
  return item.quiz.options.some((o) => o.id === choiceId && o.correct);
}

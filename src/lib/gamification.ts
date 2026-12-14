// Gamification rules (MASTER_PROMPT Part 10). Pure, unit-tested. The server recomputes these for every completion.

export const MAX_HEARTS = 5;
export const HEART_REFILL_MS = 30 * 60 * 1000;

export interface HeartState {
  hearts: number;
  heartsRefillAt: number | null; // epoch ms when the next refill tick is due
}

/** One wrong quiz answer costs one heart (floor 0). Starts the refill clock if it was idle. */
export function applyWrongAnswer(state: HeartState, now: number): HeartState {
  const hearts = Math.max(0, state.hearts - 1);
  return { hearts, heartsRefillAt: state.heartsRefillAt ?? now + HEART_REFILL_MS };
}

/** +1 heart per full 30 minutes since the refill clock started, capped at 5, carrying the remainder. */
export function refillHearts(state: HeartState, now: number): HeartState {
  if (state.heartsRefillAt === null || state.hearts >= MAX_HEARTS) {
    return {
      hearts: Math.min(state.hearts, MAX_HEARTS),
      heartsRefillAt: state.hearts >= MAX_HEARTS ? null : state.heartsRefillAt,
    };
  }
  const elapsed = now - state.heartsRefillAt;
  if (elapsed < 0) return state;
  const ticks = 1 + Math.floor(elapsed / HEART_REFILL_MS);
  const hearts = Math.min(MAX_HEARTS, state.hearts + ticks);
  if (hearts >= MAX_HEARTS) return { hearts, heartsRefillAt: null };
  return { hearts, heartsRefillAt: state.heartsRefillAt + ticks * HEART_REFILL_MS };
}

export interface CompletionInput {
  correctFirstTry: number;
  totalQuizzes: number;
  isFirstCompletion: boolean;
}

/** Completing a learning path pays this once (ADR-055). complete_lesson_atomic pays the same amount on the server. */
export const PATH_COMPLETION_KIWIS = 50;

/**
 * The path bonus, paid only by the completion that finishes a path: it must be the first completion of this
 * lesson, and every other lesson on the path must already be completed.
 */
export function pathCompletionBonus({
  isFirstCompletion,
  lessonId,
  pathLessonIds,
  isCompleted,
}: {
  isFirstCompletion: boolean;
  lessonId: string;
  pathLessonIds: readonly string[];
  isCompleted: (lessonId: string) => boolean;
}): number {
  if (!isFirstCompletion || pathLessonIds.length === 0 || !pathLessonIds.includes(lessonId)) return 0;
  const finishesPath = pathLessonIds.every((id) => id === lessonId || isCompleted(id));
  return finishesPath ? PATH_COMPLETION_KIWIS : 0;
}

export interface CompletionReward {
  kiwis: number;
  xp: number;
}

/**
 * +5 kiwis per correct first-try answer, +10 for completing, +5 for a perfect lesson.
 * Repeat completions award no kiwis, only +2 xp.
 */
export function awardForLessonCompletion({
  correctFirstTry,
  totalQuizzes,
  isFirstCompletion,
}: CompletionInput): CompletionReward {
  if (!isFirstCompletion) return { kiwis: 0, xp: 2 };
  const perfect = totalQuizzes > 0 && correctFirstTry === totalQuizzes;
  const kiwis = correctFirstTry * 5 + 10 + (perfect ? 5 : 0);
  return { kiwis, xp: kiwis };
}

export interface StreakState {
  count: number;
  best: number;
  freezes: number;
  lastActiveDay: string | null; // IST day key, yyyy-mm-dd
}

function dayDiff(a: string, b: string): number {
  return Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86_400_000);
}

/** Streak rules for one IST day: same day no-op, next day +1, a single missed day uses a freeze, otherwise reset to 1. */
export function touchStreak(state: StreakState, todayIst: string): StreakState {
  if (state.lastActiveDay === todayIst) return state;
  let count: number;
  let freezes = state.freezes;
  if (state.lastActiveDay === null) {
    count = 1;
  } else {
    const gap = dayDiff(state.lastActiveDay, todayIst);
    // A stored day after today (a clock that moved back) must not break the streak. The server keeps it too.
    if (gap < 0) return state;
    if (gap === 1) count = state.count + 1;
    else if (gap === 2 && freezes > 0) {
      freezes -= 1;
      count = state.count + 1;
    } else count = 1;
  }
  return { count, best: Math.max(state.best, count), freezes, lastActiveDay: todayIst };
}

/** Practice to refill: a review of up to three questions from completed lessons. Each correct answer gives one heart. */
export const PRACTICE_QUESTIONS = 3;

/** Adds one heart per correct practice answer, after the refill rule has run. Capped at 5. */
export function applyPracticeCorrect(state: HeartState, correct: number, now: number): HeartState {
  const refilled = refillHearts(state, now);
  const hearts = Math.min(MAX_HEARTS, refilled.hearts + Math.max(0, correct));
  if (hearts >= MAX_HEARTS) return { hearts, heartsRefillAt: null };
  return { hearts, heartsRefillAt: refilled.heartsRefillAt ?? now + HEART_REFILL_MS };
}

/** Kiwi shop: a streak freeze costs 100 kiwis. Kiwis are cosmetic and never buy anything financial. */
export const STREAK_FREEZE_PRICE = 100;

/** Returns the new balances, or null when the learner cannot afford it. */
export function buyStreakFreeze(state: {
  kiwis: number;
  freezes: number;
}): { kiwis: number; freezes: number } | null {
  if (state.kiwis < STREAK_FREEZE_PRICE) return null;
  return { kiwis: state.kiwis - STREAK_FREEZE_PRICE, freezes: state.freezes + 1 };
}

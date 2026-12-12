import { connection, NextResponse } from "next/server";
import { z } from "zod";

import { LESSONS, PATH_LESSONS, pathComplete } from "@/content/lessons";
import type { LessonCard } from "@/content/schema";
import {
  applyWrongAnswer,
  awardForLessonCompletion,
  refillHearts,
  touchStreak,
  type HeartState,
} from "@/lib/gamification";
import { istDayKey } from "@/lib/ist";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

// The client may only send what the learner chose. Correctness, rewards, hearts and streaks are computed here.
const bodySchema = z.object({
  lessonId: z.string().min(1).max(64),
  attempts: z
    .array(z.object({ questionId: z.string().min(1).max(64), choiceId: z.string().min(1).max(64) }))
    .max(200),
});

function json(status: number, code: string | null, body: Record<string, unknown>) {
  return NextResponse.json(code ? { error: { code, message: body.message } } : body, { status });
}

/** Completes a lesson for the signed-in user. Idempotent for kiwis: only the first completion pays out. */
export async function POST(request: Request) {
  await connection();

  const supabase = await createSupabaseServerClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return json(401, "unauthenticated", { message: "Sign in anonymously first." });

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return json(400, "invalid_body", { message: "Check the lesson payload." });

  const lesson = LESSONS[parsed.data.lessonId];
  if (!lesson) return json(404, "unknown_lesson", { message: "No such lesson." });

  // Index the lesson's quizzes by id, and mark the correct choice for each.
  const quizzes = new Map(
    lesson.cards
      .filter((c): c is Extract<LessonCard, { type: "quiz" }> => c.type === "quiz")
      .map((q) => [q.id, q] as const),
  );

  const attempts = parsed.data.attempts;
  for (const a of attempts) {
    const quiz = quizzes.get(a.questionId);
    if (!quiz || !quiz.options.some((o) => o.id === a.choiceId)) {
      return json(400, "invalid_attempt", { message: "An answer does not match this lesson." });
    }
  }

  // First try per question decides the score. Every wrong attempt costs a heart.
  const firstTry = new Map<string, boolean>();
  let wrongs = 0;
  for (const a of attempts) {
    const correct =
      quizzes.get(a.questionId)?.options.find((o) => o.id === a.choiceId)?.correct === true;
    if (!firstTry.has(a.questionId)) firstTry.set(a.questionId, correct);
    if (!correct) wrongs += 1;
  }
  const totalQuizzes = quizzes.size;
  const correctFirstTry = [...firstTry.values()].filter(Boolean).length;
  const scorePercent =
    totalQuizzes === 0 ? 100 : Math.round((correctFirstTry / totalQuizzes) * 100);

  const userId = auth.user.id;
  const admin = createSupabaseAdminClient();
  const now = Date.now();

  const [{ data: stats }, { data: existing }] = await Promise.all([
    admin
      .from("user_stats")
      .select(
        "kiwis, xp, hearts, hearts_refill_at, streak_count, streak_best, streak_freezes, last_active_on",
      )
      .eq("user_id", userId)
      .single(),
    admin
      .from("lesson_progress")
      .select("status")
      .eq("user_id", userId)
      .eq("lesson_id", lesson.id)
      .maybeSingle(),
  ]);
  if (!stats) return json(503, "db_error", { message: "Could not load your stats. Try again." });

  const isFirstCompletion = existing?.status !== "completed";
  const reward = awardForLessonCompletion({ correctFirstTry, totalQuizzes, isFirstCompletion });

  // Hearts: apply the refill rule first, then one loss per wrong attempt.
  let heart: HeartState = refillHearts(
    {
      hearts: stats.hearts,
      heartsRefillAt: stats.hearts_refill_at ? Date.parse(stats.hearts_refill_at) : null,
    },
    now,
  );
  for (let i = 0; i < wrongs; i += 1) heart = applyWrongAnswer(heart, now);

  // Streak: one IST day with a completed lesson counts as activity.
  const streak = touchStreak(
    {
      count: stats.streak_count,
      best: stats.streak_best,
      freezes: stats.streak_freezes,
      lastActiveDay: stats.last_active_on,
    },
    istDayKey(new Date(now)),
  );

  const { error: statsError } = await admin
    .from("user_stats")
    .update({
      kiwis: stats.kiwis + reward.kiwis,
      xp: stats.xp + reward.xp,
      hearts: heart.hearts,
      hearts_refill_at:
        heart.heartsRefillAt === null ? null : new Date(heart.heartsRefillAt).toISOString(),
      streak_count: streak.count,
      streak_best: streak.best,
      streak_freezes: streak.freezes,
      last_active_on: streak.lastActiveDay,
    })
    .eq("user_id", userId);
  if (statsError) {
    console.error("lessons/complete: stats update failed", statsError.message);
    return json(503, "db_error", { message: "Could not save. Try again." });
  }

  const { data: prior } = await admin
    .from("lesson_progress")
    .select("best_score, attempts, kiwis_earned, completed_at")
    .eq("user_id", userId)
    .eq("lesson_id", lesson.id)
    .maybeSingle();
  const bestScore = Math.max(Number(prior?.best_score ?? 0), scorePercent);

  const { error: progressError } = await admin.from("lesson_progress").upsert(
    {
      user_id: userId,
      lesson_id: lesson.id,
      status: "completed",
      best_score: bestScore,
      attempts: (prior?.attempts ?? 0) + 1,
      kiwis_earned: (prior?.kiwis_earned ?? 0) + reward.kiwis,
      completed_at: prior?.completed_at ?? new Date(now).toISOString(),
    },
    { onConflict: "user_id,lesson_id" },
  );
  if (progressError) {
    console.error("lessons/complete: progress write failed", progressError.message);
    return json(503, "db_error", { message: "Could not save. Try again." });
  }

  if (attempts.length > 0) {
    await admin.from("quiz_answers").insert(
      attempts.map((a) => ({
        user_id: userId,
        lesson_id: lesson.id,
        question_id: a.questionId,
        choice_id: a.choiceId,
        is_correct:
          quizzes.get(a.questionId)?.options.find((o) => o.id === a.choiceId)?.correct ?? null,
      })),
    );
  }

  // Path completion is written by the server only, because the engine's "qualified" count depends on it.
  const { data: done } = await admin
    .from("lesson_progress")
    .select("lesson_id")
    .eq("user_id", userId)
    .eq("status", "completed");
  const completed = new Set((done ?? []).map((r) => r.lesson_id));
  if (
    lesson.pathId in PATH_LESSONS &&
    pathComplete(lesson.pathId, completed) &&
    isFirstCompletion
  ) {
    await admin
      .from("events")
      .insert({ user_id: userId, name: "path_completed", props: { path_id: lesson.pathId } });
  }

  return NextResponse.json({
    stats: {
      kiwis: stats.kiwis + reward.kiwis,
      hearts: heart.hearts,
      xp: stats.xp + reward.xp,
      streak: { count: streak.count, best: streak.best, freezes: streak.freezes, lastActiveDay: streak.lastActiveDay },
    },
    progress: { lessonId: lesson.id, bestScore, completed: true },
    awarded: reward,
    accuracy: scorePercent,
  });
}

import { connection, NextResponse } from "next/server";
import { z } from "zod";

import { LESSONS } from "@/content/lessons";
import type { LessonCard } from "@/content/schema";
import { applyPracticeCorrect, PRACTICE_QUESTIONS, type HeartState } from "@/lib/gamification";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

// Practice answers are checked here against the lesson content. The client only sends what was chosen.
const bodySchema = z.object({
  answers: z
    .array(
      z.object({
        lessonId: z.string().min(1).max(64),
        questionId: z.string().min(1).max(64),
        choiceId: z.string().min(1).max(64),
      }),
    )
    .min(1)
    .max(PRACTICE_QUESTIONS),
});

function json(status: number, code: string | null, message: string) {
  return NextResponse.json(code ? { error: { code, message } } : { message }, { status });
}

/** Practice to refill: one heart per correct answer on up to three questions from completed lessons. */
export async function POST(request: Request) {
  await connection();

  const supabase = await createSupabaseServerClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return json(401, "unauthenticated", "Sign in anonymously first.");

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return json(400, "invalid_body", "Check the practice answers.");

  const answers = parsed.data.answers;
  if (new Set(answers.map((a) => a.questionId)).size !== answers.length) {
    return json(400, "invalid_body", "Each question can be practised once per session.");
  }

  // Every answer must point at a real quiz in a real lesson.
  const quizzes = new Map<string, { lessonId: string; correct: string | null }>();
  for (const answer of answers) {
    const lesson = LESSONS[answer.lessonId];
    const quiz = lesson?.cards.find(
      (c): c is Extract<LessonCard, { type: "quiz" }> =>
        c.type === "quiz" && c.id === answer.questionId,
    );
    if (!quiz) return json(400, "invalid_attempt", "An answer does not match a lesson question.");
    quizzes.set(answer.questionId, {
      lessonId: answer.lessonId,
      correct: quiz.options.find((o) => o.correct)?.id ?? null,
    });
  }

  const userId = auth.user.id;
  const admin = createSupabaseAdminClient();
  const now = Date.now();

  // Only lessons the learner has completed may be practised.
  const lessonIds = [...new Set(answers.map((a) => a.lessonId))];
  const { data: done } = await admin
    .from("lesson_progress")
    .select("lesson_id")
    .eq("user_id", userId)
    .eq("status", "completed")
    .in("lesson_id", lessonIds);
  const completed = new Set((done ?? []).map((r) => r.lesson_id));
  if (answers.some((a) => !completed.has(a.lessonId))) {
    return json(403, "not_completed", "Finish the lesson before you practise its questions.");
  }

  const correct = answers.filter((a) => quizzes.get(a.questionId)?.correct === a.choiceId).length;

  const { data: stats } = await admin
    .from("user_stats")
    .select("kiwis, hearts, hearts_refill_at")
    .eq("user_id", userId)
    .single();
  if (!stats) return json(503, "db_error", "Could not load your stats. Try again.");

  const heart: HeartState = applyPracticeCorrect(
    {
      hearts: stats.hearts,
      heartsRefillAt: stats.hearts_refill_at ? Date.parse(stats.hearts_refill_at) : null,
    },
    correct,
    now,
  );

  const { error } = await admin
    .from("user_stats")
    .update({
      hearts: heart.hearts,
      hearts_refill_at:
        heart.heartsRefillAt === null ? null : new Date(heart.heartsRefillAt).toISOString(),
    })
    .eq("user_id", userId);
  if (error) {
    console.error("hearts/practice: stats update failed", error.message);
    return json(503, "db_error", "Could not save. Try again.");
  }

  return NextResponse.json({
    stats: { kiwis: stats.kiwis, hearts: heart.hearts },
    correct,
    total: answers.length,
  });
}

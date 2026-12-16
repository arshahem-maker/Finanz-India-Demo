import { currentStats } from "@/lib/server/current-stats";
import { connection, NextResponse } from "next/server";
import { z } from "zod";

import { LESSONS, PATH_LESSONS } from "@/content/lessons";
import type { LessonCard } from "@/content/schema";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

// The client may only send what the learner chose. Correctness, rewards, hearts and streaks are computed here.
const bodySchema = z.object({
  lessonId: z.string().min(1).max(64),
  operationId: z.uuid(),
  expectedUserId: z.uuid(),
  polls: z
    .array(z.object({ id: z.string().min(1).max(64), optionId: z.string().min(1).max(64) }))
    .max(10)
    .default([]),
  checklists: z
    .array(
      z.object({
        id: z.string().min(1).max(64),
        version: z.literal(1),
        items: z
          .array(
            z.object({
              id: z.string().min(1).max(64),
              status: z.enum(["reviewed", "skipped", "not_applicable"]),
            }),
          )
          .max(8),
      }),
    )
    .max(10)
    .default([]),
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
  if (parsed.data.expectedUserId !== auth.user.id)
    return json(409, "session_changed", {
      message: "The session changed. Your lesson remains saved on this device.",
    });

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
  if ([...quizzes.keys()].some((id) => !attempts.some((attempt) => attempt.questionId === id))) {
    return json(400, "incomplete_assessment", {
      message: "Answer each question before finishing.",
    });
  }
  const required = lesson.cards.filter(
    (card): card is Extract<LessonCard, { type: "checklist" }> => card.type === "checklist",
  );
  const requiredPolls = lesson.cards.filter(
    (card): card is Extract<LessonCard, { type: "poll" }> => card.type === "poll",
  );
  if (
    parsed.data.polls.length !== requiredPolls.length ||
    requiredPolls.some((card) => {
      const matches = parsed.data.polls.filter((entry) => entry.id === card.id);
      return (
        matches.length !== 1 || !card.options.some((option) => option.id === matches[0].optionId)
      );
    })
  )
    return json(400, "incomplete_poll", {
      message: "Choose an answer for each question before finishing.",
    });
  const submitted = parsed.data.checklists;
  if (
    submitted.length !== required.length ||
    required.some((card) => {
      const matches = submitted.filter((entry) => entry.id === card.id);
      const items = matches[0]?.items ?? [];
      return (
        matches.length !== 1 ||
        items.length !== card.items.length ||
        new Set(items.map((item) => item.id)).size !== card.items.length ||
        card.items.some((item) => !items.some((entry) => entry.id === item.id))
      );
    })
  )
    return json(400, "incomplete_checklist", {
      message: "Review or skip each preparation item before finishing.",
    });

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
    totalQuizzes === 0 ? null : Math.round((correctFirstTry / totalQuizzes) * 100);

  const admin = createSupabaseAdminClient();
  const { data, error } = await admin.rpc("complete_lesson_atomic", {
    p_user: auth.user.id,
    p_operation: parsed.data.operationId,
    p_lesson: lesson.id,
    p_path: lesson.pathId,
    p_path_lessons: PATH_LESSONS[lesson.pathId] ?? [],
    p_score: scorePercent,
    p_correct: correctFirstTry,
    p_total: totalQuizzes,
    p_wrong: wrongs,
    p_answers: attempts.map((a) => ({
      ...a,
      correct:
        quizzes.get(a.questionId)?.options.find((o) => o.id === a.choiceId)?.correct === true,
    })),
    p_checklists: submitted,
    p_polls: parsed.data.polls,
  });
  if (error?.message.includes("operation payload mismatch"))
    return json(422, "payload_mismatch", {
      message: "This operation already has different answers.",
    });
  if (error || !data || typeof data !== "object" || Array.isArray(data)) {
    console.error("lessons/complete: atomic write failed", error?.message);
    return json(503, "db_error", { message: "Could not save. Try again." });
  }
  const stats = await currentStats(admin, auth.user.id);
  if (!stats)
    return json(503, "stats_unavailable", { message: "We could not confirm your balance yet." });
  return NextResponse.json({ ...data, stats });
}

import { NextResponse } from "next/server";

import { readAllPages } from "@/lib/server/paged";
import { adminClient, sessionUserId } from "@/lib/server/session";

const failure = () =>
  NextResponse.json(
    { error: { code: "export_failed", message: "Could not build your export" } },
    { status: 500 },
  );

/**
 * GET /api/me/export: everything the service holds about the signed-in visitor, as a JSON download (DPDP).
 * Every list is read page by page in a stable order, so a large history is never cut short by the API row cap.
 * If any page fails, the whole export fails. A partial file is never presented as complete.
 */
export async function GET() {
  const userId = await sessionUserId();
  if (!userId) {
    return NextResponse.json(
      { error: { code: "unauthorised", message: "Sign in first" } },
      { status: 401 },
    );
  }
  const db = adminClient();

  const profile = await db.from("profiles").select("*").eq("id", userId).maybeSingle();
  const stats = await db.from("user_stats").select("*").eq("user_id", userId).maybeSingle();
  if (profile.error || stats.error) return failure();

  const progress = await readAllPages((from, to) =>
    db.from("lesson_progress").select("*").eq("user_id", userId).order("lesson_id").range(from, to),
  );
  const answers = await readAllPages((from, to) =>
    db
      .from("quiz_answers")
      .select("lesson_id, question_id, choice_id, is_correct, created_at")
      .eq("user_id", userId)
      .order("id")
      .range(from, to),
  );
  const consents = await readAllPages((from, to) =>
    db.from("consents").select("*").eq("user_id", userId).order("id").range(from, to),
  );
  const leads = await readAllPages((from, to) =>
    db
      .from("leads")
      .select("id, ref_code, status, partner_id, offer_id, shared_fields, created_at")
      .eq("user_id", userId)
      .order("id")
      .range(from, to),
  );
  const nudges = await readAllPages((from, to) =>
    db.from("nudges").select("*").eq("user_id", userId).order("id").range(from, to),
  );
  const events = await readAllPages((from, to) =>
    db
      .from("events")
      .select("name, props, created_at")
      .eq("user_id", userId)
      .order("id")
      .range(from, to),
  );
  const checklists = await readAllPages((from, to) =>
    db
      .from("lesson_checklist_items")
      .select("lesson_id, checklist_id, content_version, item_id, status, updated_at")
      .eq("user_id", userId)
      .order("lesson_id")
      .order("checklist_id")
      .order("content_version")
      .order("item_id")
      .range(from, to),
  );
  const completionOperations = await readAllPages((from, to) =>
    db
      .from("lesson_completion_operations")
      .select("operation_id, request, created_at")
      .eq("user_id", userId)
      .order("operation_id")
      .range(from, to),
  );
  const practiceOperations = await readAllPages((from, to) =>
    db
      .from("practice_operations")
      .select("operation_id, request, created_at")
      .eq("user_id", userId)
      .order("operation_id")
      .range(from, to),
  );
  const exerciseOperations = await readAllPages((from, to) =>
    db
      .from("exercise_operations")
      .select("operation_id, exercise_id, created_at")
      .eq("user_id", userId)
      .order("operation_id")
      .range(from, to),
  );
  const aiUsage = await readAllPages((from, to) =>
    db.from("ai_usage").select("day, count").eq("user_id", userId).order("day").range(from, to),
  );
  const onboardingOperations = await readAllPages((from, to) =>
    db
      .from("onboarding_operations")
      .select("action_id, request, created_at")
      .eq("user_id", userId)
      .order("action_id")
      .range(from, to),
  );

  const purchases = await readAllPages((from, to) =>
    db
      .from("shop_purchases")
      .select("item_id, kiwis_spent, bought_at")
      .eq("user_id", userId)
      .order("item_id")
      .range(from, to),
  );
  const claims = await readAllPages((from, to) =>
    db
      .from("path_reward_claims")
      .select("path_id, lesson_id, kiwis, source, claimed_at")
      .eq("user_id", userId)
      .order("path_id")
      .range(from, to),
  );
  const readers = {
    purchases,
    claims,
    progress,
    answers,
    consents,
    leads,
    nudges,
    events,
    checklists,
    completionOperations,
    practiceOperations,
    exerciseOperations,
    aiUsage,
    onboardingOperations,
  };
  if (Object.values(readers).some((reader) => reader.error)) {
    console.error(
      "Export read failed",
      Object.entries(readers)
        .filter(([, reader]) => reader.error)
        .map(([name]) => name)
        .join(","),
    );
    return failure();
  }

  // Lead events belong to the learner's leads, so they are read by lead id, in pages, in a stable order.
  const leadIds = leads.rows.map((lead) => lead.id);
  const leadEvents = leadIds.length
    ? await readAllPages((from, to) =>
        db
          .from("lead_events")
          .select("lead_id, from_status, to_status, source, created_at")
          .in("lead_id", leadIds)
          .order("id")
          .range(from, to),
      )
    : { rows: [], error: null };
  if (leadEvents.error) return failure();

  const body = {
    exported_at: new Date().toISOString(),
    profile: profile.data,
    stats: stats.data,
    shop_purchases: purchases.rows,
    path_reward_claims: claims.rows,
    lesson_progress: progress.rows,
    quiz_answers: answers.rows,
    checklist_items: checklists.rows,
    lesson_completion_operations: completionOperations.rows,
    practice_operations: practiceOperations.rows,
    exercise_operations: exerciseOperations.rows,
    ai_usage: aiUsage.rows,
    onboarding_operations: onboardingOperations.rows,
    consents: consents.rows,
    leads: leads.rows,
    lead_events: leadEvents.rows,
    nudges: nudges.rows,
    events: events.rows,
  };
  return new NextResponse(JSON.stringify(body, null, 2), {
    headers: {
      "content-type": "application/json",
      "content-disposition": 'attachment; filename="finanz-my-data.json"',
      "cache-control": "no-store",
    },
  });
}

import { NextResponse } from "next/server";

import { adminClient, sessionUserId } from "@/lib/server/session";

/** GET /api/me/export: everything the service holds about the signed-in visitor, as a JSON download (DPDP). */
export async function GET() {
  const userId = await sessionUserId();
  if (!userId) {
    return NextResponse.json({ error: { code: "unauthorised", message: "Sign in first" } }, { status: 401 });
  }
  const db = adminClient();

  const [profile, stats, progress, answers, consents, leads, nudges, events, checklists, completionOperations, practiceOperations, exerciseOperations, aiUsage, onboardingOperations] = await Promise.all([
    db.from("profiles").select("*").eq("id", userId).maybeSingle(),
    db.from("user_stats").select("*").eq("user_id", userId).maybeSingle(),
    db.from("lesson_progress").select("*").eq("user_id", userId),
    db.from("quiz_answers").select("lesson_id, question_id, choice_id, is_correct, created_at").eq("user_id", userId),
    db.from("consents").select("*").eq("user_id", userId),
    db.from("leads").select("id, ref_code, status, partner_id, offer_id, shared_fields, created_at").eq("user_id", userId),
    db.from("nudges").select("*").eq("user_id", userId),
    db.from("events").select("name, props, created_at").eq("user_id", userId),
    db.from("lesson_checklist_items").select("lesson_id, checklist_id, content_version, item_id, status, updated_at").eq("user_id", userId),
    db.from("lesson_completion_operations").select("operation_id, request, created_at").eq("user_id", userId),
    db.from("practice_operations").select("operation_id, request, created_at").eq("user_id", userId),
    db.from("exercise_operations").select("operation_id, exercise_id, created_at").eq("user_id", userId),
    db.from("ai_usage").select("day, count").eq("user_id", userId),
    db.from("onboarding_operations").select("action_id, request, created_at").eq("user_id", userId),
  ]);

  const failed = [profile, stats, progress, answers, consents, leads, nudges, events, checklists, completionOperations, practiceOperations, exerciseOperations, aiUsage, onboardingOperations].find((r) => r.error);
  if (failed?.error) {
    console.error("Export read failed:", failed.error.message);
    return NextResponse.json({ error: { code: "export_failed", message: "Could not build your export" } }, { status: 500 });
  }

  const leadIds = (leads.data ?? []).map((l) => l.id);
  const leadEvents = leadIds.length
    ? await db.from("lead_events").select("lead_id, from_status, to_status, source, created_at").in("lead_id", leadIds)
    : { data: [], error: null };
  if (leadEvents.error) {
    return NextResponse.json({ error: { code: "export_failed", message: "Could not build your export" } }, { status: 500 });
  }

  const body = {
    exported_at: new Date().toISOString(),
    profile: profile.data,
    stats: stats.data,
    lesson_progress: progress.data,
    quiz_answers: answers.data,
    checklist_items: checklists.data,
    lesson_completion_operations: completionOperations.data,
    practice_operations: practiceOperations.data,
    exercise_operations: exerciseOperations.data,
    ai_usage: aiUsage.data,
    onboarding_operations: onboardingOperations.data,
    consents: consents.data,
    leads: leads.data,
    lead_events: leadEvents.data,
    nudges: nudges.data,
    events: events.data,
  };
  return new NextResponse(JSON.stringify(body, null, 2), {
    headers: {
      "content-type": "application/json",
      "content-disposition": 'attachment; filename="finanz-my-data.json"',
      "cache-control": "no-store",
    },
  });
}

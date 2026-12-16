import { currentStats } from "@/lib/server/current-stats";
import { connection, NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { syncBodySchema } from "@/lib/sync-schema";

export async function POST(request: Request) {
  await connection();
  const { data: auth } = await (await createSupabaseServerClient()).auth.getUser();
  if (!auth.user)
    return NextResponse.json(
      { error: { code: "unauthenticated", message: "Sign in first." } },
      { status: 401 },
    );
  const parsed = syncBodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { error: { code: "invalid_body", message: "Check the sync payload." } },
      { status: 400 },
    );
  if (parsed.data.actions.some((action) => action.ownerId !== auth.user!.id))
    return NextResponse.json(
      {
        error: {
          code: "session_changed",
          message: "The session changed. Your progress stays on this device.",
        },
      },
      { status: 409 },
    );
  const admin = createSupabaseAdminClient();
  for (const action of parsed.data.actions) {
    const result = await admin.rpc("complete_onboarding_atomic", {
      p_user: auth.user.id,
      p_action: action.id,
      p_answers: action.answers,
    });
    if (result.error?.message.includes("action payload mismatch"))
      return NextResponse.json({ error: { code: "payload_mismatch" } }, { status: 422 });
    if (result.error || !result.data)
      return NextResponse.json(
        { error: { code: "db_error", message: "Could not save. We will retry." } },
        { status: 503 },
      );
  }
  const stats = await currentStats(admin, auth.user.id);
  if (!stats) return NextResponse.json({ error: { code: "stats_unavailable" } }, { status: 503 });
  return NextResponse.json({ stats });
}

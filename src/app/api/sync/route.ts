import { connection, NextResponse } from "next/server";

import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { syncBodySchema } from "@/lib/sync-schema";

const WELCOME_KIWIS = 20;

/**
 * Applies queued client actions for the signed-in anonymous user. The user id comes from the
 * verified session, never from the body. Welcome kiwis are awarded once, on the first onboarding.
 */
export async function POST(request: Request) {
  await connection();

  const supabase = await createSupabaseServerClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) {
    return NextResponse.json(
      { error: { code: "unauthenticated", message: "Sign in anonymously first." } },
      { status: 401 },
    );
  }

  const parsed = syncBodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: { code: "invalid_body", message: "Check the sync payload." } },
      { status: 400 },
    );
  }

  const userId = auth.user.id;
  const admin = createSupabaseAdminClient();

  for (const action of parsed.data.actions) {
    const a = action.answers;
    const { data: current, error: readError } = await admin
      .from("profiles")
      .select("onboarded_at")
      .eq("id", userId)
      .single();
    if (readError) {
      console.error("sync: profile read failed", readError.message);
      return NextResponse.json(
        { error: { code: "db_error", message: "Could not save. We will retry." } },
        { status: 503 },
      );
    }

    const firstTime = current.onboarded_at === null;
    const { error: profileError } = await admin
      .from("profiles")
      .update({
        stage: a.stage ?? null,
        goal: a.goal ?? null,
        income_band: a.incomeBand ?? null,
        display_name: a.name ?? null,
        payday: a.payday ?? null,
        is_adult: a.isAdult,
        onboarded_at: current.onboarded_at ?? a.onboardedAt,
      })
      .eq("id", userId);
    if (profileError) {
      console.error("sync: profile update failed", profileError.message);
      return NextResponse.json(
        { error: { code: "db_error", message: "Could not save. We will retry." } },
        { status: 503 },
      );
    }

    if (firstTime) {
      const { data: stats } = await admin
        .from("user_stats")
        .select("kiwis")
        .eq("user_id", userId)
        .single();
      await admin
        .from("user_stats")
        .update({ kiwis: (stats?.kiwis ?? 0) + WELCOME_KIWIS })
        .eq("user_id", userId);
    }
  }

  const { data: stats } = await admin
    .from("user_stats")
    .select("kiwis, hearts")
    .eq("user_id", userId)
    .single();
  return NextResponse.json({
    stats: { kiwis: stats?.kiwis ?? 0, hearts: stats?.hearts ?? 5 },
  });
}

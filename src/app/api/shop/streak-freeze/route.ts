import { connection, NextResponse } from "next/server";

import { buyStreakFreeze } from "@/lib/gamification";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/** Buys one streak freeze for 100 kiwis. The balance check and the spend are one conditional update. */
export async function POST() {
  await connection();

  const supabase = await createSupabaseServerClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) {
    return NextResponse.json(
      { error: { code: "unauthenticated", message: "Sign in anonymously first." } },
      { status: 401 },
    );
  }

  const admin = createSupabaseAdminClient();
  const { data: stats } = await admin
    .from("user_stats")
    .select("kiwis, streak_freezes, streak_count, streak_best, last_active_on")
    .eq("user_id", auth.user.id)
    .single();
  if (!stats) {
    return NextResponse.json(
      { error: { code: "db_error", message: "Could not load your stats. Try again." } },
      { status: 503 },
    );
  }

  const next = buyStreakFreeze({ kiwis: stats.kiwis, freezes: stats.streak_freezes });
  if (!next) {
    return NextResponse.json(
      { error: { code: "insufficient_kiwis", message: "You need 100 kiwis for a streak freeze." } },
      { status: 402 },
    );
  }

  // Conditional on the balance we read, so two purchases cannot spend the same kiwis.
  const { data: updated, error } = await admin
    .from("user_stats")
    .update({ kiwis: next.kiwis, streak_freezes: next.freezes })
    .eq("user_id", auth.user.id)
    .eq("kiwis", stats.kiwis)
    .select("kiwis")
    .maybeSingle();
  if (error || !updated) {
    return NextResponse.json(
      { error: { code: "db_error", message: "Could not save. Try again." } },
      { status: 503 },
    );
  }

  return NextResponse.json({
    stats: {
      kiwis: next.kiwis,
      streak: {
        count: stats.streak_count,
        best: stats.streak_best,
        freezes: next.freezes,
        lastActiveDay: stats.last_active_on,
      },
    },
  });
}

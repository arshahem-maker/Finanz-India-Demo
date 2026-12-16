import type { createSupabaseAdminClient } from "@/lib/supabase/admin";

// An idempotent retry returns the original receipt, including the then-current balance.
// Purchases and other lessons can have committed since that receipt was issued.
export async function currentStats(
  admin: ReturnType<typeof createSupabaseAdminClient>,
  owner: string,
) {
  const { data, error } = await admin
    .from("user_stats")
    .select("kiwis, hearts, xp, streak_count, streak_best, streak_freezes, last_active_on")
    .eq("user_id", owner)
    .single();
  if (error || !data) return null;
  return {
    kiwis: data.kiwis,
    hearts: data.hearts,
    xp: data.xp,
    streak: {
      count: data.streak_count,
      best: data.streak_best,
      freezes: data.streak_freezes,
      lastActiveDay: data.last_active_on,
    },
  };
}

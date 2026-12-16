import { connection, NextResponse } from "next/server";

import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { SHOP_ITEM_IDS } from "@/lib/shop";

/** The learner's kiwi balance and the shop items they own. Server-authoritative in cloud mode. */
export async function GET() {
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
  const [{ data: stats }, { data: owned }] = await Promise.all([
    admin.from("user_stats").select("kiwis").eq("user_id", auth.user.id).single(),
    admin.from("shop_purchases").select("item_id").eq("user_id", auth.user.id),
  ]);
  if (!stats || !owned) {
    return NextResponse.json(
      { error: { code: "db_error", message: "Could not load your stats." } },
      { status: 503 },
    );
  }
  return NextResponse.json({
    kiwis: stats.kiwis,
    owned: owned.map((r) => r.item_id).filter((id) => (SHOP_ITEM_IDS as string[]).includes(id)),
  });
}

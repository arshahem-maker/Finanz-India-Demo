import { connection, NextResponse } from "next/server";
import { z } from "zod";

import { buyShopItem, isShopItemId, SHOP_ITEMS } from "@/lib/shop";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const bodySchema = z.object({ item: z.string().min(1).max(40) });

function fail(status: number, code: string, message: string) {
  return NextResponse.json({ error: { code, message } }, { status });
}

/**
 * Buys one cosmetic shop item. The ownership row is written first (its primary key stops a double purchase),
 * then the kiwi balance is spent with a conditional update. If the spend fails, the ownership row is removed.
 */
export async function POST(request: Request) {
  await connection();

  const supabase = await createSupabaseServerClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return fail(401, "unauthenticated", "Sign in anonymously first.");

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success || !isShopItemId(parsed.data.item)) return fail(400, "invalid_item", "That item is not in the shop.");
  const item = parsed.data.item;

  const userId = auth.user.id;
  const admin = createSupabaseAdminClient();
  const [{ data: stats }, { data: owned }] = await Promise.all([
    admin.from("user_stats").select("kiwis").eq("user_id", userId).single(),
    admin.from("shop_purchases").select("item_id").eq("user_id", userId),
  ]);
  if (!stats) return fail(503, "db_error", "Could not load your stats. Try again.");

  const ownedIds = (owned ?? []).map((r) => r.item_id);
  const next = buyShopItem({ kiwis: stats.kiwis, owned: ownedIds }, item);
  if (!next) {
    if (ownedIds.includes(item)) return fail(409, "already_owned", "You already have this.");
    return fail(402, "insufficient_kiwis", `You need ${SHOP_ITEMS[item].price} kiwis for this.`);
  }

  const { error: insertError } = await admin
    .from("shop_purchases")
    .insert({ user_id: userId, item_id: item, kiwis_spent: SHOP_ITEMS[item].price });
  if (insertError) return fail(409, "already_owned", "You already have this.");

  const { data: spent, error: spendError } = await admin
    .from("user_stats")
    .update({ kiwis: next.kiwis })
    .eq("user_id", userId)
    .eq("kiwis", stats.kiwis)
    .select("kiwis")
    .maybeSingle();
  if (spendError || !spent) {
    await admin.from("shop_purchases").delete().eq("user_id", userId).eq("item_id", item);
    return fail(503, "db_error", "Could not save. Try again.");
  }

  return NextResponse.json({ kiwis: next.kiwis, owned: next.owned });
}

import { connection, NextResponse } from "next/server";
import { z } from "zod";

import { buyShopItem, isShopItemId, SHOP_ITEMS } from "@/lib/shop";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const bodySchema = z.object({ item: z.string().min(1).max(40) });

/**
 * Server flag. When "true", the purchase runs in one database transaction (migration 0019, buy_shop_item_atomic).
 * Off by default, so this build keeps the two-step path until the migration is applied to the database.
 */
const ATOMIC_SHOP = process.env.RADAR_ATOMIC_SHOP === "true";

function fail(status: number, code: string, message: string) {
  return NextResponse.json({ error: { code, message } }, { status });
}

function readPurchase(data: unknown): { status: string; kiwis: number } | null {
  if (typeof data !== "object" || data === null) return null;
  const status = "status" in data ? data.status : undefined;
  const kiwis = "kiwis" in data ? data.kiwis : undefined;
  if (typeof status !== "string" || typeof kiwis !== "number") return null;
  return { status, kiwis };
}

/**
 * Buys one cosmetic shop item. The ownership row is written first (its primary key stops a double purchase),
 * then the kiwi balance is spent with a conditional update. If the spend fails, the ownership row is removed.
 * With RADAR_ATOMIC_SHOP=true, both writes happen in one transaction instead, so no compensating delete is needed.
 */
export async function POST(request: Request) {
  await connection();

  const supabase = await createSupabaseServerClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return fail(401, "unauthenticated", "Sign in anonymously first.");

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success || !isShopItemId(parsed.data.item))
    return fail(400, "invalid_item", "That item is not in the shop.");
  const item = parsed.data.item;

  const userId = auth.user.id;
  const admin = createSupabaseAdminClient();

  if (ATOMIC_SHOP) {
    const { data, error } = await admin.rpc("buy_shop_item_atomic", {
      p_user: userId,
      p_item: item,
      p_price: SHOP_ITEMS[item].price,
    });
    const result = error ? null : readPurchase(data);
    if (!result) return fail(503, "db_error", "Could not save. Try again.");
    if (result.status === "already_owned")
      return fail(409, "already_owned", "You already have this.");
    if (result.status === "insufficient_kiwis")
      return fail(402, "insufficient_kiwis", `You need ${SHOP_ITEMS[item].price} kiwis for this.`);
    if (result.status !== "bought") return fail(503, "db_error", "Could not save. Try again.");
    const { data: ownedRows } = await admin
      .from("shop_purchases")
      .select("item_id")
      .eq("user_id", userId);
    return NextResponse.json({
      kiwis: result.kiwis,
      owned: (ownedRows ?? []).map((r) => r.item_id),
    });
  }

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

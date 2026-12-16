import { connection, NextResponse } from "next/server";
import { z } from "zod";

import { isShopItemId, SHOP_ITEMS } from "@/lib/shop";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const bodySchema = z.object({ item: z.string().min(1).max(40) });

// Migration 0019 is installed. A maintenance override must never restore split writes.
const ATOMIC_SHOP = process.env.RADAR_ATOMIC_SHOP !== "false";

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

  if (!ATOMIC_SHOP) return fail(503, "shop_paused", "Purchases are paused.");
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
  const { data: ownedRows, error: ownershipError } = await admin
    .from("shop_purchases")
    .select("item_id")
    .eq("user_id", userId);
  if (ownershipError || !ownedRows)
    return fail(503, "refresh_required", "Purchase recorded. Reload to refresh your items.");
  return NextResponse.json({
    kiwis: result.kiwis,
    owned: (ownedRows ?? []).map((r) => r.item_id),
  });
}

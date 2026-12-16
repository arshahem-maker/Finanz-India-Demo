// @vitest-environment node
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { describe, expect, it } from "vitest";

const read = (file: string) => readFileSync(fileURLToPath(new URL(file, import.meta.url)), "utf8");
const USER = "77777777-7777-4777-8777-777777777777";

async function freshDb(kiwis: number) {
  const db = new PGlite();
  await db.exec(read("./stub.sql"));
  for (const name of [
    "0001_init",
    "0002_engine_functions",
    "0003_seed_demo_partners",
    "0004_harden_trigger_grants",
    "0005_shop_and_engine_daily",
    "0006_restrict_legacy_engine",
    "0007_atomic_lesson_completion",
    "0008_safe_engine",
    "0009_atomic_demo_referrals",
    "0010_conservative_anonymous_retention",
    "0011_atomic_ai_usage",
    "0012_practice_activity",
    "0013_exercise_activity",
    "0014_learning_retention",
    "0015_atomic_onboarding",
    "0016_acquisition_aggregates",
    "0017_path_completion_reward",
    "0018_path_reward_claims",
    "0019_atomic_shop_purchase",
  ]) {
    await db.exec(read(`../migrations/${name}.sql`));
  }
  await db.exec(`insert into auth.users(id, is_anonymous) values ('${USER}', true)`);
  await db.exec(`update public.user_stats set kiwis = ${kiwis} where user_id = '${USER}'`);
  return db;
}

const buy = (db: PGlite, item: string, price: number) =>
  db.query<{ result: { status: string; kiwis: number } }>(
    "select public.buy_shop_item_atomic($1, $2, $3) as result",
    [USER, item, price],
  );

describe("buy_shop_item_atomic", () => {
  it("spends the price and records the item in one step", async () => {
    const db = await freshDb(100);
    try {
      const result = await buy(db, "frame-gold", 40);
      expect(result.rows[0].result).toEqual({ status: "bought", kiwis: 60 });
      const owned = await db.query<{ item_id: string }>(
        "select item_id from public.shop_purchases where user_id = $1",
        [USER],
      );
      expect(owned.rows.map((row) => row.item_id)).toEqual(["frame-gold"]);
    } finally {
      await db.close();
    }
  }, 60000);

  it("refuses an item the balance cannot afford, and writes nothing", async () => {
    const db = await freshDb(30);
    try {
      const result = await buy(db, "frame-gold", 40);
      expect(result.rows[0].result).toEqual({ status: "insufficient_kiwis", kiwis: 30 });
      const owned = await db.query<{ n: number }>(
        "select count(*)::int as n from public.shop_purchases where user_id = $1",
        [USER],
      );
      expect(owned.rows[0].n).toBe(0);
      const stats = await db.query<{ kiwis: number }>(
        "select kiwis from public.user_stats where user_id = $1",
        [USER],
      );
      expect(stats.rows[0].kiwis).toBe(30);
    } finally {
      await db.close();
    }
  }, 60000);

  it("does not charge twice for an item already owned", async () => {
    const db = await freshDb(100);
    try {
      await buy(db, "frame-gold", 40);
      const again = await buy(db, "frame-gold", 40);
      expect(again.rows[0].result).toEqual({ status: "already_owned", kiwis: 60 });
      const stats = await db.query<{ kiwis: number }>(
        "select kiwis from public.user_stats where user_id = $1",
        [USER],
      );
      expect(stats.rows[0].kiwis).toBe(60);
    } finally {
      await db.close();
    }
  }, 60000);

  it("rejects a price that is not a positive whole number", async () => {
    const db = await freshDb(100);
    try {
      await expect(buy(db, "frame-gold", 0)).rejects.toThrow(/invalid price/);
    } finally {
      await db.close();
    }
  }, 60000);

  it("is callable by the service role only", async () => {
    const db = await freshDb(100);
    try {
      await db.exec("set role authenticated");
      await expect(buy(db, "frame-gold", 40)).rejects.toThrow(/permission denied/);
    } finally {
      await db.close();
    }
  }, 60000);
});

// @vitest-environment node
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { expect, it } from "vitest";

const read = (file: string) => readFileSync(fileURLToPath(new URL(file, import.meta.url)), "utf8");
const USER = "22222222-2222-4222-8222-222222222222";

// Historic state: a learner was paid the path bonus twice (the 0017 defect), and another paid once.
// Migration 0018 must keep every event, delete nothing, debit nothing, and record one claim per learner and path.
it("backfills one claim per learner and path from history, keeps all events, and changes no balance", async () => {
  const db = new PGlite();
  try {
    await db.exec(read("./stub.sql"));
    for (const name of [
      "0001_init",
      "0002_engine_functions",
      "0003_seed_demo_partners",
      "0004_harden_trigger_grants",
      "0005_shop_and_engine_daily",
      "0006_restrict_legacy_engine",
      "0007_atomic_lesson_completion",
      "0017_path_completion_reward",
    ]) {
      await db.exec(read(`../migrations/${name}.sql`));
    }
    await db.exec(`insert into auth.users(id, is_anonymous) values ('${USER}', true)`);
    await db.exec(`update public.user_stats set kiwis = 210 where user_id = '${USER}'`);
    await db.exec(`insert into public.events(user_id, name, props, created_at) values
      ('${USER}', 'path_completed', '{"path_id":"sip-path","kiwis":50}', '2026-12-01T10:00:00Z'),
      ('${USER}', 'path_completed', '{"path_id":"sip-path","kiwis":50}', '2026-12-02T10:00:00Z'),
      ('${USER}', 'path_completed', '{"path_id":"salary-path","kiwis":50}', '2026-12-03T10:00:00Z')`);

    await db.exec(read("../migrations/0018_path_reward_claims.sql"));

    const claims = await db.query<{
      path_id: string;
      kiwis: number;
      source: string;
      claimed_at: Date;
    }>(
      "select path_id, kiwis, source, claimed_at from public.path_reward_claims where user_id = $1 order by path_id",
      [USER],
    );
    expect(claims.rows.map((row) => [row.path_id, row.kiwis, row.source])).toEqual([
      ["salary-path", 50, "history"],
      ["sip-path", 50, "history"],
    ]);
    // The earliest event is the claim time for sip-path.
    expect(new Date(claims.rows[1].claimed_at).toISOString()).toBe("2026-12-01T10:00:00.000Z");

    const events = await db.query<{ n: number }>(
      "select count(*)::int as n from public.events where name = 'path_completed'",
    );
    expect(events.rows[0].n).toBe(3);
    const stats = await db.query<{ kiwis: number }>(
      "select kiwis from public.user_stats where user_id = $1",
      [USER],
    );
    expect(stats.rows[0].kiwis).toBe(210);
  } finally {
    await db.close();
  }
}, 60000);

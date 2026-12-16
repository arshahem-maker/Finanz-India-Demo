// @vitest-environment node
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { expect, it } from "vitest";

const read = (file: string) => readFileSync(fileURLToPath(new URL(file, import.meta.url)), "utf8");

// ADR-055: completing a path pays 50 kiwis, once, in the same transaction as its last lesson.
it("pays the path reward on the completion that finishes the path, and never again", async () => {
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
      "0018_path_reward_claims",
    ]) {
      await db.exec(read(`../migrations/${name}.sql`));
    }
    await db.exec(
      "insert into auth.users(id, is_anonymous) values ('11111111-1111-4111-8111-111111111111', true)",
    );
    const user = "11111111-1111-4111-8111-111111111111";
    const path = ["lesson-a", "lesson-b"];
    const complete = (operation: string, lesson: string) =>
      db.query<{
        result: { stats: { kiwis: number }; awarded: { kiwis: number; pathBonus: number } };
      }>(
        "select public.complete_lesson_atomic($1,$2,$3,'sip-path',$4::text[],80,1,1,0,'[]'::jsonb,'[]'::jsonb,'[]'::jsonb) as result",
        [user, operation, lesson, path],
      );

    const first = await complete("aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", "lesson-a");
    expect(first.rows[0].result.awarded.pathBonus).toBe(0);

    const last = await complete("bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb", "lesson-b");
    expect(last.rows[0].result.awarded.pathBonus).toBe(50);
    // Lesson reward for a perfect one-question lesson (10 + 5 + 5 = 20) plus the path bonus.
    expect(last.rows[0].result.awarded.kiwis).toBe(20 + 50);

    const stats = await db.query<{ kiwis: number }>(
      "select kiwis from public.user_stats where user_id = $1",
      [user],
    );
    expect(stats.rows[0].kiwis).toBe(20 + 20 + 50);

    // A retry of the same operation returns the stored response and pays nothing more.
    const retry = await complete("bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb", "lesson-b");
    expect(retry.rows[0].result).toEqual(last.rows[0].result);

    // Practising a finished lesson again does not pay the bonus a second time.
    const again = await complete("cccccccc-cccc-4ccc-8ccc-cccccccccccc", "lesson-b");
    expect(again.rows[0].result.awarded.pathBonus).toBe(0);
    const after = await db.query<{ kiwis: number }>(
      "select kiwis from public.user_stats where user_id = $1",
      [user],
    );
    expect(after.rows[0].kiwis).toBe(90);

    const events = await db.query<{ n: number }>(
      "select count(*)::int as n from public.events where name = 'path_completed'",
    );
    expect(events.rows[0].n).toBe(1);
  } finally {
    await db.close();
  }
}, 30000);

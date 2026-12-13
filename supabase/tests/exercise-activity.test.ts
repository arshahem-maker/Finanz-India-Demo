// @vitest-environment node
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { expect, it } from "vitest";
const read = (file: string) => readFileSync(fileURLToPath(new URL(file, import.meta.url)), "utf8");
it("records an allowlisted exercise once without financial amounts", async () => {
  const db = new PGlite();
  try {
    await db.exec(read("./stub.sql"));
    for (const name of ["0001_init", "0002_engine_functions", "0003_seed_demo_partners", "0004_harden_trigger_grants", "0005_shop_and_engine_daily", "0006_restrict_legacy_engine", "0007_atomic_lesson_completion", "0008_safe_engine", "0009_atomic_demo_referrals", "0010_conservative_anonymous_retention", "0011_atomic_ai_usage", "0012_practice_activity", "0013_exercise_activity"]) await db.exec(read(`../migrations/${name}.sql`));
    await db.exec("insert into auth.users(id,is_anonymous) values ('11111111-1111-4111-8111-111111111111',true)");
    const query = "select public.record_exercise_atomic('11111111-1111-4111-8111-111111111111','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','payday-rehearsal-v1')";
    await db.query(query); await db.query(query);
    const events = await db.query<{ props: Record<string, unknown> }>("select props from public.events where name='exercise_completed'");
    expect(events.rows).toHaveLength(1);
    expect(Object.keys(events.rows[0].props).sort()).toEqual(["exercise_id", "operation_id"]);
    await db.exec("set role anon"); await expect(db.query(query)).rejects.toThrow(/permission denied/); await db.exec("reset role");
  } finally { await db.close(); }
}, 30000);

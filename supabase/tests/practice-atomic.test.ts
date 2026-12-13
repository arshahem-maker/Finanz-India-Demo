// @vitest-environment node
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { expect, it } from "vitest";
const read = (file: string) => readFileSync(fileURLToPath(new URL(file, import.meta.url)), "utf8");
it("rewards and counts practice only once for the same operation", async () => {
  const db = new PGlite();
  try {
    await db.exec(read("./stub.sql"));
    for (const name of ["0001_init", "0002_engine_functions", "0003_seed_demo_partners", "0004_harden_trigger_grants", "0005_shop_and_engine_daily", "0006_restrict_legacy_engine", "0007_atomic_lesson_completion", "0008_safe_engine", "0009_atomic_demo_referrals", "0010_conservative_anonymous_retention", "0011_atomic_ai_usage", "0012_practice_activity"]) await db.exec(read(`../migrations/${name}.sql`));
    await db.exec("insert into auth.users(id,is_anonymous) values ('11111111-1111-4111-8111-111111111111',true); update public.user_stats set hearts=2 where user_id='11111111-1111-4111-8111-111111111111'; insert into public.lesson_progress(user_id,lesson_id,status) values ('11111111-1111-4111-8111-111111111111','test','completed')");
    const call = () => db.query("select public.complete_practice_atomic('11111111-1111-4111-8111-111111111111','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',1,'[{\"lessonId\":\"test\"}]') result");
    const first = await call(); expect(await call()).toEqual(first);
    expect((await db.query<{ hearts: number }>("select hearts from public.user_stats")).rows[0].hearts).toBe(3);
    expect((await db.query<{ n: number }>("select count(*)::int n from public.events where name='practice_completed'")).rows[0].n).toBe(1);
  } finally { await db.close(); }
}, 30000);

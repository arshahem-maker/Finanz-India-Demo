// @vitest-environment node
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { expect, it } from "vitest";
const read = (file: string) => readFileSync(fileURLToPath(new URL(file, import.meta.url)), "utf8");
it("binds onboarding and welcome rewards once and rejects changed retries", async () => {
  const db = new PGlite();
  try {
    await db.exec(read("./stub.sql"));
    for (const name of ["0001_init", "0002_engine_functions", "0003_seed_demo_partners", "0004_harden_trigger_grants", "0005_shop_and_engine_daily", "0006_restrict_legacy_engine", "0007_atomic_lesson_completion", "0008_safe_engine", "0009_atomic_demo_referrals", "0010_conservative_anonymous_retention", "0011_atomic_ai_usage", "0012_practice_activity", "0013_exercise_activity", "0014_learning_retention", "0015_atomic_onboarding"]) await db.exec(read(`../migrations/${name}.sql`));
    const user = "11111111-1111-4111-8111-111111111111";
    await db.query("insert into auth.users(id,is_anonymous) values ($1,true)",[user]);
    const answers = { stage: "first_job", goal: "first_sip", isAdult: true, onboardedAt: "2026-12-01T10:00:00Z", acquisitionSource: "campus" };
    const call = (action: string, value: unknown) => db.query("select public.complete_onboarding_atomic($1,$2,$3::jsonb) result", [user,action,JSON.stringify(value)]);
    const first = await call("operation-a",answers);
    expect(await call("operation-a",answers)).toEqual(first);
    await expect(call("operation-a",{...answers,goal:"credit_score"})).rejects.toThrow(/payload mismatch/);
    await call("operation-b",answers);
    expect((await db.query<{ kiwis: number }>("select kiwis from public.user_stats")).rows[0].kiwis).toBe(20);
    expect((await db.query<{ acquisition_source: string }>("select acquisition_source from public.profiles")).rows[0].acquisition_source).toBe("campus");
    expect((await db.query<{ n: number }>("select count(*)::int n from public.events where name='onboarding_completed'")).rows[0].n).toBe(1);
    await db.exec("set role anon"); await expect(call("x",answers)).rejects.toThrow(/permission denied/); await db.exec("reset role");
  } finally { await db.close(); }
}, 30000);

// @vitest-environment node
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { expect, it } from "vitest";
const read = (file: string) => readFileSync(fileURLToPath(new URL(file, import.meta.url)), "utf8");
it("reports mature exact-day retention only when all overlapping cohort cells are protected", async () => {
  const db = new PGlite();
  try {
    await db.exec(read("./stub.sql"));
    for (const name of ["0001_init", "0002_engine_functions", "0003_seed_demo_partners", "0004_harden_trigger_grants", "0005_shop_and_engine_daily", "0006_restrict_legacy_engine", "0007_atomic_lesson_completion", "0008_safe_engine", "0009_atomic_demo_referrals", "0010_conservative_anonymous_retention", "0011_atomic_ai_usage", "0012_practice_activity", "0013_exercise_activity", "0014_learning_retention", "0015_atomic_onboarding", "0016_acquisition_aggregates"]) await db.exec(read(`../migrations/${name}.sql`));
    for (let i = 1; i <= 10; i++) {
      const id = `00000000-0000-4000-8000-${String(i).padStart(12, "0")}`;
      await db.query("insert into auth.users(id,is_anonymous) values($1,true)",[id]);
      await db.query("insert into public.events(user_id,name,props,created_at) values($1,'lesson_completed','{\"operation_id\":\"first\"}',now()-interval '40 days')",[id]);
      if (i <= 5) for (const days of [39,33,10]) await db.query("insert into public.events(user_id,name,props,created_at) values($1,'practice_completed','{\"operation_id\":\"return\"}',now()-($2::int * interval '1 day'))",[id,days]);
    }
    const result = await db.query<{ data: { retention: Record<string, { eligible: number; returned: number } | null> } }>("select public.engine_safe_learning() data");
    expect(result.rows[0].data.retention).toEqual({ d1: { eligible: 10, returned: 5 }, d7: { eligible: 10, returned: 5 }, d30: { eligible: 10, returned: 5 } });
    const id = "00000000-0000-4000-8000-000000000011";
    await db.query("insert into auth.users(id,is_anonymous) values($1,true)",[id]);
    await db.query("insert into public.events(user_id,name,props,created_at) values($1,'exercise_completed','{\"operation_id\":\"new\"}',now()-interval '40 days')",[id]);
    await db.query("insert into public.events(user_id,name,props,created_at) values($1,'exercise_completed','{\"operation_id\":\"return\"}',now()-interval '39 days')",[id]);
    const smallCell = await db.query<{ data: { retention: Record<string, unknown> } }>("select public.engine_safe_learning() data");
    expect(smallCell.rows[0].data.retention).toEqual({ d1: null, d7: null, d30: null });
  } finally { await db.close(); }
}, 30000);

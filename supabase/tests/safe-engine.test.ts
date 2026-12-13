// @vitest-environment node
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { expect, it } from "vitest";
const read = (file: string) => readFileSync(fileURLToPath(new URL(file, import.meta.url)), "utf8");
it("withholds small cohorts and complementary counts, and excludes legacy and old events", async () => {
  const db = new PGlite();
  try {
    await db.exec(read("./stub.sql"));
    for (const name of ["0001_init", "0002_engine_functions", "0003_seed_demo_partners", "0004_harden_trigger_grants", "0005_shop_and_engine_daily", "0006_restrict_legacy_engine", "0007_atomic_lesson_completion", "0008_safe_engine"]) await db.exec(read(`../migrations/${name}.sql`));
    for (let i = 1; i <= 5; i++) {
      const id = `00000000-0000-4000-8000-00000000000${i}`;
      await db.query("insert into auth.users(id, is_anonymous) values ($1, true)", [id]);
      await db.query("insert into public.events(user_id,name,props) values ($1,'lesson_completed', '{\"operation_id\":\"a\"}')", [id]);
      if (i === 4) {
        const small = await db.query<{ result: { learners_active: number | null } }>("select public.engine_safe_learning() as result");
        expect(small.rows[0].result.learners_active).toBeNull();
      }
    }
    await db.exec("insert into public.events(user_id,name,props,created_at) values ('00000000-0000-4000-8000-000000000001','lesson_completed','{}',now()), ('00000000-0000-4000-8000-000000000001','lesson_completed','{\"operation_id\":\"old\"}',now() - interval '60 days')");
    const five = await db.query<{ result: { learners_active: number; meaningful_actions: number } }>("select public.engine_safe_learning() as result");
    expect(five.rows[0].result).toMatchObject({ learners_active: 5, meaningful_actions: 5 });
    await db.exec("insert into public.events(user_id,name,props) values ('00000000-0000-4000-8000-000000000001','lesson_completed', '{\"operation_id\":\"b\"}')");
    const complementary = await db.query<{ result: { learners_active: number | null; meaningful_actions: number | null } }>("select public.engine_safe_learning() as result");
    expect(complementary.rows[0].result).toMatchObject({ learners_active: null, meaningful_actions: null });
    await db.exec("set role anon");
    await expect(db.query("select public.engine_safe_learning()" )).rejects.toThrow(/permission denied/);
    await db.exec("reset role");
  } finally { await db.close(); }
}, 30000);

// @vitest-environment node
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { expect, it } from "vitest";
const read = (file: string) => readFileSync(fileURLToPath(new URL(file, import.meta.url)), "utf8");
it("removes only abandoned sign-ups and preserves onboarded or active learners", async () => {
  const db = new PGlite();
  try {
    await db.exec(read("./stub.sql"));
    for (const name of ["0001_init", "0002_engine_functions", "0003_seed_demo_partners", "0004_harden_trigger_grants", "0005_shop_and_engine_daily", "0006_restrict_legacy_engine", "0007_atomic_lesson_completion", "0008_safe_engine", "0009_atomic_demo_referrals", "0010_conservative_anonymous_retention"]) await db.exec(read(`../migrations/${name}.sql`));
    await db.exec(`insert into auth.users(id,is_anonymous,created_at,last_sign_in_at) values
      ('11111111-1111-4111-8111-111111111111',true,now()-interval '100 days',now()-interval '100 days'),
      ('22222222-2222-4222-8222-222222222222',true,now()-interval '100 days',now()-interval '100 days'),
      ('33333333-3333-4333-8333-333333333333',true,now()-interval '100 days',now()-interval '100 days');
      update public.profiles set onboarded_at = now()-interval '100 days' where id='22222222-2222-4222-8222-222222222222';
      insert into public.events(user_id,name,props) values('33333333-3333-4333-8333-333333333333','lesson_completed','{}');`);
    const result = await db.query<{ n: number }>("select public.cleanup_stale_anonymous_users() n");
    expect(result.rows[0].n).toBe(1);
    const survivors = await db.query<{ n: number }>("select count(*)::int n from auth.users");
    expect(survivors.rows[0].n).toBe(2);
  } finally { await db.close(); }
}, 30000);

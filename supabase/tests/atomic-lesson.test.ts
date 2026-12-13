// @vitest-environment node
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { expect, it } from "vitest";
const read = (file: string) => readFileSync(fileURLToPath(new URL(file, import.meta.url)), "utf8");
it("commits a completion once per operation, preserves first score and records later practice", async () => {
  const db = new PGlite();
  try {
    await db.exec(read("./stub.sql"));
    for (const name of ["0001_init", "0002_engine_functions", "0003_seed_demo_partners", "0004_harden_trigger_grants", "0005_shop_and_engine_daily", "0006_restrict_legacy_engine", "0007_atomic_lesson_completion"]) await db.exec(read(`../migrations/${name}.sql`));
    await db.exec("insert into auth.users(id, is_anonymous) values ('11111111-1111-4111-8111-111111111111', true)");
    const user = "11111111-1111-4111-8111-111111111111";
    const call = (operation: string, score: number) => db.query("select public.complete_lesson_atomic($1,$2,'test','path',array['test'],$3,1,1,0,'[]'::jsonb,'[]'::jsonb,'[]'::jsonb) as result", [user, operation, score]);
    const first = await call("aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", 80);
    expect(await call("aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", 80)).toEqual(first);
    await expect(call("aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", 50)).rejects.toThrow(/payload mismatch/);
    await call("bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb", 100);
    const progress = await db.query<{ first_score: string; latest_score: string; attempts: number; kiwis_earned: number }>("select first_score, latest_score, attempts, kiwis_earned from public.lesson_progress");
    expect(progress.rows[0]).toMatchObject({ first_score: "80.00", latest_score: "100.00", attempts: 2, kiwis_earned: 20 });
    const events = await db.query<{ n: number }>("select count(*)::int as n from public.events where name = 'lesson_completed'");
    expect(events.rows[0].n).toBe(2);
    await db.query("select public.complete_lesson_atomic($1,$2,'checklist','path',array['checklist'],null,0,0,0,'[]'::jsonb,$3::jsonb,'[]'::jsonb)", [user, "dddddddd-dddd-4ddd-8ddd-dddddddddddd", JSON.stringify([{ id: "prepare", version: 1, items: [{ id: "pan", status: "reviewed" }, { id: "bank", status: "skipped" }] }])]);
    const checklist = await db.query<{ item_id: string; status: string }>("select item_id, status from public.lesson_checklist_items order by item_id");
    expect(checklist.rows).toEqual([{ item_id: "bank", status: "skipped" }, { item_id: "pan", status: "reviewed" }]);
    await db.exec("set role anon");
    await expect(call("cccccccc-cccc-4ccc-8ccc-cccccccccccc", 50)).rejects.toThrow(/permission denied/);
    await db.exec("reset role");
  } finally { await db.close(); }
}, 30000);

// @vitest-environment node
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { expect, it } from "vitest";
const read = (file: string) => readFileSync(fileURLToPath(new URL(file, import.meta.url)), "utf8");
it("creates one consent-bound referral and transitions atomically on acknowledged events", async () => {
  const db = new PGlite();
  try {
    await db.exec(read("./stub.sql"));
    for (const name of ["0001_init", "0002_engine_functions", "0003_seed_demo_partners", "0004_harden_trigger_grants", "0005_shop_and_engine_daily", "0006_restrict_legacy_engine", "0007_atomic_lesson_completion", "0008_safe_engine", "0009_atomic_demo_referrals"]) await db.exec(read(`../migrations/${name}.sql`));
    const user = "11111111-1111-4111-8111-111111111111", other = "22222222-2222-4222-8222-222222222222", consent = "33333333-3333-4333-8333-333333333333", request = "44444444-4444-4444-8444-444444444444";
    await db.query("insert into auth.users(id,is_anonymous) values ($1,true),($2,true)", [user,other]);
    await db.query("update public.profiles set is_adult=true, stage='first_job', onboarded_at=now() where id in ($1,$2)", [user,other]);
    await db.query("insert into public.consents(id,user_id,purpose,partner_id,granted,fields,notice_version) values ($1,$2,'partner_share','peepal-invest',false,'{}','in-2026-12-v1')", [consent,user]);
    const create = (id: string, c: string) => db.query<{ result: { refCode: string } }>("select public.create_demo_referral($1,$2,'peepal-first-sip',$3,'FZ-ABCDEFGH','sip-path','peepal-invest',array['test']) result", [id,request,c]);
    await expect(create(user,consent)).rejects.toThrow(/not_eligible/);
    await db.query("insert into public.lesson_progress(user_id,lesson_id,status) values($1,'test','completed')",[user]);
    await expect(create(other,consent)).rejects.toThrow(/invalid_permission/);
    await db.query("update public.consents set created_at = now() - interval '31 minutes' where id=$1", [consent]);
    await expect(create(user,consent)).rejects.toThrow(/stale_permission/);
    await db.query("update public.consents set created_at = now() where id=$1", [consent]);
    await db.query("update public.profiles set stage='student' where id=$1", [user]);
    await expect(create(user,consent)).rejects.toThrow(/not_eligible/);
    await db.query("update public.profiles set stage='first_job' where id=$1", [user]);
    const first = await create(user,consent);
    expect(first.rows[0].result.refCode).toBe("FZ-ABCDEFGH");
    expect(await create(user,consent)).toEqual(first);
    const transition = (to: string) => db.query<{ result: { status: string; changed: boolean } }>("select public.transition_demo_referral('FZ-ABCDEFGH','peepal-invest',$1) result", [to]);
    expect((await transition("activated")).rows[0].result).toEqual({ status: "created", changed: false });
    expect((await transition("handed_off")).rows[0].result).toEqual({ status: "handed_off", changed: true });
    expect((await transition("handed_off")).rows[0].result).toEqual({ status: "handed_off", changed: false });
    await transition("kyc_started"); await transition("account_opened"); await transition("activated");
    const events = await db.query<{ n: number }>("select count(*)::int n from public.lead_events");
    expect(events.rows[0].n).toBe(5);
    await db.exec("set role anon");
    await expect(transition("activated")).rejects.toThrow(/permission denied/);
    await db.exec("reset role");
  } finally { await db.close(); }
}, 30000);

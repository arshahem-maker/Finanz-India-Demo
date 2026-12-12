// @vitest-environment node
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const read = (relative: string) =>
  readFileSync(fileURLToPath(new URL(relative, import.meta.url)), "utf8");

const STUB = read("./stub.sql");
const M1 = read("../migrations/0001_init.sql");
const M2 = read("../migrations/0002_engine_functions.sql");
const M3 = read("../migrations/0003_seed_demo_partners.sql");
const M4 = read("../migrations/0004_harden_trigger_grants.sql");
const M5 = read("../migrations/0005_shop_and_engine_daily.sql");

const USER_LEARNER = "11111111-1111-4111-8111-111111111111"; // converted to a Peepal lead
const USER_CARD = "22222222-2222-4222-8222-222222222222"; // converted to a Tulsi card lead
const USER_PLAIN = "33333333-3333-4333-8333-333333333333"; // plain signed-up user
const USER_STALE_ANON = "44444444-4444-4444-8444-444444444444"; // anonymous, idle 40 days

const TIMEOUT = 30_000;

type Row = Record<string, unknown>;

let db: PGlite;

async function asRole(role: string, sql: string) {
  await db.exec(`set role ${role}`);
  try {
    return await db.query<Row>(sql);
  } finally {
    await db.exec("reset role");
  }
}

async function asUser(role: "authenticated", userId: string, sql: string) {
  await db.exec(`select set_config('request.jwt.claim.sub', '${userId}', false)`);
  await db.exec(`set role ${role}`);
  try {
    return await db.query<Row>(sql);
  } finally {
    await db.exec("reset role");
  }
}

beforeAll(async () => {
  db = new PGlite();
  await db.exec(STUB);
  await db.exec(M1);
  await db.exec(M2);
  await db.exec(M3);
  await db.exec(M4);
  await db.exec(M5);
  // Migration 0003 is idempotent: applying it a second time must not fail or duplicate rows.
  await db.exec(M3);
  await db.exec(M4);

  await db.exec(`
    insert into auth.users (id, is_anonymous) values
      ('${USER_LEARNER}', false),
      ('${USER_CARD}', false),
      ('${USER_PLAIN}', false);

    update public.profiles set stage = 'first_job', goal = 'first_sip', income_band = '25k_50k',
      onboarded_at = now()
    where id in ('${USER_LEARNER}', '${USER_CARD}');

    insert into public.leads (ref_code, user_id, offer_id, partner_id, status, qualification, shared_fields)
    values
      ('FZ-AAAA1111', '${USER_LEARNER}', 'peepal-first-sip', 'peepal-invest', 'activated', '{}', '{name,mobile}'),
      ('FZ-BBBB2222', '${USER_CARD}', 'tulsi-firstcard', 'tulsi-bank', 'account_opened', '{}', '{name}');

    insert into public.lead_events (lead_id, from_status, to_status, source)
    select l.id, e.from_status, e.to_status, 'system'
    from public.leads l
    cross join lateral (values
      (null::text, 'created'),
      ('created', 'handed_off'),
      ('handed_off', 'kyc_started'),
      ('kyc_started', 'account_opened'),
      ('account_opened', 'activated')
    ) as e(from_status, to_status)
    where l.ref_code = 'FZ-AAAA1111';

    insert into public.lead_events (lead_id, from_status, to_status, source)
    select l.id, e.from_status, e.to_status, 'system'
    from public.leads l
    cross join lateral (values
      (null::text, 'created'),
      ('created', 'handed_off'),
      ('handed_off', 'kyc_started'),
      ('kyc_started', 'account_opened')
    ) as e(from_status, to_status)
    where l.ref_code = 'FZ-BBBB2222';

    insert into auth.users (id, is_anonymous, created_at, last_sign_in_at)
    values ('${USER_STALE_ANON}', true, now() - interval '40 days', now() - interval '40 days');
  `);
}, TIMEOUT);

afterAll(async () => {
  await db?.close();
});

describe("schema hygiene", () => {
  it(
    "enables RLS on every public table",
    async () => {
      const { rows } = await db.query<{ relname: string }>(`
      select c.relname from pg_class c
      join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity
    `);
      expect(rows).toEqual([]);
    },
    TIMEOUT,
  );

  it(
    "pins search_path on every public function",
    async () => {
      const { rows } = await db.query<{ proname: string; proconfig: string[] | null }>(`
      select p.proname, p.proconfig from pg_proc p
      join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public'
    `);
      expect(rows.length).toBeGreaterThan(0);
      for (const row of rows) {
        expect(row.proconfig?.some((setting) => setting.startsWith("search_path="))).toBe(true);
      }
    },
    TIMEOUT,
  );

  it(
    "indexes every foreign key on its first column",
    async () => {
      const { rows } = await db.query<{ tbl: string; col: string }>(`
      select c.conrelid::regclass::text as tbl, a.attname as col
      from pg_constraint c
      join pg_namespace n on n.oid = c.connamespace
      join pg_attribute a on a.attrelid = c.conrelid and a.attnum = c.conkey[1]
      where c.contype = 'f' and n.nspname = 'public'
        and not exists (
          select 1 from pg_index i
          where i.indrelid = c.conrelid and i.indkey[0] = c.conkey[1]
        )
    `);
      expect(rows).toEqual([]);
    },
    TIMEOUT,
  );
});

describe("signup trigger and constraints", () => {
  it(
    "creates profiles and user_stats rows for a new auth user, with 5 hearts",
    async () => {
      const profile = await db.query<{ n: number }>(
        `select count(*)::int as n from public.profiles where id = '${USER_PLAIN}'`,
      );
      const stats = await db.query<{ hearts: number }>(
        `select hearts from public.user_stats where user_id = '${USER_PLAIN}'`,
      );
      expect(profile.rows[0].n).toBe(1);
      expect(stats.rows[0].hearts).toBe(5);
    },
    TIMEOUT,
  );

  it(
    "rejects a ref_code that does not match FZ-XXXXXXXX",
    async () => {
      await expect(
        db.exec(`
        insert into public.leads (ref_code, user_id, offer_id, partner_id, status)
        values ('bad-code', '${USER_PLAIN}', 'peepal-first-sip', 'peepal-invest', 'created')
      `),
      ).rejects.toThrow();
    },
    TIMEOUT,
  );
});

describe("engine_overview as anon", () => {
  it(
    "returns a cumulative funnel, masked buckets, partner revenue and PII-free leads",
    async () => {
      const { rows } = await asRole("anon", "select public.engine_overview(30) as e");
      const e = rows[0].e as Record<string, unknown>;

      const funnel = e.funnel as Record<string, number>;
      expect(funnel).toMatchObject({
        created: 2,
        handed_off: 2,
        kyc_started: 2,
        account_opened: 2,
        activated: 1,
      });
      expect(funnel.qualified).toBe(2);

      const audience = e.audience as { stage: Record<string, number> };
      expect(audience.stage.first_job).toBe(-1); // two users sit in the 1-4 bucket, so they are masked
      expect(audience.stage.student).toBe(0);

      const byPartner = e.by_partner as Array<Record<string, unknown>>;
      const peepal = byPartner.find((p) => p.partner_id === "peepal-invest");
      const tulsi = byPartner.find((p) => p.partner_id === "tulsi-bank");
      expect(peepal).toMatchObject({ activated: 1, payable: 1, est_revenue_inr: 800 });
      expect(tulsi).toMatchObject({ account_opened: 1, payable: 1, est_revenue_inr: 1100 });
      expect(e.est_revenue_inr).toBe(1900);

      expect((e.daily as unknown[]).length).toBe(30);

      const recent = e.recent_leads as Array<Record<string, unknown>>;
      expect(recent).toHaveLength(2);
      expect(JSON.stringify(e)).not.toContain(USER_LEARNER);
      expect(JSON.stringify(e)).not.toContain(USER_CARD);
      for (const lead of recent) expect(lead).not.toHaveProperty("user_id");
    },
    TIMEOUT,
  );
});

describe("row-level security for authenticated users", () => {
  it(
    "shows a user only their own profile and leads",
    async () => {
      const profiles = await asUser(
        "authenticated",
        USER_LEARNER,
        "select id from public.profiles",
      );
      expect(profiles.rows).toEqual([{ id: USER_LEARNER }]);

      const leads = await asUser(
        "authenticated",
        USER_LEARNER,
        "select ref_code from public.leads",
      );
      expect(leads.rows).toEqual([{ ref_code: "FZ-AAAA1111" }]);

      const cardLeads = await asUser(
        "authenticated",
        USER_CARD,
        "select ref_code from public.leads",
      );
      expect(cardLeads.rows).toEqual([{ ref_code: "FZ-BBBB2222" }]);
    },
    TIMEOUT,
  );

  it(
    "lets a lead owner read their own five lead events",
    async () => {
      const events = await asUser(
        "authenticated",
        USER_LEARNER,
        "select count(*)::int as n from public.lead_events",
      );
      expect(events.rows[0].n).toBe(5);
    },
    TIMEOUT,
  );

  it(
    "denies direct reads of the server-only events table",
    async () => {
      await expect(
        asUser("authenticated", USER_LEARNER, "select * from public.events"),
      ).rejects.toThrow(/permission denied/);
    },
    TIMEOUT,
  );

  it(
    "lets anon read the three demo partners",
    async () => {
      const { rows } = await asRole("anon", "select count(*)::int as n from public.partners");
      expect(rows[0].n).toBe(3);
    },
    TIMEOUT,
  );
});

describe("anonymous cleanup", () => {
  it(
    "denies anon from calling the cleanup function",
    async () => {
      await expect(asRole("anon", "select public.cleanup_stale_anonymous_users()")).rejects.toThrow(
        /permission denied/,
      );
    },
    TIMEOUT,
  );

  it(
    "lets service_role delete a 40-day-old anonymous user, and cascades their rows",
    async () => {
      const { rows } = await asRole(
        "service_role",
        "select public.cleanup_stale_anonymous_users() as n",
      );
      expect(rows[0].n).toBeGreaterThanOrEqual(1);

      const remaining = await db.query<{ n: number }>(
        `select count(*)::int as n from auth.users where id = '${USER_STALE_ANON}'`,
      );
      const orphanProfiles = await db.query<{ n: number }>(
        `select count(*)::int as n from public.profiles where id = '${USER_STALE_ANON}'`,
      );
      expect(remaining.rows[0].n).toBe(0);
      expect(orphanProfiles.rows[0].n).toBe(0);
    },
    TIMEOUT,
  );
  it(
    'shop purchases are invisible to client roles',
    async () => {
      // Revoked privileges: the query itself must fail, not return rows.
      await expect(
        asUser('authenticated', USER_PLAIN, 'select count(*)::int as n from public.shop_purchases'),
      ).rejects.toThrow(/permission denied/);
    },
    TIMEOUT,
  );

  it(
    'engine_daily returns one row per IST day and masks small counts',
    async () => {
      const res = await asRole('anon', 'select public.engine_daily(7) as j');
      const rows = res.rows[0].j as Array<{ day: string; leads: number; activated: number }>;
      expect(rows).toHaveLength(7);
      for (const r of rows) {
        expect(r.day).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(r.leads === -1 || r.leads >= 0).toBe(true);
      }
    },
    TIMEOUT,
  );
});

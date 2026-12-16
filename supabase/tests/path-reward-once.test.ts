// @vitest-environment node
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { describe, expect, it } from "vitest";

const read = (file: string) => readFileSync(fileURLToPath(new URL(file, import.meta.url)), "utf8");

// The six SIP lessons, as PATH_LESSONS lists them (Welcome first, then five SIP lessons).
const SIP = [
  "welcome-to-finanz",
  "sip-what-is-investing",
  "sip-habit-not-hype",
  "sip-direct-vs-regular",
  "sip-fno-is-not-a-shortcut",
  "sip-first-checklist",
];
const OPTIONAL = "sip-when-markets-dip";
const USER = "11111111-1111-4111-8111-111111111111";

async function freshDb(migrations: string[]) {
  const db = new PGlite();
  await db.exec(read("./stub.sql"));
  for (const name of migrations) await db.exec(read(`../migrations/${name}.sql`));
  await db.exec(`insert into auth.users(id, is_anonymous) values ('${USER}', true)`);
  return db;
}

let operationSeq = 0;
function nextOperation() {
  operationSeq += 1;
  return `00000000-0000-4000-8000-${String(operationSeq).padStart(12, "0")}`;
}

function complete(db: PGlite, lesson: string, pathLessons: string[], pathId = "sip-path") {
  return db.query<{ result: { awarded: { kiwis: number; pathBonus: number } } }>(
    "select public.complete_lesson_atomic($1,$2,$3,$4,$5::text[],100,0,0,0,'[]'::jsonb,'[]'::jsonb,'[]'::jsonb) as result",
    [USER, nextOperation(), lesson, pathId, pathLessons],
  );
}

async function pathBonusEvents(db: PGlite) {
  const rows = await db.query<{ n: number }>(
    "select count(*)::int as n from public.events where name = 'path_completed'",
  );
  return rows.rows[0].n;
}

const BEFORE_0018 = [
  "0001_init",
  "0002_engine_functions",
  "0003_seed_demo_partners",
  "0004_harden_trigger_grants",
  "0005_shop_and_engine_daily",
  "0006_restrict_legacy_engine",
  "0007_atomic_lesson_completion",
  "0017_path_completion_reward",
];
const MIGRATIONS = [...BEFORE_0018, "0018_path_reward_claims"];

describe("path bonus pays once per learner and path", () => {
  it("records one claim row for the path, with the completing lesson", async () => {
    const db = await freshDb(MIGRATIONS);
    try {
      for (const lesson of SIP) await complete(db, lesson, SIP);
      const claims = await db.query<{
        path_id: string;
        lesson_id: string;
        kiwis: number;
        source: string;
      }>(
        "select path_id, lesson_id, kiwis, source from public.path_reward_claims where user_id = $1",
        [USER],
      );
      expect(claims.rows).toEqual([
        { path_id: "sip-path", lesson_id: SIP[SIP.length - 1], kiwis: 50, source: "completion" },
      ]);
    } finally {
      await db.close();
    }
  }, 60000);

  it("a replayed finishing completion returns the stored response and adds no claim or event", async () => {
    const db = await freshDb(MIGRATIONS);
    try {
      for (const lesson of SIP.slice(0, -1)) await complete(db, lesson, SIP);
      const operation = nextOperation();
      const finishing = (op: string) =>
        db.query<{ result: { awarded: { pathBonus: number } } }>(
          "select public.complete_lesson_atomic($1,$2,$3,'sip-path',$4::text[],100,0,0,0,'[]'::jsonb,'[]'::jsonb,'[]'::jsonb) as result",
          [USER, op, SIP[SIP.length - 1], SIP],
        );
      const first = await finishing(operation);
      const replay = await finishing(operation);
      expect(first.rows[0].result.awarded.pathBonus).toBe(50);
      expect(replay.rows[0].result).toEqual(first.rows[0].result);
      expect(await pathBonusEvents(db)).toBe(1);
      const stats = await db.query<{ kiwis: number }>(
        "select kiwis from public.user_stats where user_id = $1",
        [USER],
      );
      // Five lessons of 10 kiwis each with no quizzes, plus the finishing lesson's 10 and the 50-kiwi bonus, once.
      expect(stats.rows[0].kiwis).toBe(5 * 10 + 10 + 50);
    } finally {
      await db.close();
    }
  }, 60000);

  it("pays on the completion that finishes the required SIP set, and nowhere else", async () => {
    const db = await freshDb(MIGRATIONS);
    try {
      for (const lesson of SIP.slice(0, -1)) await complete(db, lesson, SIP);
      const finish = await complete(db, SIP[SIP.length - 1], SIP);
      expect(finish.rows[0].result.awarded.pathBonus).toBe(50);
    } finally {
      await db.close();
    }
  }, 60000);

  it("does not pay a second bonus when an optional lesson of the same path is completed afterwards", async () => {
    const db = await freshDb(MIGRATIONS);
    try {
      for (const lesson of SIP) await complete(db, lesson, SIP);
      const optional = await complete(db, OPTIONAL, SIP);
      expect(optional.rows[0].result.awarded.pathBonus).toBe(0);
      expect(await pathBonusEvents(db)).toBe(1);
    } finally {
      await db.close();
    }
  }, 60000);

  it("ignores a finishing lesson that is not on the path, even when the caller sends a list that is already complete", async () => {
    const db = await freshDb(MIGRATIONS);
    try {
      for (const lesson of SIP.slice(0, -1)) await complete(db, lesson, SIP);
      // The SIP list minus its last lesson is fully completed. OPTIONAL is not on the list at all, so it cannot
      // finish the path, whatever list the caller sends.
      const forged = await complete(db, OPTIONAL, SIP.slice(0, -1));
      expect(forged.rows[0].result.awarded.pathBonus).toBe(0);
      expect(await pathBonusEvents(db)).toBe(0);
    } finally {
      await db.close();
    }
  }, 60000);
});

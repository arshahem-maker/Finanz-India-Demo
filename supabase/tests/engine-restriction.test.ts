// @vitest-environment node
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { expect, it } from "vitest";
const read = (file: string) => readFileSync(fileURLToPath(new URL(file, import.meta.url)), "utf8");

it("revokes anonymous access to the legacy engine functions", async () => {
  const db = new PGlite();
  try {
    await db.exec(read("./stub.sql"));
    for (const name of ["0001_init", "0002_engine_functions", "0003_seed_demo_partners", "0004_harden_trigger_grants", "0005_shop_and_engine_daily", "0006_restrict_legacy_engine"]) {
      await db.exec(read(`../migrations/${name}.sql`));
    }
    await db.exec("set role anon");
    await expect(db.query("select public.engine_overview(30)")).rejects.toThrow(/permission denied/);
    await expect(db.query("select public.engine_daily(14)")).rejects.toThrow(/permission denied/);
    await db.exec("reset role");
  } finally { await db.close(); }
}, 30000);

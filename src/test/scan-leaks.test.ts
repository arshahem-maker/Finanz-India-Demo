// @vitest-environment node
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import { findLeaks, parseAddedLines } from "../../scripts/scan-leaks.mjs";

// Built at runtime so this test file never contains a secret-shaped literal.
const FAKE_SUPABASE_SECRET = `sb_secret_${"aB3dE5fG7hJ9kL1mN3pQ5rS7tU9vW1xY3zA5cD7e"}`;

const repoLines = (name: string) =>
  readFileSync(fileURLToPath(new URL(`../../${name}`, import.meta.url)), "utf8")
    .split("\n")
    .map((text, index) => ({ file: name, line: index + 1, text }));

describe("scan-leaks", () => {
  it("flags a fake 40-character sb_secret_ value and reports only file and line", () => {
    const hits = findLeaks([
      { file: "config/keys.txt", line: 4, text: `SUPABASE_SECRET_KEY=${FAKE_SUPABASE_SECRET}` },
    ]);

    expect(hits).toEqual([{ file: "config/keys.txt", line: 4, rule: "supabase-secret-key" }]);
    expect(JSON.stringify(hits)).not.toContain(FAKE_SUPABASE_SECRET);
  });

  it("flags a real-looking CRON_SECRET assignment but ignores an empty one", () => {
    expect(findLeaks([{ file: "a", line: 1, text: "CRON_SECRET=0123456789abcdef" }])).toHaveLength(
      1,
    );
    expect(findLeaks([{ file: "a", line: 1, text: "CRON_SECRET=" }])).toEqual([]);
  });

  it("passes on MASTER_PROMPT.md and .env.example", () => {
    expect(findLeaks(repoLines("MASTER_PROMPT.md"))).toEqual([]);
    expect(findLeaks(repoLines(".env.example"))).toEqual([]);
  });

  it("extracts only added lines with their new-side line numbers", () => {
    const diff = [
      "diff --git a/x.ts b/x.ts",
      "index 1..2 100644",
      "--- a/x.ts",
      "+++ b/x.ts",
      "@@ -1,2 +10,3 @@",
      " context",
      "-removed",
      "+added one",
      "+added two",
    ].join("\n");

    expect(parseAddedLines(diff)).toEqual([
      { file: "x.ts", line: 11, text: "added one" },
      { file: "x.ts", line: 12, text: "added two" },
    ]);
  });
});

#!/usr/bin/env node
// Leak scanner (MASTER_PROMPT Part 2, rule 3).
// Staged mode (default): scans the added lines of `git diff --cached`.
// History mode (--history): scans every added line in `git log -p --all`.
// Exits 1 on any match. It prints file and line number only, never the matched value.
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

// The patterns deliberately ignore placeholders such as `sb_secret_...`, empty env values
// and the scanner's own source, so the scan has no false positives on this repository.
export const RULES = [
  { name: "supabase-secret-key", re: /sb_secret_[A-Za-z0-9_-]{20,}/ },
  { name: "jwt", re: /eyJhbGciOi[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{10,}/ },
  { name: "google-api-key", re: /AIza[0-9A-Za-z_-]{35}/ },
  {
    name: "env-assignment",
    re: /^\s*(PARTNER_WEBHOOK_SECRET|CRON_SECRET|SUPABASE_SECRET_KEY|GEMINI_API_KEY)\s*=\s*[^\s#]+/,
  },
];

// Turns unified diff text into the added lines, each with its file and new-side line number.
export function parseAddedLines(diffText) {
  const added = [];
  let file = null;
  let newLine = 0;
  let inHeader = false;

  for (const raw of diffText.split("\n")) {
    if (raw.startsWith("diff --git ")) {
      inHeader = true;
      file = null;
      continue;
    }
    if (raw.startsWith("@@")) {
      inHeader = false;
      const hunk = /^@@ -\d+(?:,\d+)? \+(\d+)(?:,\d+)? @@/.exec(raw);
      newLine = hunk ? Number(hunk[1]) : 0;
      continue;
    }
    if (inHeader) {
      if (raw.startsWith("+++ ")) {
        const path = raw.slice(4);
        file = path.startsWith("b/") ? path.slice(2) : path;
      }
      continue;
    }
    if (raw.startsWith("+")) {
      added.push({ file, line: newLine, text: raw.slice(1) });
      newLine += 1;
    } else if (raw.startsWith(" ")) {
      newLine += 1;
    }
  }
  return added;
}

export function findLeaks(entries) {
  const hits = [];
  for (const { file, line, text } of entries) {
    const rule = RULES.find((candidate) => candidate.re.test(text));
    if (rule) hits.push({ file, line, rule: rule.name });
  }
  return hits;
}

function readDiff(history) {
  const options = { encoding: "utf8", maxBuffer: 1024 * 1024 * 1024 };
  if (history) {
    return execFileSync(
      "git",
      ["log", "-p", "--all", "--no-color", "--unified=0", "--format="],
      options,
    );
  }
  return execFileSync("git", ["diff", "--cached", "--no-color", "--unified=0"], options);
}

function main(argv) {
  const history = argv.includes("--history");
  const hits = findLeaks(parseAddedLines(readDiff(history)));
  const mode = history ? "history" : "staged";

  if (hits.length > 0) {
    for (const hit of hits) {
      console.error(
        `scan:leaks match in ${hit.file ?? "(unknown file)"}:${hit.line} (${hit.rule})`,
      );
    }
    console.error(
      `scan:leaks FAILED (${mode}): ${hits.length} match(es). Remove the value; rotate it if it was real.`,
    );
    process.exit(1);
  }
  console.log(`scan:leaks OK (${mode})`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2));
}

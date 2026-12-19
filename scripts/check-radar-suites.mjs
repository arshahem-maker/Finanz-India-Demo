import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

for (const [config, file, minimum] of [
  ["playwright.config.ts", "lab.spec.ts", 6],
  ["playwright.cloud.config.ts", "lab-isolation.spec.ts", 3],
  ["playwright.config.ts", "radar-phone.spec.ts", 3],
  ["playwright.config.ts", "workbench.spec.ts", 4],
  ["playwright.config.ts", "welcome.spec.ts", 3],
  ["playwright.config.ts", "course.spec.ts", 2],
  ["playwright.config.ts", "scopes.spec.ts", 2],
  ["playwright.config.ts", "connections.spec.ts", 2],
  ["playwright.config.ts", "wallet.spec.ts", 3],
  ["playwright.config.ts", "advice.spec.ts", 2],
  ["playwright.config.ts", "feed.spec.ts", 2],
  ["playwright.config.ts", "kiwi.spec.ts", 3],
  ["playwright.config.ts", "automations.spec.ts", 4],
  ["playwright.config.ts", "protection.spec.ts", 3],
  ["playwright.config.ts", "planning.spec.ts", 3],
  ["playwright.config.ts", "invest.spec.ts", 4],
]) {
  const output = execFileSync(
    "node_modules/.bin/playwright",
    ["test", "--list", "--reporter=json", "--config", config, file],
    { encoding: "utf8" },
  );
  const report = JSON.parse(output);
  assert.deepEqual(report.errors, []);
  const specs = report.suites.filter((s) => s.file === file).flatMap((s) => s.specs);
  assert.ok(specs.length >= minimum, "Missing lab coverage in " + file);
  for (const spec of specs) {
    assert.ok(
      spec.tests.length && spec.tests.every((t) => t.expectedStatus === "passed"),
      spec.title,
    );
  }
  console.log(file, specs.length, "active cases");
}
const states = JSON.parse(readFileSync("docs/radar/parity.json", "utf8"));
assert.equal(new Set(states.map((s) => s.key)).size, states.length);
for (const key of ["it-first-run", "it-radar", "it-lab", "in-lab"])
  assert.ok(
    states.some((s) => s.key === key && s.route && s.status && s.observation),
    key,
  );

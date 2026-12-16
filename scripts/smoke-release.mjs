#!/usr/bin/env node
// Read-only release smoke test (Radar P00).
// Usage: node scripts/smoke-release.mjs --base https://finanz-india-demo.vercel.app --expect-sha <40-hex>
// It only issues GET requests. It never writes to a learner or lab service, so it is safe on production.
// It prints a JSON summary with the release identity and the checks. It never prints response bodies beyond the version fields.
import { pathToFileURL } from "node:url";

const FULL_SHA = /^[0-9a-f]{40}$/;

/**
 * Pure check so it can be unit tested without the network.
 * @param {{ version: unknown, health: unknown, rootStatus: number, healthStatus: number, versionStatus: number, expectSha?: string }} input
 * @returns {{ ok: boolean, problems: string[], release: { sha: string, shortSha: string, environment: string } | null }}
 */
export function checkRelease({
  version,
  health,
  rootStatus,
  healthStatus,
  versionStatus,
  expectSha,
}) {
  const problems = [];

  if (versionStatus !== 200) problems.push(`/api/version returned ${versionStatus}, expected 200`);
  const release = isRelease(version) ? version : null;
  if (versionStatus === 200 && !release) problems.push("/api/version body is not a release object");

  if (expectSha !== undefined) {
    if (!FULL_SHA.test(expectSha))
      problems.push("--expect-sha must be a full 40-character lower-case SHA");
    else if (!release) problems.push("cannot compare SHA: no valid release identity");
    else if (release.sha !== expectSha) {
      problems.push(
        `deployed SHA ${release.shortSha} does not match expected ${expectSha.slice(0, 7)}`,
      );
    }
  }

  if (healthStatus !== 200 || health?.ok !== true) {
    problems.push(`/api/health returned ${healthStatus} with ok=${String(health?.ok)}`);
  }
  if (rootStatus !== 200) problems.push(`/ returned ${rootStatus}, expected 200`);

  return {
    ok: problems.length === 0,
    problems,
    release: release
      ? { sha: release.sha, shortSha: release.shortSha, environment: release.environment }
      : null,
  };
}

function isRelease(value) {
  if (!value || typeof value !== "object") return false;
  const { sha, shortSha, environment } = /** @type {Record<string, unknown>} */ (value);
  if (typeof sha !== "string" || typeof shortSha !== "string") return false;
  const environmentOk = ["production", "preview", "development", "unknown"].includes(
    String(environment),
  );
  if (sha === "unknown") return shortSha === "unknown" && environmentOk;
  return FULL_SHA.test(sha) && shortSha === sha.slice(0, 7) && environmentOk;
}

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === "--base") args.base = argv[++i];
    else if (argv[i] === "--expect-sha") args.expectSha = argv[++i];
  }
  return args;
}

async function get(url) {
  const response = await fetch(url, {
    redirect: "manual",
    signal: AbortSignal.timeout(15_000),
    headers: { accept: "application/json" },
  });
  let body = null;
  const type = response.headers.get("content-type") ?? "";
  if (type.includes("application/json")) body = await response.json().catch(() => null);
  return { status: response.status, body };
}

async function main() {
  const { base, expectSha } = parseArgs(process.argv.slice(2));
  if (!base) {
    console.error("Missing --base <url>");
    process.exit(2);
  }
  const url = new URL(base);
  const local = url.hostname === "localhost" || url.hostname === "127.0.0.1";
  if (url.protocol !== "https:" && !local) {
    console.error("Refusing a non-HTTPS base URL outside localhost");
    process.exit(2);
  }
  const origin = url.origin;
  const [root, health, version] = await Promise.all([
    get(`${origin}/`),
    get(`${origin}/api/health`),
    get(`${origin}/api/version`),
  ]);
  const result = checkRelease({
    version: version.body,
    health: health.body,
    rootStatus: root.status,
    healthStatus: health.status,
    versionStatus: version.status,
    expectSha,
  });
  console.log(JSON.stringify({ base: origin, ...result }, null, 2));
  process.exit(result.ok ? 0 : 1);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  main().catch((error) => {
    console.error("smoke-release failed:", error instanceof Error ? error.message : error);
    process.exit(1);
  });
}

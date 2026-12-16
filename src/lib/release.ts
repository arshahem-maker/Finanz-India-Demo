/**
 * Release identity for smoke tests and rollback checks.
 *
 * Reads only the commit SHA and deployment environment that the host injects. It never reads
 * project IDs, account IDs or any other infrastructure detail, so it is safe to expose publicly.
 */

export type ReleaseEnvironment = "production" | "preview" | "development" | "unknown";

export type ReleaseInfo = {
  /** Full 40-character commit SHA, or "unknown" when the host did not inject a valid one. */
  sha: string;
  /** First 7 characters of `sha`, or "unknown". */
  shortSha: string;
  environment: ReleaseEnvironment;
};

const FULL_SHA = /^[0-9a-f]{40}$/;

export function releaseFromEnv(env: Readonly<Record<string, string | undefined>>): ReleaseInfo {
  const raw = (env.VERCEL_GIT_COMMIT_SHA ?? "").trim().toLowerCase();
  const sha = FULL_SHA.test(raw) ? raw : "unknown";
  return {
    sha,
    shortSha: sha === "unknown" ? "unknown" : sha.slice(0, 7),
    environment: parseEnvironment(env.VERCEL_ENV),
  };
}

function parseEnvironment(value: string | undefined): ReleaseEnvironment {
  if (value === "production" || value === "preview" || value === "development") return value;
  return "unknown";
}

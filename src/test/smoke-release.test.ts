// @vitest-environment node
import { describe, expect, it } from "vitest";

import { checkRelease } from "../../scripts/smoke-release.mjs";

const SHA = "6e07743810b9ce1a6beab9b54d5fee6df0a70ebb";
const healthy = { ok: true, db: "up", mode: "cloud" };
const release = { sha: SHA, shortSha: "6e07743", environment: "production" };

describe("checkRelease", () => {
  it("passes when the deployed SHA matches the expected merge commit and health is green", () => {
    const result = checkRelease({
      version: release,
      health: healthy,
      rootStatus: 200,
      healthStatus: 200,
      versionStatus: 200,
      expectSha: SHA,
    });
    expect(result).toEqual({
      ok: true,
      problems: [],
      release: { sha: SHA, shortSha: "6e07743", environment: "production" },
    });
  });

  it("fails on a SHA mismatch and names both short SHAs", () => {
    const result = checkRelease({
      version: release,
      health: healthy,
      rootStatus: 200,
      healthStatus: 200,
      versionStatus: 200,
      expectSha: "0123456789abcdef0123456789abcdef01234567",
    });
    expect(result.ok).toBe(false);
    expect(result.problems).toEqual(["deployed SHA 6e07743 does not match expected 0123456"]);
  });

  it("fails when /api/version is missing, for example before the release ships", () => {
    const result = checkRelease({
      version: null,
      health: healthy,
      rootStatus: 200,
      healthStatus: 200,
      versionStatus: 404,
      expectSha: SHA,
    });
    expect(result.ok).toBe(false);
    expect(result.problems).toContain("/api/version returned 404, expected 200");
    expect(result.release).toBeNull();
  });

  it("rejects a version body whose short SHA does not prefix the full SHA", () => {
    const result = checkRelease({
      version: { sha: SHA, shortSha: "deadbee", environment: "production" },
      health: healthy,
      rootStatus: 200,
      healthStatus: 200,
      versionStatus: 200,
    });
    expect(result.problems).toContain("/api/version body is not a release object");
  });

  it("accepts an unknown identity only when the expected SHA is not supplied", () => {
    const unknown = { sha: "unknown", shortSha: "unknown", environment: "unknown" };
    const shapeOnly = checkRelease({
      version: unknown,
      health: healthy,
      rootStatus: 200,
      healthStatus: 200,
      versionStatus: 200,
    });
    expect(shapeOnly.ok).toBe(true);

    const compared = checkRelease({
      version: unknown,
      health: healthy,
      rootStatus: 200,
      healthStatus: 200,
      versionStatus: 200,
      expectSha: SHA,
    });
    expect(compared.ok).toBe(false);
    expect(compared.problems).toContain("deployed SHA unknown does not match expected 6e07743");
  });

  it("fails when health reports the database as down, even with a matching SHA", () => {
    const result = checkRelease({
      version: release,
      health: { ok: false, db: "down", mode: "local" },
      rootStatus: 200,
      healthStatus: 503,
      versionStatus: 200,
      expectSha: SHA,
    });
    expect(result.problems).toEqual(["/api/health returned 503 with ok=false"]);
  });

  it("rejects a malformed expected SHA instead of comparing against it", () => {
    const result = checkRelease({
      version: release,
      health: healthy,
      rootStatus: 200,
      healthStatus: 200,
      versionStatus: 200,
      expectSha: "6e07743",
    });
    expect(result.problems).toEqual(["--expect-sha must be a full 40-character lower-case SHA"]);
  });

  it("does not throw on a non-string SHA field", () => {
    const result = checkRelease({
      version: { sha: 123, shortSha: "abc", environment: "production" },
      health: healthy,
      rootStatus: 200,
      healthStatus: 200,
      versionStatus: 200,
    });
    expect(result.problems).toContain("/api/version body is not a release object");
  });
});

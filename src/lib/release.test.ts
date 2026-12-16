import { describe, expect, it } from "vitest";

import { releaseFromEnv } from "./release";

const SHA = "6e07743810b9ce1a6beab9b54d5fee6df0a70ebb";

describe("releaseFromEnv", () => {
  it("reports the injected full commit SHA and its short form", () => {
    expect(releaseFromEnv({ VERCEL_GIT_COMMIT_SHA: SHA, VERCEL_ENV: "production" })).toEqual({
      sha: SHA,
      shortSha: "6e07743",
      environment: "production",
    });
  });

  it("normalises upper-case input to lower case", () => {
    expect(releaseFromEnv({ VERCEL_GIT_COMMIT_SHA: SHA.toUpperCase() }).sha).toBe(SHA);
  });

  it("reports unknown when no SHA is injected, for example on a laptop", () => {
    expect(releaseFromEnv({})).toEqual({
      sha: "unknown",
      shortSha: "unknown",
      environment: "unknown",
    });
  });

  it("rejects values that are not a full 40-character hex SHA", () => {
    for (const bad of ["6e07743", "not-a-sha", `${SHA}00`, `${SHA.slice(0, 39)}z`, "  "]) {
      expect(releaseFromEnv({ VERCEL_GIT_COMMIT_SHA: bad }).sha).toBe("unknown");
    }
  });

  it("maps only the three known deployment environments and rejects anything else", () => {
    expect(releaseFromEnv({ VERCEL_ENV: "preview" }).environment).toBe("preview");
    expect(releaseFromEnv({ VERCEL_ENV: "development" }).environment).toBe("development");
    expect(releaseFromEnv({ VERCEL_ENV: "staging-custom" }).environment).toBe("unknown");
  });

  it("returns only the three public fields, never other host or project values", () => {
    const info = releaseFromEnv({
      VERCEL_GIT_COMMIT_SHA: SHA,
      VERCEL_PROJECT_ID: "prj_should_not_leak",
      VERCEL_ENV: "production",
    });
    expect(Object.keys(info).sort()).toEqual(["environment", "sha", "shortSha"]);
    expect(JSON.stringify(info)).not.toContain("prj_should_not_leak");
  });
});

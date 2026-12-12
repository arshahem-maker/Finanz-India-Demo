import { describe, expect, it } from "vitest";

import { isValidBearer } from "./cron-auth";

describe("isValidBearer", () => {
  const secret = "0123456789abcdef0123456789abcdef";

  it("accepts the exact bearer token", () => {
    expect(isValidBearer(`Bearer ${secret}`, secret)).toBe(true);
  });

  it("rejects a wrong token, a missing header, and a missing configured value", () => {
    expect(isValidBearer(`Bearer ${secret}x`, secret)).toBe(false);
    expect(isValidBearer(`Bearer wrong-value-here-0000000000000000`, secret)).toBe(false);
    expect(isValidBearer(null, secret)).toBe(false);
    expect(isValidBearer(`Bearer ${secret}`, undefined)).toBe(false);
    expect(isValidBearer(`Bearer ${secret}`, "")).toBe(false);
  });

  it("rejects a token sent without the Bearer scheme", () => {
    expect(isValidBearer(secret, secret)).toBe(false);
  });
});

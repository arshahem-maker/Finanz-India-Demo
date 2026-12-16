import { describe, expect, it } from "vitest";

import {
  DEFAULT_CLOCK,
  DEFAULT_SEED,
  defaultScenario,
  encodeScenario,
  parseScenario,
  seededRandom,
} from "./scenario";

describe("seededRandom", () => {
  it("gives the same sequence for the same seed, and a different one for another seed", () => {
    const a = seededRandom(42);
    const b = seededRandom(42);
    const first = [a(), a(), a()];
    expect([b(), b(), b()]).toEqual(first);
    const c = seededRandom(43);
    expect(c()).not.toBe(first[0]);
  });

  it("gives values between 0 and 1", () => {
    const random = seededRandom(DEFAULT_SEED);
    for (let i = 0; i < 1000; i += 1) {
      const value = random();
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });
});

describe("parseScenario", () => {
  it("uses the defaults for an empty query, with no issues", () => {
    const { scenario, issues } = parseScenario({});
    expect(issues).toEqual([]);
    expect(scenario).toEqual(defaultScenario("it-complete"));
    expect(scenario.clock).toBe(DEFAULT_CLOCK);
  });

  it("reads a public preset, its market and its switches", () => {
    const { scenario, issues } = parseScenario({
      preset: "in-first-salary",
      switches: "tax-season",
    });
    expect(issues).toEqual([]);
    expect(scenario.market).toBe("in");
    expect(scenario.switches["tax-season"]).toBe(true);
    expect(scenario.switches["sample-call"]).toBe(false);
  });

  it("refuses an unknown preset, falls back to the default, and says so", () => {
    const { scenario, issues } = parseScenario({ preset: "../../admin" });
    expect(scenario.preset).toBe("it-complete");
    expect(issues).toEqual([{ kind: "unknown_preset", value: "../../admin" }]);
  });

  it("rejects an impossible calendar date", () => {
    const { scenario, issues } = parseScenario({ clock: "2026-02-30" });
    expect(scenario.clock).toBe(DEFAULT_CLOCK);
    expect(issues).toEqual([{ kind: "invalid_clock", value: "2026-02-30" }]);
  });

  it("accepts a leap day and rejects a non-leap one", () => {
    expect(parseScenario({ clock: "2028-02-29" }).issues).toEqual([]);
    expect(parseScenario({ clock: "2027-02-29" }).issues).toHaveLength(1);
  });

  it("rejects a negative or unsafe seed", () => {
    expect(parseScenario({ seed: "-1" }).issues).toEqual([{ kind: "invalid_seed", value: "-1" }]);
    expect(parseScenario({ seed: "1e30" }).issues).toHaveLength(1);
  });

  it("ignores switch names that are not on the allowlist", () => {
    const { scenario, issues } = parseScenario({ switches: "tax-season,drop-table" });
    expect(scenario.switches["tax-season"]).toBe(true);
    expect(issues).toEqual([]);
  });

  it("turns the second switch off and reports the conflict", () => {
    const { scenario, issues } = parseScenario({ switches: "debt-over-40,sample-call" });
    expect(scenario.switches["debt-over-40"]).toBe(true);
    expect(scenario.switches["sample-call"]).toBe(false);
    expect(issues).toEqual([{ kind: "conflict", switches: ["debt-over-40", "sample-call"] }]);
  });
});

describe("encodeScenario", () => {
  it("writes only the preset for the defaults", () => {
    expect(encodeScenario(defaultScenario("in-first-salary")).toString()).toBe(
      "preset=in-first-salary",
    );
  });

  it("round-trips a scenario through the query string", () => {
    const scenario = {
      ...defaultScenario("it-complete"),
      clock: "2027-03-01",
      seed: 7,
      switches: { "tax-season": true, "debt-over-40": false, "sample-call": true },
    };
    const { scenario: back, issues } = parseScenario(encodeScenario(scenario));
    expect(issues).toEqual([]);
    expect(back).toEqual(scenario);
  });

  it("never writes anything but public IDs and plain values", () => {
    const text = encodeScenario(defaultScenario("it-complete")).toString();
    expect(text).not.toMatch(/user|token|email|secret|lead/i);
  });
});

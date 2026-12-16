// Lab scenarios (Radar P03, first slice). Pure and deterministic: the same input always gives the same output.
// A scenario names a public preset and some switches. It never names a learner, a token or a real provider.

export const LAB_MARKETS = ["it", "in"] as const;
export type LabMarket = (typeof LAB_MARKETS)[number];

/** Public preset IDs. Only these can be shared in a URL. Each one maps to fictional fixture data. */
export const PRESETS = {
  "it-complete": { market: "it", label: "Italia, complete" },
  "in-first-salary": { market: "in", label: "India, first salary" },
  "nothing-to-optimize": { market: "in", label: "Nothing to optimize" },
} as const;
export type PresetId = keyof typeof PRESETS;

/** Switches the lab exposes. Each is a boolean with a short label. */
export const SWITCHES = {
  "tax-season": { label: "Tax season" },
  "debt-over-40": { label: "Debt over 40% of income" },
  "sample-call": { label: "Simulated call (never a real call)" },
} as const;
export type SwitchId = keyof typeof SWITCHES;

/**
 * Pairs of switches that cannot both be on in the lab. This is a rule of the lab, not a claim about the product. The second
 * switch is turned off and the conflict is reported, so the learner can see why.
 */
export const CONFLICTS: ReadonlyArray<readonly [SwitchId, SwitchId]> = [
  ["debt-over-40", "sample-call"],
];

export interface Scenario {
  preset: PresetId;
  market: LabMarket;
  /** Fixed clock for the scenario, as a calendar date in market time. Never the real clock. */
  clock: string;
  /** Seed for every random choice in the scenario. */
  seed: number;
  switches: Record<SwitchId, boolean>;
}

export const DEFAULT_CLOCK = "2026-12-16";
export const DEFAULT_SEED = 20261216;

export function defaultScenario(preset: PresetId = "it-complete"): Scenario {
  return {
    preset,
    market: PRESETS[preset].market,
    clock: DEFAULT_CLOCK,
    seed: DEFAULT_SEED,
    switches: { "tax-season": false, "debt-over-40": false, "sample-call": false },
  };
}

/** mulberry32: a small seeded generator. The same seed always gives the same sequence. */
export function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type ParseIssue =
  | { kind: "unknown_preset"; value: string }
  | { kind: "invalid_clock"; value: string }
  | { kind: "invalid_seed"; value: string }
  | { kind: "conflict"; switches: [SwitchId, SwitchId] };

export interface ParseResult {
  scenario: Scenario;
  issues: ParseIssue[];
}

const DATE = /^\d{4}-\d{2}-\d{2}$/;

function isValidDate(value: string): boolean {
  if (!DATE.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

/** Reads a query string. Unknown values fall back to the defaults, and each fallback is reported. */
export function parseScenario(
  query: URLSearchParams | Record<string, string | undefined>,
): ParseResult {
  const get = (key: string) =>
    query instanceof URLSearchParams ? (query.get(key) ?? undefined) : query[key];
  const issues: ParseIssue[] = [];

  const rawPreset = get("preset");
  let preset: PresetId = "it-complete";
  if (rawPreset !== undefined) {
    if (Object.hasOwn(PRESETS, rawPreset)) preset = rawPreset as PresetId;
    else issues.push({ kind: "unknown_preset", value: rawPreset });
  }
  const scenario = defaultScenario(preset);

  const rawClock = get("clock");
  if (rawClock !== undefined) {
    if (isValidDate(rawClock)) scenario.clock = rawClock;
    else issues.push({ kind: "invalid_clock", value: rawClock });
  }

  const rawSeed = get("seed");
  if (rawSeed !== undefined) {
    const seed = Number(rawSeed);
    if (Number.isSafeInteger(seed) && seed >= 0) scenario.seed = seed;
    else issues.push({ kind: "invalid_seed", value: rawSeed });
  }

  const on = get("switches")?.split(",").filter(Boolean) ?? [];
  for (const id of on) {
    if (Object.hasOwn(SWITCHES, id)) scenario.switches[id as SwitchId] = true;
  }

  for (const [first, second] of CONFLICTS) {
    if (scenario.switches[first] && scenario.switches[second]) {
      scenario.switches[second] = false;
      issues.push({ kind: "conflict", switches: [first, second] });
    }
  }
  return { scenario, issues };
}

/** Writes the query string. Only public IDs and plain values are written. Nothing about a learner is ever included. */
export function encodeScenario(scenario: Scenario): URLSearchParams {
  const params = new URLSearchParams();
  params.set("preset", scenario.preset);
  if (scenario.clock !== DEFAULT_CLOCK) params.set("clock", scenario.clock);
  if (scenario.seed !== DEFAULT_SEED) params.set("seed", String(scenario.seed));
  const on = (Object.keys(scenario.switches) as SwitchId[]).filter((id) => scenario.switches[id]);
  if (on.length > 0) params.set("switches", on.join(","));
  return params;
}

import { collect, coverage, presetLinks, type Links, type Target } from "./records";
import type { LabMarket } from "@/lib/lab/scenario";
export const topics = [
  ["Bollette", "Bills", "Fattura", "Bill"],
  ["Soldi dovuti", "Money owed", "Riepilogo pagamenti", "Payment record"],
  ["RC auto", "Motor cover", "Polizza", "Policy"],
  ["Investimenti", "Investing", "Rendiconto", "Statement"],
  ["Mutuo", "Home loan", "Piano rate", "Repayment schedule"],
  ["Spese del conto", "Account spending", "Movimenti", "Transactions"],
  ["Abbonamenti", "Subscriptions", "Rinnovi", "Renewals"],
  ["Commissioni", "Fees", "Estratto conto", "Account statement"],
  ["Tasse", "Tax questions", "Documento fiscale", "Tax document"],
  ["Pensione", "Retirement", "Contributi", "Contributions"],
  ["Famiglia", "Household benefits", "Requisiti", "Eligibility record"],
] as const;
export type Scope = "solo" | "family" | "group";
export type Shared = Exclude<Scope, "solo">;
export type Member = {
  stage: "new" | "preview" | "pending" | "accepted" | "declined" | "removed" | "left";
  fields: number[];
};
export type Settings = {
  area: number[];
  links: Links;
  scope: Scope;
  family: Member;
  group: Member;
  home: "rent" | "own" | "other" | null;
  car: boolean | null;
  dismissed: string[];
  full: boolean;
};
export function defaults(checkup = false): Settings {
  return {
    area: Array.from({ length: checkup ? 7 : 6 }, (_, i) => i),
    links: {},
    scope: "solo",
    family: { stage: "new", fields: [] },
    group: { stage: "new", fields: [] },
    home: null,
    car: null,
    dismissed: [],
    full: false,
  };
}
export const toggle = (list: number[], id: number) =>
  list.includes(id) ? list.filter((n) => n !== id) : [...list, id];
export function memberAction(
  s: Settings,
  scope: Shared,
  stage: Member["stage"],
  fields: number[] = [],
): Settings {
  const prev = s[scope].stage;
  if (
    (stage === "accepted" && prev !== "pending" && prev !== "accepted") ||
    (stage === "pending" && prev !== "preview") ||
    (stage === "declined" && prev !== "pending") ||
    (stage === "left" && prev !== "accepted")
  )
    return s;
  const allowed =
    stage === "accepted" ? [...new Set(fields)].filter((i) => i === 0 || i === 6) : [];
  return { ...s, [scope]: { stage, fields: allowed } };
}
export function permitted(s: Settings, id: number) {
  return (id !== 4 || s.home !== "rent") && (id !== 2 || s.car !== false);
}
export function configure(s: Settings, change: Partial<Pick<Settings, "home" | "car">>) {
  const next = { ...s, ...change };
  next.area = s.area.filter((i) => permitted(next, i));
  return next;
}
export type Signal = {
  key: string;
  area: number;
  baseline: number;
  alternative: number;
  annual: number;
};
export function inspect(
  s: Settings,
  m: LabMarket,
  mode: {
    empty?: boolean;
    limited?: boolean;
    connected?: boolean;
    opportunity?: boolean;
    presets?: Target[];
  } = {},
) {
  const shared = s.scope === "solo" ? null : s[s.scope];
  const allowed = shared ? (shared.stage === "accepted" ? shared.fields : []) : s.area;
  const active = s.area.filter((i) => allowed.includes(i) && permitted(s, i));
  const presets: Target[] = [...(mode.presets ?? [])];
  if (mode.connected) presets.push("bank");
  if (mode.opportunity) presets.push("bill");
  const links = presetLinks(m, s.links, presets, mode.limited);
  const records = shared ? [] : collect(links);
  const sources = mode.limited ? [] : shared ? allowed : coverage(records);
  const covered = active.filter((i) => sources.includes(i));
  const items: Signal[] = [];
  const examples: Record<number, number[]> =
    m === "it"
      ? { 0: [8600, 7900], 6: [1400, 900], 7: [500, 300] }
      : { 0: [250000, 225000], 6: [49900, 29900], 7: [15000, 10000] };
  if (!mode.empty)
    for (const area of covered) {
      const prices = examples[area];
      const key = s.scope + "-" + area;
      if (!prices || s.dismissed.includes(key)) continue;
      const alternative = prices[1];
      const baseline =
        records.find(
          (r) =>
            r.kind === ({ 0: "bill", 6: "subscription", 7: "fee" } as Record<number, string>)[area],
        )?.minor ?? prices[0];
      if (baseline <= alternative) continue;
      items.push({ key, area, baseline, alternative, annual: (baseline - alternative) * 12 });
    }
  items.sort((a, b) => b.annual - a.annual);
  return {
    active,
    covered,
    sources,
    items,
    links: shared ? {} : links,
    records,
    annual: items.reduce((sum, i) => sum + i.annual, 0),
  };
}

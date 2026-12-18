import { z } from "zod";
import type { LabMarket } from "@/lib/lab/scenario";
import { rank, sampleEvidence, type Id, type Evidence } from "./rules";
import type { Entry } from "./records";
const status = z.enum([
  "new",
  "opened",
  "started",
  "snoozed",
  "uninterested",
  "completed",
  "dismissed",
]);
const stamp = z.object({ state: status, day: z.iso.date(), wake: z.iso.date().optional() });
const hour = z.number().int().min(0).max(23);
const settings = z.object({
  cards: z.record(z.string().max(8), stamp),
  news: z.boolean(),
  permission: z.enum(["unknown", "allowed", "denied"]),
  from: hour,
  to: hour,
  lastAlert: z.iso.date().optional(),
  delivered: z.array(z.string().max(32)).max(100),
});
export type FeedState = z.infer<typeof settings>;
export type Phase = z.infer<typeof status>;
export const initialFeed = (): FeedState => ({
  cards: {},
  news: false,
  permission: "unknown",
  from: 22,
  to: 7,
  delivered: [],
});
export function restoreFeed(raw: string | null) {
  try {
    return settings.parse(JSON.parse(raw ?? "null"));
  } catch {
    return initialFeed();
  }
}
export const after = (date: string, n: number) =>
  new Date(Date.parse(date) + n * 86400000).toISOString().slice(0, 10);
export function mark(state: FeedState, id: Id, phase: Phase, day: string, delay = 1) {
  return {
    ...state,
    cards: {
      ...state.cards,
      [id]: { state: phase, day, wake: phase === "snoozed" ? after(day, delay) : undefined },
    },
  };
}
export function lifecycle(
  e: Evidence,
  state: FeedState,
  day: string,
): Phase | "expired" | "withdrawn" {
  if (!e.active || !e.approved || !e.present) return "withdrawn";
  if (day >= e.expires) return "expired";
  const saved = state.cards[e.id];
  if (!saved || saved.day < e.date) return "new";
  if (saved.state === "snoozed" && saved.wake && day >= saved.wake) return "opened";
  return saved.state;
}
export function canNotify(state: FeedState, e: Evidence, day: string, h: number) {
  const quiet =
    state.from > state.to ? h >= state.from || h < state.to : h >= state.from && h < state.to;
  return (
    state.permission === "allowed" &&
    !quiet &&
    lifecycle(e, state, day) === "new" &&
    e.date <= day &&
    !state.delivered.includes(e.origin + e.date)
  );
}
export type FeedMode = {
  base?: string;
  queue?: Evidence[];
  headlines?: boolean;
  news?: number;
  recap?: number;
  tip?: number;
  follow?: string;
  empty?: boolean;
};
export function buildFeed(
  m: LabMarket,
  day: string,
  rows: Entry[],
  active: number[],
  state: FeedState,
  opt: FeedMode = {},
) {
  const base = opt.base ?? "2026-12-16";
  const choices: Id[] = ["C6", "I4", "B6"];
  if (active.includes(0) && rows.some((r) => r.kind === "bill")) choices.unshift("B4");
  if (active.includes(1) && rows.some((r) => r.kind === "instalment")) choices.unshift("D1*");
  if (active.includes(9) && rows.some((r) => r.kind === "retirement")) choices.unshift("P1*");
  if (opt.tip) choices.unshift(opt.tip === 1 ? "P1*" : "D1*");
  const first = new Map<Id, Evidence>();
  for (const e of [...(opt.queue ?? []), ...choices.map((id) => sampleEvidence(id, m, base))])
    if (!first.has(e.id)) first.set(e.id, e);
  const all = opt.empty ? [] : [...first.values()];
  const available = all.filter((e) =>
    ["new", "opened", "started"].includes(lifecycle(e, state, day)),
  );
  const live = rank(available, m, day);
  if (opt.tip) {
    const target = opt.tip === 1 ? "P1*" : "D1*";
    live.sort((a, b) => Number(b.id === target) - Number(a.id === target));
  }
  return { live, all, archive: all.filter((e) => !available.includes(e)) };
}

import type { Entry } from "./records";
export const sections = {
  recap: ["Recap", "Recap"],
  budget: ["Budget", "Budget"],
  wallet: ["Portafoglio", "Wallet"],
  invest: ["Investi", "Investing"],
  autopilot: ["Autopilot", "Autopilot"],
  bills: ["Bollette", "Bills"],
  insurance: ["Assicurazioni", "Insurance"],
  debt: ["Rate", "EMIs"],
  payslip: ["Busta paga", "Payslip"],
  pension: ["Pensione", "Pension"],
  loans: ["Mutui", "Home loans"],
  tax: ["Tasse", "Taxes"],
  connections: ["Collegamenti", "Connections"],
  projection: ["Proiezione", "Projection"],
} as const;
export type Section = keyof typeof sections;
export const sectionIds = Object.keys(sections) as Section[];
export const findSection = (name: string | null) => sectionIds.find((id) => id === name) ?? "recap";
export const rowId = (entry: Entry) =>
  [entry.source, entry.revision, entry.kind, entry.id].join("/");
export function parseAmount(value: string) {
  const match = /^(\d{1,8})(?:[.,](\d{1,2}))?$/.exec(value.trim());
  return match ? Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0")) : null;
}
export const isAsset = (e: Entry) => ["balance", "holding", "retirement"].includes(e.kind);
export function movement(e: Entry) {
  if (isAsset(e) || e.kind === "transfer") return 0;
  return ["income", "refund"].includes(e.kind) ? e.minor : -e.minor;
}
export function summary(entries: Entry[], today: string) {
  const current = entries.filter((e) => e.date <= today);
  const assets = current.filter(isAsset);
  const rows = current.filter((e) => !isAsset(e) && e.date.slice(0, 7) === today.slice(0, 7));
  const sum = (list: Entry[]) => list.reduce((v, r) => v + r.minor, 0);
  const income = sum(rows.filter((e) => e.kind === "income"));
  const flow = rows.reduce((v, e) => v + movement(e), 0);
  const expense = income - flow;
  const liquid = sum(assets.filter((e) => e.kind === "balance"));
  const transfers = rows.filter((e) => e.kind === "transfer");
  const unmatched = transfers.filter(
    (e) =>
      !transfers.some(
        (t) =>
          t.id === e.related &&
          t.related === e.id &&
          e.minor === -t.minor &&
          t.account !== e.account,
      ),
  );
  return { assets, total: sum(assets), liquid, income, expense, flow, rows, unmatched };
}
export function project(opening: number, monthly: number, rate: number) {
  if (
    !Number.isSafeInteger(opening) ||
    opening < 0 ||
    !Number.isSafeInteger(monthly) ||
    monthly < 0 ||
    !Number.isFinite(rate) ||
    rate < -10 ||
    rate > 15
  )
    return [];
  let end = opening;
  const table = [];
  for (let year = 1; year <= 30; year++) {
    const start = end;
    for (let month = 1; month <= 12; month++) {
      end += Math.round((end * rate) / 1200) + monthly;
      if (!Number.isSafeInteger(end)) return [];
    }
    table.push({ year, start, paid: monthly * 12, growth: end - start - monthly * 12, end });
  }
  return table;
}
export function propose(flow: number, liquid: number, buffer: number, weekly: boolean) {
  const disposable = Math.max(0, Math.min(flow, liquid) - buffer);
  return weekly ? Math.floor((disposable * 12) / 52) : disposable;
}
export type Plan = {
  buffer: number;
  weekly: boolean;
  paused: boolean;
  history: { date: string; minor: number }[];
};
export type WalletState = {
  manual: Entry[];
  corrections: Record<string, number>;
  plan?: Plan;
  limit?: number;
};
export const initialWallet = (): WalletState => ({ manual: [], corrections: {} });
export function corrected(entries: Entry[], state: WalletState) {
  return [...entries, ...state.manual].map((e) => ({
    ...e,
    minor: state.corrections[rowId(e)] ?? e.minor,
  }));
}

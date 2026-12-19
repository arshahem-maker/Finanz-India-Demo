import type { LabMarket } from "@/lib/lab/scenario";
import type { Entry } from "./records";
export const themes = [
  [
    "Aster",
    "Chip per l’IA",
    "AI hardware",
    "Più calcolo può aumentare la domanda di chip. Scorte e concorrenza possono cambiare i margini.",
    "Computing demand may lift chip orders. Excess stock and competition can squeeze margins.",
  ],
  [
    "Luma",
    "Acquisti online in America Latina",
    "Latin American online shopping",
    "I pagamenti mobili possono sostenere le vendite. Rischi di cambio e concentrazione regionale.",
    "Mobile payments may support online sales. Currency moves and regional concentration matter.",
  ],
  [
    "Orbe",
    "Diversificazione globale",
    "Global diversification",
    "Più regioni e attività riducono la dipendenza da un nome, ma possono scendere insieme.",
    "Different regions and assets reduce single-name exposure. They can still fall together.",
  ],
  [
    "Volt",
    "Domanda di elettricità",
    "Electricity demand",
    "I centri dati richiedono energia. Costi di rete e permessi possono frenare i progetti.",
    "Data centres need power. Grid costs and permits may delay projects.",
  ],
  [
    "Vela",
    "Marchi premium",
    "Premium brands",
    "Prezzi più alti aiutano solo se i clienti restano. La domanda può calare.",
    "Higher prices help only if buyers stay. Demand may weaken across the sector.",
  ],
  [
    "Meridian",
    "Grandi società USA",
    "Large US companies",
    "Un paniere ampio può dipendere da pochi grandi titoli. Le ponderazioni cambiano.",
    "Even a broad basket may depend on a few large names. Weights can change.",
  ],
  [
    "Nadir",
    "Prezzo non disponibile",
    "Unpriced holding",
    "Nessun prezzo di esempio disponibile.",
    "No sample price available.",
  ],
] as const;
export type Region = "local" | "latam" | "us" | "empty";
export type Context = { market: LabMarket; region: Region; day: string; stamp: string };
export const currency = (c: Context) =>
  c.region === "us" ? "USD" : c.region === "latam" ? "BRL" : c.market === "it" ? "EUR" : "INR";
export function quote(c: Context, id: number) {
  if (!Number.isInteger(id) || id < 0 || id > 5) return null;
  return (
    [8800, 2600, 5100, 3300, 10600, 9690][id] * { USD: 1, EUR: 1, BRL: 4, INR: 10 }[currency(c)]
  );
}
export const tradable = (c: Context) => c.region === "us" && c.market === "it";
export const stale = (c: Context) =>
  !Number.isFinite(Date.parse(c.day) - Date.parse(c.stamp)) ||
  c.day < c.stamp ||
  Date.parse(c.day) - Date.parse(c.stamp) > 3 * 86400000;
export const factor = 1000000;
export function quantity(text: string) {
  const parts = /^(\d{1,5})(?:[.,](\d{1,6}))?$/.exec(text.trim());
  if (!parts) return null;
  const n = Number(parts[1]) * factor + Number((parts[2] ?? "").padEnd(6, "0"));
  return n > 0 ? n : null;
}
export function value(units: number, price: number) {
  return Number((BigInt(units) * BigInt(price) + BigInt(500000)) / BigInt(1000000));
}
export type Trade = {
  seq: number;
  id: number;
  amount: number;
  units: number;
  price: number;
  cost: number;
  fee: number;
  day: string;
  stamp: string;
  reversed?: string;
};
export type Holding = { id: number; units: number; basis: number | null; day: string };
export type Portfolio = {
  manual: Holding[];
  history: Holding[];
  watch: number[];
  trades: Trade[];
  target: number | null;
};
export const emptyPortfolio = (): Portfolio => ({
  manual: [],
  history: [],
  watch: [],
  trades: [],
  target: null,
});
export const cash = (p: Portfolio) =>
  p.trades.reduce((sum, r) => sum - (r.reversed ? 0 : r.cost + r.fee), 100000);
export function preview(
  c: Context,
  p: Portfolio,
  id: number,
  amount: number,
): Trade | "unsupported" | "stale" | "amount" | "funds" {
  const price = quote(c, id);
  if (!tradable(c) || price === null) return "unsupported";
  if (stale(c)) return "stale";
  if (!Number.isSafeInteger(amount) || amount < 1) return "amount";
  const fee = 50;
  if (amount + fee > cash(p)) return "funds";
  const units = Math.floor((amount * factor) / price),
    cost = value(units, price);
  if (cost < 1 || cost > amount) return "amount";
  return {
    seq: p.trades.length + 1,
    id,
    amount,
    units,
    price,
    cost,
    fee,
    day: c.day,
    stamp: c.stamp,
  };
}
export function confirmTrade(c: Context, p: Portfolio, draft: Trade) {
  const r = preview(c, p, draft.id, draft.amount);
  if (
    typeof r === "string" ||
    r.seq !== draft.seq ||
    r.price !== draft.price ||
    r.day !== draft.day ||
    r.stamp !== draft.stamp ||
    r.units !== draft.units ||
    r.cost !== draft.cost ||
    r.fee !== draft.fee
  )
    return p;
  return { ...p, trades: [...p.trades, r] };
}
export function reverse(c: Context, p: Portfolio, seq: number) {
  const row = p.trades.find((r) => r.seq === seq);
  if (!tradable(c) || !row || row.reversed || row.day > c.day) return p;
  return { ...p, trades: p.trades.map((r) => (r === row ? { ...r, reversed: c.day } : r)) };
}
export function manual(p: Portfolio, r: Holding) {
  if (
    !themes[r.id] ||
    !Number.isSafeInteger(r.units) ||
    r.units < 0 ||
    r.units >= 100000 * factor ||
    (r.basis !== null && (!Number.isSafeInteger(r.basis) || r.basis < 0))
  )
    return p;
  const existing = p.manual.find((h) => h.id === r.id);
  if ((!existing && !r.units) || (existing?.units === r.units && existing.basis === r.basis))
    return p;
  return {
    ...p,
    history: [...p.history, r],
    manual: [...p.manual.filter((h) => h.id !== r.id), ...(r.units ? [r] : [])],
  };
}
export function watch(p: Portfolio, id: number) {
  if (!themes[id]) return p;
  return { ...p, watch: p.watch.includes(id) ? p.watch.filter((i) => i !== id) : [...p.watch, id] };
}
export type Position = {
  key: string;
  account: "broker" | "manual" | "paper";
  id: number | null;
  name: string;
  units: number;
  basis: number | null;
  marketValue: number | null;
  stamp: string;
};
export function positions(c: Context, p: Portfolio, entries: Entry[]) {
  const rows: Position[] = [];
  if (c.region === "local")
    for (const e of entries) {
      if (
        e.source !== "broker" ||
        e.kind !== "holding" ||
        !e.units ||
        e.currency !== currency(c) ||
        e.date > c.day ||
        rows.some((r) => r.key === "broker-" + e.id)
      )
        continue;
      rows.push({
        key: "broker-" + e.id,
        id: null,
        name: e.merchant,
        units: e.units,
        marketValue: e.minor,
        basis: null,
        stamp: e.date,
        account: "broker",
      });
    }
  for (const h of p.manual) {
    const price = quote(c, h.id);
    rows.push({
      key: "manual-" + h.id,
      id: h.id,
      name: themes[h.id][0],
      units: h.units / factor,
      basis: h.basis,
      marketValue: price === null ? null : value(h.units, price),
      account: "manual",
      stamp: c.stamp,
    });
  }
  if (tradable(c))
    for (const id of themes.keys()) {
      const trades = p.trades.filter((r) => r.id === id && !r.reversed);
      if (!trades.length) continue;
      rows.push({
        key: "paper-" + id,
        id,
        name: themes[id][0],
        units: trades.reduce((a, r) => a + r.units, 0) / factor,
        basis: trades.reduce((a, r) => a + r.cost + r.fee, 0),
        marketValue: trades.reduce((a, r) => a + r.cost, 0),
        stamp: c.stamp,
        account: "paper",
      });
    }
  return rows;
}
export const windows = [1, 7, 30, 90, 365, 730];
export function snapshot(rows: Position[], period: number) {
  const total = rows.reduce((s, r) => s + (r.marketValue ?? 0), 0);
  const missing = rows.filter((r) => r.marketValue === null).length;
  // Reprice today's known quantities on a fictional price path. Never infer historical broker values.
  const priced = rows.filter((r) => r.id !== null && r.marketValue !== null);
  const end = priced.reduce((s, r) => s + r.marketValue!, 0);
  const moves = [-1200, 240, 80, 330, 600, -310];
  const points = Array.from({ length: 9 }, (_, i) =>
    priced.reduce((v, r) => {
      const move = moves[r.id!] * [1, 0.7, 0.5, 1.1, 1.4, 1.7][period];
      const start = r.marketValue! / (1 + move / 10000);
      const line = start + ((r.marketValue! - start) * i) / 8;
      return (
        v + Math.round(line * (1 + [0, 0.008, -0.011, 0.013, -0.009, 0.004, -0.007, 0.002, 0][i]))
      );
    }, 0),
  );
  return {
    total,
    missing,
    points,
    delta: end ? end - points[0] : null,
    percent: points[0] ? (100 * (end - points[0])) / points[0] : null,
  };
}

import { z } from "zod";
import type { LabMarket } from "@/lib/lab/scenario";
import { money } from "./model";
import { after } from "./feed-model";
export const products = [
  ["Luce", "Electricity", "kWh"],
  ["Gas", "Gas", "m³"],
  ["Internet", "Internet", "GB"],
  ["Telefonia", "Phone", "GB"],
  ["RC auto", "Motor", ""],
  ["Casa", "Home", ""],
  ["Responsabilità", "Liability", ""],
  ["Vita", "Life", ""],
] as const;
export type Product = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
export const bills: Product[] = [0, 1, 2, 3],
  covers: Product[] = [4, 5, 6, 7];
export const dates = (a: string, b: string) =>
  Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
export const cadence = 7;
export type Bill = {
  provider: string;
  start: string;
  end: string;
  units: number;
  rate: number;
  fixed: number;
  tax: number;
};
export function sampleBill(id: Product, m: LabMarket, day: string): Bill {
  const it = m === "it";
  return {
    provider: it ? "Sole Demo" : "Pipal Demo",
    start: after(day, -30),
    end: after(day, -1),
    units: [200, 80, 100, 30][id],
    rate: (it ? [142, 800, 110, 200] : [7500, 54000, 1500, 3000])[id],
    fixed: it ? 800 : 12000,
    tax: it ? 300 : 5000,
  };
}
export function verified(b: Bill, day: string) {
  return (
    ["Sole Demo", "Pipal Demo", "Nova Demo"].includes(b.provider) &&
    z.iso.date().safeParse(b.start).success &&
    z.iso.date().safeParse(b.end).success &&
    b.end <= day &&
    b.start <= b.end &&
    dates(b.start, b.end) < 366 &&
    [b.units, b.rate, b.fixed, b.tax].every(
      (n) => Number.isSafeInteger(n) && n >= 0 && n <= 1000000,
    ) &&
    b.rate > 0
  );
}
export function compare(b: Bill, day: string, offer: number | null, charge: number, fee: number) {
  if (
    !verified(b, day) ||
    offer === null ||
    ![charge, offer, fee].every((n) => Number.isSafeInteger(n) && n >= 0 && n <= 1000000) ||
    dates(b.end, day) > 90
  )
    return null;
  const period = dates(b.start, b.end) + 1;
  const annual = (rate: number, fixed: number) =>
    Math.round(((b.units * rate + 10 * (fixed + b.tax)) * 365) / (period * 10));
  const base = annual(b.rate, b.fixed),
    ongoing = annual(offer, charge),
    year = ongoing + fee;
  return {
    base,
    year,
    saving: base - year,
    units: Math.round((b.units * 365) / period),
    period,
    payback: base > ongoing ? Math.ceil((12 * fee) / (base - ongoing)) : null,
    second: annual(b.rate, charge),
  };
}
export type Terms = {
  premium: number;
  excess: number | null;
  sum: number;
  exclusion: string | null;
  limit: number;
  start: string;
  end: string;
};
export function policy(id: Product, m: LabMarket, day: string): Terms {
  const it = m === "it";
  return {
    premium: (it ? [520, 180, 90, 320] : [16500, 4500, 2100, 8000])[id - 4] * 100,
    excess: it ? 25000 : 500000,
    sum: (it ? 150000 : 1000000) * 100,
    exclusion: id === 7 ? "sport" : "intent",
    limit: 2,
    start: after(day, -277),
    end: after(day, 88),
  };
}
export function equivalent(a: Terms, b: Terms) {
  return (
    a.excess !== null &&
    a.exclusion !== null &&
    a.start < a.end &&
    (["excess", "exclusion", "sum", "limit", "start", "end"] as const).every((k) => a[k] === b[k])
  );
}
export const events = {
  added: ["Verificato", "Verified"],
  linked: ["Radar attivo", "Radar linked"],
  unlinked: ["Radar disattivato", "Radar unlinked"],
  saved: ["Confronto salvato", "Comparison saved"],
  declined: ["Rifiutato", "Declined"],
  requested: ["Richiamata simulata", "Sample callback"],
  cancelled: ["Annullata", "Cancelled"],
  finished: ["Completata · simulazione", "Completed · simulation"],
  removed: ["Rimosso", "Removed"],
  edited: ["Modificato", "Edited"],
  reminder: ["Promemoria attivo", "Reminder on"],
  off: ["Promemoria disattivato", "Reminder off"],
};
export type Action = keyof typeof events;
export type Document = {
  id: Product;
  date: string;
  bill?: Bill;
  terms?: Terms;
  linked: boolean;
  reminder: boolean;
  result?: Action;
  difference?: number;
  appointment?: string;
  comparison?: string;
};
type Receipt = { day: string; id: Product; action: Action };
export type Folder = { docs: Partial<Record<Product, Document>>; receipts: Receipt[] };
export const initialFolder = (): Folder => ({ docs: {}, receipts: [] });
export function change(
  f: Folder,
  id: Product,
  action: Action,
  day: string,
  patch: Partial<Document> = {},
): Folder {
  const old = f.docs[id];
  if ((action === "added") === !!old) return f;
  if (
    old?.appointment &&
    !(["cancelled", "finished", "removed", "unlinked"] as Action[]).includes(action)
  )
    return f;
  if ((action === "cancelled" || action === "finished") && !old?.appointment) return f;
  if (action === "requested" && (!patch.appointment || patch.appointment <= day)) return f;
  if ((action === "linked" && old?.linked) || (action === "unlinked" && !old?.linked)) return f;
  const docs = { ...f.docs };
  const receipts = [...f.receipts];
  const doc: Document = old ? { ...old } : { id, date: day, linked: false, reminder: false };
  if (action === "removed" || action === "unlinked") {
    if (doc.appointment) receipts.unshift({ day, id, action: "cancelled" });
    doc.appointment = undefined;
    doc.reminder = false;
    doc.linked = false;
  }
  if (action === "linked") doc.linked = true;
  if (action === "reminder" || action === "off") doc.reminder = action === "reminder";
  if (action === "cancelled" || action === "finished") doc.appointment = undefined;
  if (action === "edited" || action === "declined" || action === "unlinked") {
    doc.comparison = undefined;
    doc.difference = undefined;
  }
  if (!["reminder", "off", "linked"].includes(action)) doc.result = action;
  if (action === "removed") delete docs[id];
  else docs[id] = { ...doc, ...patch };
  return { docs, receipts: [{ day, id, action }, ...receipts].slice(0, 60) };
}
export function status(d: Document, m: LabMarket, day: string) {
  const l = m === "it" ? 0 : 1;
  const days = d.terms ? dates(day, d.terms.end) : 0;
  const stale = (d.bill && dates(d.bill.end, day) > 90) || (d.terms && days < 0);
  return [
    products[d.id][l],
    events[d.result ?? "added"][l],
    stale
      ? l
        ? "Review expired"
        : "Verifica scaduta"
      : d.difference !== undefined
        ? (d.difference < 0
            ? l
              ? "Extra cost "
              : "Costo maggiore "
            : l
              ? "Potential "
              : "Potenziale ") + money(m, Math.abs(d.difference))
        : "",
    d.appointment,
    d.reminder && days >= 0 ? (l ? "Renewal " : "Rinnovo ") + d.terms?.end : "",
  ]
    .filter(Boolean)
    .join(" · ");
}

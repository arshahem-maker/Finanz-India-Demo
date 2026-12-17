import { z } from "zod";
import type { LabMarket } from "@/lib/lab/scenario";

export const targets = [
  "bank",
  "bill",
  "broker",
  "cover",
  "mail",
  "pay",
  "pension",
  "tax",
] as const;
export type Target = (typeof targets)[number];
export const sourceLabels: Record<Target, [string, string, string, string]> = {
  bank: [
    "Conto",
    "Bank",
    "Saldo, rate e movimenti per il riepilogo.",
    "Balance, instalments and transactions for your recap.",
  ],
  bill: [
    "Bollette",
    "Bills",
    "Totale mensile per confrontare i costi.",
    "Monthly total to compare costs.",
  ],
  broker: [
    "Broker",
    "Broker",
    "Valore delle posizioni per il portafoglio.",
    "Holding values for the sample portfolio.",
  ],
  cover: [
    "Assicurazioni",
    "Insurance",
    "Premio e rinnovo per il promemoria.",
    "Premium and renewal for a reminder.",
  ],
  mail: [
    "Mail",
    "Mail",
    "Solo la ricevuta fittizia di un abbonamento.",
    "Only the fictional subscription receipt.",
  ],
  pay: ["Busta paga", "Payslip", "Stipendio netto per il budget.", "Take-home pay for the budget."],
  pension: [
    "Pensione",
    "Pension",
    "Posizione previdenziale per il riepilogo.",
    "Retirement balance for your recap.",
  ],
  tax: [
    "Cassetto fiscale",
    "Tax",
    "Totale di esempio per la verifica.",
    "Sample amount for a tax review.",
  ],
};
const kinds = [
  "balance",
  "purchase",
  "income",
  "transfer",
  "refund",
  "instalment",
  "mortgage",
  "bill",
  "holding",
  "renewal",
  "subscription",
  "fee",
  "retirement",
  "tax",
] as const;
type Kind = (typeof kinds)[number];
const permissions: Record<Target, readonly Kind[]> = {
  bank: ["balance", "purchase", "income", "transfer", "refund", "instalment", "mortgage", "fee"],
  bill: ["bill"],
  broker: ["holding"],
  cover: ["renewal"],
  mail: ["subscription"],
  pay: ["income"],
  pension: ["retirement"],
  tax: ["tax"],
};
const token = z.string().regex(/^[a-z0-9-]{1,48}$/);
const row = z
  .object({
    id: token,
    kind: z.enum(kinds),
    date: z.iso.date(),
    merchant: z
      .string()
      .trim()
      .min(1)
      .max(64)
      .regex(/^[\p{L}\p{M}\p{N} .&'-]+$/u),
    minor: z.number().int().min(-10000000000).max(10000000000),
    currency: z.enum(["INR", "EUR"]),
    account: z.enum(["current", "savings", "brokerage", "retirement", "other"]),
    related: token.optional(),
    frequency: z.enum(["monthly", "annual"]).optional(),
    next: z.iso.date().optional(),
    unitPriceMinor: z.number().int().positive().max(100000).optional(),
    units: z.number().positive().max(1000000).optional(),
  })
  .strict();
export type Row = z.infer<typeof row>;
export type Entry = Row & { source: Target; revision: number };
export const currency = (m: LabMarket) => (m === "it" ? "EUR" : "INR");
export function normalize(raw: unknown, m: LabMarket, source: Target, revision: number): Entry[] {
  const rows = z.array(row).min(1).max(100).parse(raw);
  return rows.map((item) => {
    if (item.currency !== currency(m) || !permissions[source].includes(item.kind))
      throw Error("Wrong market or source");
    if ((item.kind === "refund" || item.kind === "transfer") && !item.related)
      throw Error("Missing linked record");
    if (
      ["mortgage", "instalment", "subscription", "renewal"].includes(item.kind) &&
      (!item.next || !item.frequency || item.next < item.date)
    )
      throw Error("Missing schedule");
    if (item.kind === "holding" && !item.units) throw Error("Missing units");
    if (item.kind !== "transfer" && item.kind !== "balance" && item.minor < 0)
      throw Error("Invalid sign");
    return { ...item, source, revision };
  });
}
export function fixture(m: LabMarket, target: Target, revision = 1): Entry[] {
  const it = m === "it";
  const item = (
    id: string,
    kind: Kind,
    eur: number,
    inr: number,
    merchant: string,
    extra: Partial<Row> = {},
  ): Row => ({
    id,
    kind,
    minor: it ? eur : inr,
    currency: currency(m),
    date: "2026-12-01",
    merchant,
    account: "other",
    ...extra,
  });
  const monthly = { frequency: "monthly" as const, next: "2027-01-01" };
  const salary = item("pay-dec", "income", 180000, 3500000, it ? "Stipendio" : "Salary", {
    account: "current",
  });
  const data: Record<Target, Row[]> = {
    bank: [
      item("current", "balance", 423971, 2800000, it ? "Conto" : "Current", { account: "current" }),
      item("savings", "balance", 612000, 5000000, it ? "Risparmio" : "Savings", {
        account: "savings",
      }),
      salary,
      item("groceries", "purchase", 32000, 650000, it ? "Spesa" : "Groceries", {
        account: "current",
      }),
      item("return", "refund", 2000, 15000, it ? "Rimborso" : "Refund", {
        related: "groceries",
        account: "current",
      }),
      item("send", "transfer", -10000, -50000, it ? "Giroconto" : "Transfer", {
        related: "receive",
        account: "current",
      }),
      item("receive", "transfer", 10000, 50000, it ? "Giroconto" : "Transfer", {
        related: "send",
        account: "savings",
      }),
      item("emi", "instalment", 8500, 300000, it ? "Rata" : "EMI", monthly),
      item("loan", "mortgage", 72000, 1100000, it ? "Mutuo" : "Home loan", monthly),
      item("fee", "fee", 500, 15000, it ? "Canone" : "Account fee", monthly),
    ],
    bill: [
      item(
        "power",
        "bill",
        8600 + (revision - 1) * 100,
        250000 + (revision - 1) * 1000,
        it ? "Elettricità" : "Electricity",
        { ...monthly, unitPriceMinor: it ? 24 : 750 },
      ),
    ],
    broker: [
      item("fund", "holding", 630000, 2400000, it ? "Quota demo" : "Sample holding", {
        units: 30,
        account: "brokerage",
      }),
    ],
    cover: [
      item("motor", "renewal", 48000, 1200000, it ? "Premio auto" : "Motor premium", {
        next: "2027-12-01",
        frequency: "annual",
      }),
    ],
    mail: [
      item("stream", "subscription", 1400, 49900, it ? "Abbonamento" : "Subscription", monthly),
    ],
    pay: [salary],
    pension: [
      item("retirement", "retirement", 500000, 1500000, it ? "Pensione" : "Retirement", {
        account: "retirement",
      }),
    ],
    tax: [item("tax", "tax", 10200, 450000, it ? "Imposta" : "Tax")],
  };
  return normalize(data[target], m, target, revision);
}
export type Status =
  "ready" | "partial" | "failed" | "expired" | "revoked" | "stale" | "disconnected";
export type Link = { status: Status; revision: number; records: Entry[] };
export type Links = Partial<Record<Target, Link>>;
export const isReady = (link?: Link) => link?.status === "ready";
export function collect(links: Links) {
  const unique = new Map<string, Entry>();
  for (const target of targets) {
    const link = links[target];
    if (!link || !isReady(link)) continue;
    for (const entry of link.records) {
      const key = entry.currency + "-" + entry.kind + "-" + entry.id;
      if (!unique.has(key)) unique.set(key, entry);
    }
  }
  return [...unique.values()];
}
export function coverage(rows: Entry[]) {
  const kinds = new Set(rows.map((r) => r.kind));
  return (
    [
      "bill",
      "instalment",
      "renewal",
      "holding",
      "mortgage",
      "purchase",
      "subscription",
      "fee",
      "tax",
      "retirement",
    ] as const
  ).flatMap((k, i) => (kinds.has(k) ? [i] : []));
}
export const funnelAreas = [0, 8, 2, 1, 4, 9];
export function providerPage(m: LabMarket, target: Target, revision: number, offset = 0) {
  const all = fixture(m, target, revision);
  const rows = all.slice(offset, offset + 4);
  return { rows, next: offset + rows.length < all.length ? offset + rows.length : null };
}
export function changeLink(links: Links, target: Target, link: Link): Links {
  if ((links[target]?.revision ?? 0) >= link.revision) return links;
  return { ...links, [target]: { ...link, records: link.status === "ready" ? link.records : [] } };
}
export async function reviewFile(file: File, m: LabMarket, target: Target, rev: number) {
  if (
    file.size > 32768 ||
    !file.name.toLowerCase().endsWith(".json") ||
    !["", "application/json"].includes(file.type)
  )
    throw Error("Unsupported file");
  return normalize(JSON.parse(await file.text()), m, target, rev);
}
export function presetLinks(m: LabMarket, base: Links, presets: Target[] = [], limited = false) {
  if (limited) return {};
  const links = { ...base };
  for (const target of presets)
    if (!links[target])
      links[target] = { status: "ready", revision: 1, records: fixture(m, target) };
  return links;
}

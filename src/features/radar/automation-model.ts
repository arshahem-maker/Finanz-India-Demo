import { z } from "zod";
import type { LabMarket } from "@/lib/lab/scenario";
import type { Target } from "./records";
import { after } from "./feed-model";

export const categories = [
  ["Soldi", "Money"],
  ["Bollette", "Bills"],
  ["Tasse", "Taxes"],
  ["Acquisti", "Purchases"],
  ["Mercati", "Market"],
] as const;
type Template = [string, string, number, Target | null, number, number, string, string];
export const templates: Template[] = [
  ["Arriva lo stipendio", "Salary arrives", 0, "bank", 1, 1, "entrate", "credits"],
  ["Lunedì mattina", "Monday morning", 0, "bank", 1, 1, "lunedì", "Mondays"],
  ["Rincaro abbonamento", "Subscription increase", 1, "mail", 1, 1, "%", "%"],
  ["Saldo sotto soglia", "Low balance", 0, "bank", 500, 5000, "€", "₹"],
  ["Addebiti simili", "Similar charges", 0, "bank", 2, 2, "addebiti", "charges"],
  ["Aumento utenze", "Utility increase", 1, "bill", 15, 15, "%", "%"],
  ["Fine tariffa fissa", "Fixed tariff expiry", 1, "bill", 30, 30, "giorni", "days"],
  ["Scadenza fiscale", "Tax deadline", 2, "tax", 7, 7, "giorni", "days"],
  ["Possibile bonus", "Potential benefit", 2, "tax", 2, 2, "requisiti", "criteria"],
  ["Prezzo volo in calo", "Tracked flight discount", 3, null, 5, 5, "%", "%"],
  ["Cashback maggiore", "Cashback increase", 3, null, 1, 1, "punti %", "pp"],
  ["Risparmio Radar", "Radar savings", 0, "bill", 5, 100, "€", "₹"],
  [
    "Variazione tassi deposito",
    "Deposit rate change",
    4,
    null,
    25,
    25,
    "punti base",
    "basis points",
  ],
  ["Calo tasso mutuo", "Mortgage rate drop", 4, "bank", 25, 25, "punti base", "basis points"],
  ["Notizia seguita", "Followed news", 4, null, 1, 1, "articoli", "stories"],
];
export const topics = categories.map((_, i) => i);
const day = z.iso.date(),
  id = z.number().int().min(0).max(14),
  limit = z.number().int().min(1).max(1000000);
const level = z.number().int().min(0).max(2);
const pref = z
  .object({
    topics: z.array(z.number().int().min(0).max(4)).max(5),
    frequency: level,
    tone: level,
    authority: level,
    muted: z.boolean(),
    permission: z.boolean(),
  })
  .strict();
const rule = z
  .object({ id, threshold: limit, active: z.boolean(), start: day, version: z.literal(1) })
  .strict();
export const reasons = [
  "sent",
  "source",
  "scope",
  "topic",
  "frequency",
  "paused",
  "duplicate",
  "condition",
  "muted",
  "permission",
  "quiet",
] as const;
const event = z
  .object({ id, date: day, reason: z.enum(reasons), read: z.boolean(), threshold: limit })
  .strict();
const schema = z
  .object({
    version: z.literal(1),
    prefs: pref,
    rules: z
      .array(rule)
      .max(15)
      .refine((rs) => new Set(rs.map((r) => r.id)).size === rs.length),
    log: z.array(event).max(240),
    checked: day.optional(),
    goal: limit.optional(),
  })
  .strict();
export type Prefs = z.infer<typeof pref>;
export type Rule = z.infer<typeof rule>;
export type Book = z.infer<typeof schema>;
export type Signal = { value: number; previous: number; valid: boolean };
export type World = {
  market: LabMarket;
  date: string;
  sources: Target[];
  personal: boolean;
  hour: number;
  quietFrom: number;
  quietTo: number;
};
export function restoreBook(raw: string | null): Book {
  try {
    return schema.parse(JSON.parse(raw ?? ""));
  } catch {
    return {
      version: 1,
      rules: [],
      log: [],
      prefs: { topics, frequency: 2, tone: 0, authority: 0, muted: false, permission: false },
    };
  }
}
export const threshold = (id: number, m: LabMarket) => templates[id][m === "it" ? 4 : 5];
export function compile(text: string, m: LabMarket): Rule["id"] | undefined {
  const normalize = (s: string) => s.toLowerCase().trim().replace(/\s+/g, " ");
  const n = templates.findIndex(
    (r) =>
      normalize(text) ===
      normalize(
        m === "it" ? "Quando " + r[0] + " allora avvisami" : "When " + r[1] + " then alert me",
      ),
  );
  return n < 0 ? undefined : n;
}
export function sample(id: number, m: LabMarket, date: string): Signal {
  const v = threshold(id, m);
  const offset = Math.round((Date.parse(date) - Date.parse("2026-12-16")) / 86400000);
  const value = [1, 1, 10, v - 1, 2, 15, 30 - offset, 7 - offset, 2, 10, 1, v, 25, 25, 1][id];
  const valid =
    id === 1
      ? new Date(date).getUTCDay() === 1
      : id === 0
        ? offset === 0 || date.endsWith("-01")
        : id === 6 || id === 7
          ? value >= 0
          : offset === 0;
  return { value, previous: v + 1, valid };
}
export function fires(r: Rule, s: Signal) {
  if (!s.valid || !Number.isFinite(s.value)) return false;
  if (r.id === 3) return s.previous >= r.threshold && s.value < r.threshold;
  if (r.id === 6 || r.id === 7) return s.value >= 0 && s.value === r.threshold;
  return s.value >= r.threshold;
}
export function reason(
  r: Rule,
  w: World,
  b: Book,
  s = sample(r.id, w.market, w.date),
): (typeof reasons)[number] {
  const [, , topic, source] = templates[r.id],
    p = b.prefs;
  if (!w.personal) return "scope";
  if (source && !w.sources.includes(source)) return "source";
  if (!p.topics.includes(topic)) return "topic";
  if (!r.active || w.date < r.start) return "paused";
  if (b.log.some((e) => e.id === r.id && e.date === w.date && e.reason === "sent"))
    return "duplicate";
  if (!fires(r, s)) return "condition";
  if (
    (p.frequency === 0 && ![6, 7].includes(r.id)) ||
    (p.frequency === 1 &&
      b.log.some(
        (e) =>
          e.reason === "sent" && e.id === r.id && e.date > after(w.date, -7) && e.date <= w.date,
      ))
  )
    return "frequency";
  if (!p.permission) return "permission";
  if (p.muted) return "muted";
  const { hour: h, quietFrom: a, quietTo: z } = w;
  if (a > z ? h >= a || h < z : h >= a && h < z) return "quiet";
  return "sent";
}
export function tick(book: Book, w: World, manual?: Rule): Book {
  const start =
    manual || !book.checked ? w.date : [after(book.checked, 1), after(w.date, -6)].sort()[1];
  if (start > w.date) return book;
  const b = { ...book, log: [...book.log] };
  for (let date = start; date <= w.date; date = after(date, 1)) {
    for (const r of manual ? [manual] : book.rules.filter((r) => r.active && r.start <= date)) {
      const outcome = reason(r, { ...w, date }, b);
      if (!b.log.some((e) => e.date === date && e.id === r.id && e.reason === outcome))
        b.log.unshift({ date, id: r.id, threshold: r.threshold, reason: outcome, read: false });
    }
    if (date === w.date) break;
  }
  // Preserve delivery identities ahead of diagnostics so a repeated click can't displace one.
  const sent = b.log.filter((e) => e.reason === "sent").slice(0, 120);
  b.log = [...sent, ...b.log.filter((e) => e.reason !== "sent").slice(0, 120)].sort((a, b) =>
    b.date.localeCompare(a.date),
  );
  if (!manual) b.checked = w.date;
  return b;
}
export function explain(id: number, m: LabMarket, date: string) {
  const it = m === "it",
    t = (a: string, b: string) => (it ? a : b);
  const cash = (v: number) =>
    new Intl.NumberFormat(it ? "it-IT" : "en-IN", {
      style: "currency",
      currency: it ? "EUR" : "INR",
      maximumFractionDigits: 2,
    }).format(v);
  const amount = (a: number, b: number) => cash(it ? a : b),
    v = threshold(id, m),
    day = sample(id, m, date);
  const payment = (rate: number) => {
    const monthly = rate / 1200;
    return ((it ? 100000 : 2000000) * monthly) / (1 - (1 + monthly) ** -120);
  };
  const base = it ? 4 : 9,
    delta = payment(base) - payment(base - 0.25);
  return [
    t("Bozza dopo spese e riserva", "Draft after expenses and buffer") +
      " · " +
      amount(1800, 35000) +
      " − " +
      amount(1200, 24000) +
      " − " +
      amount(300, 6000) +
      " = " +
      amount(300, 5000),
    after(date, -7) +
      " → " +
      after(date, -1) +
      " · " +
      amount(125, 3500) +
      t(" spesi. Bolletta il ", " spent. Bill due ") +
      after(date, 2),
    amount(10, 500) +
      " → " +
      amount(11, 550) +
      t(" · Bozza: chiedi la data di disdetta.", " · Draft question about cancellation date."),
    cash(v + 1) +
      " → " +
      cash(v - 1) +
      t(" · Rata in arrivo ", " · Upcoming instalment ") +
      amount(85, 3000),
    t("Due addebiti identici di ", "Two matching charges of ") +
      amount(19, 499) +
      t(". Conferma le ricevute prima del reclamo.", ". Check both receipts before disputing."),
    t("30 giorni, 100 kWh. Solo prezzo unitario ", "30 days, 100 kWh. Unit rate only ") +
      amount(0.2, 8) +
      " → " +
      amount(0.23, 9.2) +
      " (+15%)",
    t("Stessi 100 kWh e costi fissi. Scadenza ", "Same 100 kWh and standing charge. Expires ") +
      after(date, day.value) +
      " · " +
      amount(20, 800) +
      " vs " +
      amount(22, 880),
    t("Scadenza ", "Due ") +
      after(date, day.value) +
      t(" · Verifica documento e ricevuta. Anteprima ", " · Check notice and receipt. Preview ") +
      amount(90, 2500),
    t(
      "Età e residenza compatibili. Verifica reddito, nessuna idoneità confermata.",
      "Age and residence match. Income missing, eligibility unconfirmed.",
    ),
    t("Stessa tratta, data, classe e bagaglio. ", "Same route, date, class and bag. ") +
      amount(200, 8000) +
      " → " +
      amount(180, 7200),
    t("1% → 2%, limite ", "1% → 2%, cap ") +
      amount(5, 100) +
      t(". Esclusi contanti. Solo acquisti previsti.", ". Cash excluded. Planned purchases only."),
    t("Potenziale ", "Potential ") +
      cash(v) +
      t(" · Realizzato 0. Bozza obiettivo 0.", " · Realised 0. Goal draft 0."),
    t("Un anno su ", "One year on ") +
      amount(2000, 40000) +
      " × 0.25% − " +
      amount(1, 20) +
      " = " +
      amount(4, 80) +
      t(" prima delle imposte.", " before tax."),
    t(
      "Ricalcolo immediato, 120 mesi, senza costi. Capitale ",
      "Immediate reset, 120 months, no fees. Principal ",
    ) +
      amount(100000, 2000000) +
      " · " +
      base +
      "% → " +
      (base - 0.25) +
      "% · " +
      cash(delta) +
      t(" al mese, ", " monthly, ") +
      cash(delta * 120) +
      t(" in totale.", " total."),
    t(
      "Redazione demo · Utili Vela +6%. Un trimestre non predice il prossimo.",
      "Demo newsroom · Vela earnings +6%. A quarter cannot predict the next.",
    ),
  ][id];
}

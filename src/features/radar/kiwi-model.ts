import { status, type Document } from "./protection-model";
import { z } from "zod";
import type { LabMarket } from "@/lib/lab/scenario";
import { nickname } from "./welcome-model";
import { type Entry, coverage } from "./records";
import { rules, type Evidence } from "./rules";
import { after } from "./feed-model";
import { movement, summary, type Section } from "./wallet-model";

export const questions = {
  spend: ["Quanto ho speso?", "How much did I spend?"],
  weekend: ["Budget weekend", "Weekend budget"],
  week: ["Ultime due settimane", "Last two weeks"],
  category: ["Spese per categoria", "By category"],
  rows: ["Movimenti", "Transactions"],
  lesson: ["Riprendi lezione", "Resume lesson"],
  bill: ["Confronta bollette", "Compare bills"],
  due: ["Prossime scadenze", "Upcoming deadlines"],
  news: ["Notizie portafoglio", "Portfolio news"],
  why: ["Perché il consiglio?", "Why this tip?"],
  rule: ["Anteprima automazione", "Preview automation"],
  call: ["Bozza appuntamento", "Draft appointment"],
  policy: ["Polizze", "Insurance policies"],
  wrong: ["Altra valuta", "Other currency"],
  unknown: ["Altra domanda", "Other question"],
} as const;
export type Intent = keyof typeof questions;
export const intents = Object.keys(questions) as Intent[];
const patterns: [Intent, RegExp][] = [
  ["weekend", /weekend|fine settimana/],
  ["week", /week|settiman/],
  ["category", /categor/],
  ["lesson", /lesson|lezion|learn|impar/],
  ["policy", /assicuraz|polizz|insurance|policy|policies/],
  ["bill", /bill|bollett/],
  ["due", /deadline|due date|scadenz|renewal/],
  ["news", /portfolio|invest|portafoglio|news|notizie/],
  ["why", /why|perch|consiglio|tip/],
  ["rule", /automation|automaz/],
  ["call", /appointment|appuntamento|callback/],
  ["rows", /transaction|moviment/],
  ["spend", /spend|spes|spent|budget/],
];
export function classify(input: string, m: LabMarket): Intent {
  if (
    /[$£]|\b(usd|gbp)\b/i.test(input) ||
    (m === "it" ? /₹|\b(inr|rupees?)\b/i : /€|\b(eur|euros?)\b/i).test(input)
  )
    return "wrong";
  if (
    /\d|[₹€]|\b(buy|sell|invest in|compra|vendi|transfer|send|pay|paga|prenota|book)\b/i.test(input)
  )
    return "unknown";
  return patterns.find(([, p]) => p.test(input.toLowerCase()))?.[0] ?? "unknown";
}
const journal = z
  .object({
    alias: nickname.optional(),
    threads: z
      .array(
        z
          .object({ title: nickname.optional(), messages: z.array(z.enum(intents)).max(20) })
          .strict(),
      )
      .max(12),
  })
  .strict();
export type Journal = z.infer<typeof journal>;
export function recover(raw: string | null): Journal {
  try {
    return journal.parse(JSON.parse(raw ?? ""));
  } catch {
    return { threads: [] };
  }
}
export type Context = {
  market: LabMarket;
  day: string;
  entries: Entry[];
  areas: number[];
  tip?: Evidence;
  shared: boolean;
  documents?: Document[];
  lesson: string;
};
export type Destination = Section | "lesson" | "tips" | "automations";
export function reply(intent: Intent, c: Context) {
  const it = c.market === "it",
    t = (a: string, b: string) => (it ? a : b);
  const currency = it ? "EUR" : "INR";
  const money = (n: number) =>
    new Intl.NumberFormat(it ? "it-IT" : "en-IN", {
      style: "currency",
      useGrouping: "always",
      currency,
    }).format(n / 100);
  const answer = (text: string, source: Entry[] = [], action?: Destination) => ({
    text,
    source,
    action,
  });
  switch (intent) {
    case "wrong":
      return answer(t("Nessuna conversione. Solo ", "No conversion. This sample uses ") + currency);
    case "unknown":
      return answer(
        t(
          "Posso spiegare gli esempi qui sotto. Non inviare dati personali o importi.",
          "Try a topic below. Leave out personal details and amounts. I cannot place orders.",
        ),
      );
    case "lesson":
      return answer(c.lesson, [], "lesson");
    case "call":
      return answer(
        t(
          "Bozza · Chiedi quali costi sono inclusi. Nessun contatto o invio.",
          "Draft · Ask which fees are included. No contact or booking made.",
        ),
      );
    case "rule":
      return answer(
        t(
          "Esempio · Se arriva una scadenza, mostra un avviso. Nessuna regola attiva creata.",
          "Preview · When a deadline approaches, show a reminder. No rule created.",
        ),
        [],
        "automations",
      );
  }
  const missing = answer(
    t("Mi mancano dati autorizzati per questa domanda.", "No permitted records for that question."),
    [],
    "connections",
  );
  if (c.shared)
    return answer(
      t(
        "Torna al profilo personale per consultare i tuoi dati.",
        "Switch to personal scope to review your records.",
      ),
    );
  if (intent === "policy" || intent === "bill") {
    const list =
      c.documents?.filter(
        (d) =>
          d.linked &&
          c.areas.includes(intent === "policy" ? 2 : 0) &&
          (intent === "policy" ? d.terms : d.bill),
      ) ?? [];
    if (list.length)
      return answer(
        list.map((d) => status(d, c.market, c.day)).join(" · "),
        [],
        intent === "policy" ? "insurance" : "bills",
      );
    if (intent === "policy")
      return answer(t("Nessuna polizza collegata.", "No linked policies."), [], "insurance");
  }
  const rows = c.entries.filter(
    (r) =>
      r.currency === currency &&
      r.date <= c.day &&
      r.revision >= 0 &&
      Number.isSafeInteger(r.minor) &&
      (coverage([r]).length
        ? coverage([r]).every((i) => c.areas.includes(i))
        : c.areas.includes(5)),
  );
  if (intent === "why") {
    const e = c.tip;
    if (
      !e ||
      !e.active ||
      !e.approved ||
      !e.present ||
      e.market !== c.market ||
      e.currency !== currency ||
      e.date > c.day ||
      e.expires < c.day ||
      e.status !== "new"
    )
      return missing;
    return answer(
      t("Esempio didattico", "Sample scenario") +
        " · " +
        e.id +
        " · " +
        e.date +
        " — " +
        rules[e.id][it ? 2 : 3],
      [],
      "tips",
    );
  }
  if (intent === "due") {
    const list = rows
      .filter((r) => r.next && r.next >= c.day)
      .sort((a, b) => a.next!.localeCompare(b.next!));
    return list.length
      ? answer(t("Prima scadenza", "Next due") + " · " + list[0].next, list.slice(0, 1), "recap")
      : missing;
  }
  if (intent === "news") {
    const list = rows.filter((r) => r.kind === "holding");
    return list.length
      ? answer(
          t(
            "Nessuna quotazione live. Scenario −3% sul totale delle posizioni",
            "No live feed. Sample 3% drop across holdings",
          ) +
            " · " +
            money(-Math.round((list.reduce((v, r) => v + r.minor, 0) * 3) / 100)),
          list,
          "wallet",
        )
      : missing;
  }
  if (intent === "bill") {
    const list = rows
      .filter((r) => r.kind === "bill")
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 2);
    if (!list.length) return missing;
    const [now, prev] = list;
    return answer(
      prev &&
        now.merchant === prev.merchant &&
        now.frequency === prev.frequency &&
        now.frequency &&
        now.date !== prev.date
        ? t("Differenza tra totali, non risparmio", "Total difference, not tariff savings") +
            " · " +
            money(now.minor - prev.minor)
        : money(now.minor) +
            t(
              " · Serve una seconda bolletta comparabile.",
              " · A second comparable bill is needed.",
            ),
      list,
      "bills",
    );
  }
  const totals = summary(rows, c.day);
  const expenses = totals.rows.filter((r) => movement(r) !== 0 && r.kind !== "income");
  const cost = (list: Entry[]) => -list.reduce((v, r) => v + movement(r), 0);
  if (intent === "week") {
    const recent = rows.filter(
      (r) => r.date >= after(c.day, -13) && movement(r) !== 0 && r.kind !== "income",
    );
    const cut = after(c.day, -6),
      a = recent.filter((r) => r.date >= cut),
      b = recent.filter((r) => r.date < cut);
    return a.length && b.length
      ? answer(
          t("Ultimi 7 giorni vs 7 precedenti", "Recorded last 7 days vs previous 7") +
            " · " +
            money(cost(a)) +
            " / " +
            money(cost(b)),
          [...a, ...b],
          "wallet",
        )
      : missing;
  }
  if (intent === "weekend") {
    if (
      !totals.assets.some((r) => r.kind === "balance") ||
      !totals.rows.some((r) => r.kind === "income")
    )
      return missing;
    const example = it ? 5000 : 150000;
    return answer(
      t("Weekend ipotetico", "Sample weekend") +
        " " +
        money(example) +
        t(
          " · Minimo fra saldo e flusso mensile, meno il weekend, senza riserva",
          " · Lower of cash and monthly flow less weekend, before reserves",
        ) +
        " = " +
        money(Math.min(totals.liquid, totals.flow) - example),
      [...totals.assets.filter((r) => r.kind === "balance"), ...totals.rows],
      "budget",
    );
  }
  if (intent === "rows")
    return totals.rows.length
      ? answer(
          t("Movimenti del mese", "Month to date") + " · " + totals.rows.length,
          totals.rows,
          "wallet",
        )
      : missing;
  if (!expenses.length) return missing;
  if (intent === "category")
    return answer(
      Array.from(new Set(expenses.map((r) => r.kind)))
        .map((k) => kindLabel(k, it) + " " + money(cost(expenses.filter((r) => r.kind === k))))
        .join(" · "),
      expenses,
      "wallet",
    );
  return answer(
    t("Spese nette del mese registrate", "Recorded net spending this month") +
      " · " +
      money(cost(expenses)),
    expenses,
    "budget",
  );
}
export function kindLabel(k: Entry["kind"], it: boolean) {
  return it
    ? {
        balance: "Saldo",
        purchase: "Acquisto",
        income: "Entrata",
        transfer: "Trasferimento",
        refund: "Rimborso",
        instalment: "Rata",
        mortgage: "Mutuo",
        bill: "Bolletta",
        holding: "Posizione",
        renewal: "Rinnovo",
        subscription: "Abbonamento",
        fee: "Commissione",
        retirement: "Pensione",
        tax: "Imposta",
      }[k]
    : k;
}

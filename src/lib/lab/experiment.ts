import { seededRandom, type Scenario } from "./scenario";
import type { Tab } from "@/features/radar/model";

// Stable option IDs are independent of labels and locale.
export const groups = {
  version: ["Due versioni", "MVP · test rapido", "Completa · tutte le idee"],
  product: ["Versione del prototipo", "Radar", "Radar + check-up"],
  nav: ["Dove vive Smart Tips", "A · Tips nel Radar", "B · Smart Tips in bottom bar"],
  tax: [
    "Versione di Tasse",
    "Tasse A · Bonus e pratiche",
    "Tasse B · Quanto paghi, quanto lasci giù",
  ],
  scope: ["Quanto mostra il Radar", "Radar semplice", "Radar completo"],
  profile: ["Profilo utente", "Profilo automatico", "Beginner", "Investitore"],
  region: [
    "Tipo di utente",
    "Locale",
    "Niente da ottimizzare",
    "LATAM · nessun collegamento",
    "US · investi da Finanz",
  ],
  lessons: ["Lezioni fatte", "0 lezioni", "10 lezioni"],
  call: [
    "Chiamate",
    "Nessuna chiamata",
    "Apro l’app mentre Finanz mi chiama",
    "Apro l’app durante una chiamata finta",
    "Mi hanno chiamato e non ho risposto",
  ],
  partner: [
    "Funnel chiamata con il partner",
    "Nessuno",
    "Funnel RC auto",
    "Mutuo",
    "Bollette",
    "Dopo la chiamata",
  ],
  funnel: ["Funnel per prodotto", "Luce e gas", "Tasse", "RC auto", "Rate", "Mutuo", "Pensione"],
  result: ["Esito", "Sopra", "In linea", "Sotto"],
  booking: [
    "Prenotazione",
    "Nessuna",
    "Scegli giorno",
    "Scegli orario",
    "Conferma",
    "Prenotata",
    "Annullata",
  ],
  tone: ["Scegli la fiammetta e il tono", "Diretto", "Calmo, passo passo", "Con i numeri"],
  expression: [
    "Assistente",
    "Automatico",
    "Scrive",
    "Legge",
    "Scansiona",
    "Conta",
    "Pensa",
    "Parla",
    "Ascolta",
    "Festeggia",
    "Dorme",
  ],
  news: ["Notizia di esempio", "Tecnologia −12%", "Consumi +6%", "Borsa USA −3,1%"],
  recap: ["Recap nel mazzo", "Nessuno", "Recap settimana", "Recap mese"],
  tip: ["Smart Tips", "Automatico", "Tip pensione", "Tip debiti e spese"],
} as const;
export const flags = {
  mail: "Mail",
  payslip: "Busta paga",
  pension: "Pensione",
  drawer: "Cassetto fiscale",
  connected: "Già collegato",
  opportunity: "Simula opportunità",
  executive: "Modalità chiamata · l’AE compila il Radar con l’utente",
  assistant: "L’assistente ti scrive",
  headlines: "News in Home",
  sound: "Suono del Radar",
} as const;
export const actions = {
  first: "Primo avvio",
  replay: "Ricomincia onboarding",
  tutorial: "Rivedi il tutorial",
  intro: "Rivedi l’introduzione al Radar",
  day: "Giorno dopo",
  month: "Un mese dopo",
  third: "Simula follow-up · 3 giorni dopo",
  return: "Torni 24 ore dopo il primo consiglio",
} as const;
export const destinations = {
  home: "Home",
  onboarding: "Onboarding",
  areas: "Aree",
  radar: "Radar",
  money: "I miei soldi",
  ai: "Finanz AI",
  whatsapp: "WhatsApp",
  bills: "Bollette",
  path: "Percorso",
  space: "Il mio spazio",
  invest: "Investi",
  feed: "Feed",
  passport: "Passport",
  preferences: "Preferenze",
  automations: "Automazioni",
} as const;
export type Group = keyof typeof groups;
export type Flag = keyof typeof flags;
export type Action = keyof typeof actions;
export type Destination = keyof typeof destinations;
export type ExperimentEvent =
  | { kind: "select"; key: Group; index: number }
  | { kind: "toggle"; key: Flag }
  | { kind: "run"; key: Action }
  | { kind: "jump"; key: Destination };
export type Experiment = {
  selection: Record<Group, number>;
  enabled: Record<Flag, boolean>;
  date: string;
  seed: number;
  event: ExperimentEvent | null;
  issue: string;
  revision: number;
  partnerProduct: number;
};
export function start(s: Scenario): Experiment {
  const selection = Object.fromEntries(
    Object.keys(groups).map((k) => [k, 0]),
  ) as Experiment["selection"];
  selection.region = s.preset === "nothing-to-optimize" ? 1 : 0;
  selection.call = s.switches["sample-call"] ? 1 : 0;
  return {
    selection,
    enabled: Object.fromEntries(Object.keys(flags).map((k) => [k, false])) as Experiment["enabled"],
    date: s.clock,
    seed: s.seed,
    event: null,
    issue: "",
    revision: 0,
    partnerProduct: 0,
  };
}
export function advance(date: string, step: "month" | 1 | 3) {
  const d = new Date(date + "T00:00:00Z");
  if (step === "month") {
    const day = d.getUTCDate();
    d.setUTCDate(1);
    d.setUTCMonth(d.getUTCMonth() + 1);
    const end = new Date(d);
    end.setUTCMonth(end.getUTCMonth() + 1, 0);
    d.setUTCDate(Math.min(day, end.getUTCDate()));
  } else d.setUTCDate(d.getUTCDate() + step);
  if (!Number.isFinite(d.getTime()) || d.getUTCFullYear() > 9999) return date;
  return d.toISOString().slice(0, 10);
}
export function transition(previous: Experiment, event: ExperimentEvent): Experiment {
  const selection = { ...previous.selection },
    enabled = { ...previous.enabled };
  const next = {
    ...previous,
    selection,
    enabled,
    event,
    issue: "",
    revision: previous.revision + 1,
  };
  switch (event.kind) {
    case "jump":
      break;
    case "select": {
      const { key, index } = event;
      if (!Number.isInteger(index) || index < 0 || index >= groups[key].length - 1)
        throw Error("Unknown choice");
      if (key === "partner" && index === 4 && !previous.partnerProduct)
        return { ...previous, issue: "Scegli prima un partner." };
      if (key === "partner") {
        if (index !== 4) next.partnerProduct = index;
        if (index > 0) selection.funnel = [0, 2, 4, 0][next.partnerProduct];
      }
      if (key === "call" && index !== 1) enabled.executive = false;
      if (key === "region" && index === 2) {
        enabled.connected = false;
        enabled.mail = false;
        enabled.payslip = false;
        enabled.pension = false;
        enabled.drawer = false;
      }
      if (key === "region" && index === 1) enabled.opportunity = false;
      if (key === "news") enabled.headlines = true;
      selection[key] = index;
      break;
    }
    case "toggle": {
      const key = event.key;
      if (
        selection.region === 2 &&
        ["connected", "mail", "payslip", "pension", "drawer"].includes(key)
      )
        return {
          ...previous,
          issue: "LATAM · nessun collegamento. Seleziona Locale per collegare dati.",
        };
      if (selection.region === 1 && key === "opportunity")
        return {
          ...previous,
          issue: "Niente da ottimizzare. Seleziona Locale per simulare opportunità.",
        };
      enabled[key] = !enabled[key];
      if (key === "executive" && enabled.executive) selection.call = 1;
      break;
    }
    case "run": {
      const k = event.key;
      if (["day", "month", "third", "return"].includes(k)) {
        next.date = advance(previous.date, k === "month" ? "month" : k === "third" ? 3 : 1);
        if (next.date === previous.date) next.issue = "Limite calendario.";
      }
      break;
    }
  }
  return next;
}
export function eventName(event: ExperimentEvent) {
  switch (event.kind) {
    case "select":
      return groups[event.key][event.index + 1];
    case "toggle":
      return flags[event.key];
    case "jump":
      return destinations[event.key];
    case "run":
      return actions[event.key];
  }
}
export function target(event: ExperimentEvent): Tab {
  switch (event.kind) {
    case "jump":
      if (["automations", "preferences", "whatsapp"].includes(event.key)) return "space";
      return (["home", "money", "space", "path", "radar"] as string[]).includes(event.key)
        ? (event.key as Tab)
        : event.key === "bills" || event.key === "passport"
          ? "money"
          : "home";
    case "select":
      return event.key === "nav" && event.index === 1
        ? "tips"
        : event.key === "news" || event.key === "expression" || event.key === "version"
          ? "home"
          : "radar";
    case "toggle":
      return event.key === "headlines" || event.key === "assistant" ? "home" : "radar";
    case "run":
      return event.key === "intro" ? "radar" : "home";
  }
}
export function snapshot(x: Experiment) {
  const { selection: s, enabled: e } = x;
  const rng = seededRandom(x.seed ^ Number(x.date.replaceAll("-", "")));
  const active =
    Number(e.mail) +
    Number(e.payslip) +
    Number(e.pension) +
    Number(e.drawer) +
    Number(e.connected) * 2;
  return {
    active,
    unlocked: s.lessons === 1,
    signal: s.region === 1 ? 0 : Number(e.opportunity) + Number(active > 0),
    profile: s.profile || (s.region === 3 ? 2 : 1),
    slot: 9 + Math.floor(rng() * 8),
  };
}

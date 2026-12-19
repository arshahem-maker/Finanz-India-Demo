import { followUp, routes } from "@/features/radar/planning-model";
import { groups, flags, eventName, snapshot, type Experiment } from "@/lib/lab/experiment";
import type { Scenario } from "@/lib/lab/scenario";
import {
  Check,
  ChartNoAxesColumn,
  CircleDollarSign,
  LoaderCircle,
  MessageCircle,
  Mic,
  Moon,
  PartyPopper,
  ScanLine,
  ScrollText,
  Sparkles,
} from "lucide-react";
import { english } from "@/lib/lab/english";
import s from "./workbench.module.css";

const expression = [
  Sparkles,
  MessageCircle,
  ScrollText,
  ScanLine,
  CircleDollarSign,
  LoaderCircle,
  ChartNoAxesColumn,
  Mic,
  PartyPopper,
  Moon,
];
const questions = [
  "Controlla consumi, periodo e costi fissi prima del confronto.",
  "Verifica quali documenti servono e l’anno di riferimento.",
  "Controlla massimale, franchigia ed esclusioni.",
  "Confronta costo totale e durata, oltre alla rata.",
  "Controlla il tipo di tasso e gli anni rimanenti.",
  "Confronta contributi, costi e orizzonte temporale.",
];
const answers = [
  "Check usage, billing period and fixed fees.",
  "Review the tax year and the required documents.",
  "Check limits, deductibles and exclusions.",
  "Compare total cost and term alongside the EMI.",
  "Check the rate type and remaining term.",
  "Compare contributions, fees and time horizon.",
];
export function Preview({
  x,
  scenario,
  dismiss,
}: {
  x: Experiment;
  scenario: Scenario;
  dismiss: () => void;
}) {
  const { selection: g, enabled: e, event } = x;
  if (!event) return null;
  const it = scenario.market === "it";
  const copy = it ? { groups, flags } : english;
  const info = snapshot(x),
    key = event.key;
  const Icon = expression[g.expression];
  const line = (a: string, b: string) => (it ? a : b);
  const body = () => {
    if (event.kind === "jump")
      return {
        home: line("Scegli una lezione nella mappa.", "Pick a lesson on the map."),
        money: line("Entrate e spese del mese.", "This month’s income and expenses."),
        radar: info.unlocked
          ? line("Radar acceso", "Radar unlocked")
          : line("Completa 10 lezioni.", "Complete ten lessons."),
        space: line("Gestisci la navigazione e i salvati.", "Manage navigation and saved items."),
        path: line("Scegli una lezione.", "Choose a lesson."),
        onboarding: line(
          "Come vuoi chiamarmi? Kiwi, Fin o Zeno?",
          "What should you call me? Kiwi, Fin or Zeno?",
        ),
        areas: info.active + " / 6 " + line("aree accese", "active areas"),
        ai: line(
          "Ciao! Vuoi partire dalle spese o dagli obiettivi?",
          "Hi! Start with spending or goals?",
        ),
        whatsapp: line(
          "Esempio di chat. Nessun messaggio inviato.",
          "Chat preview. No message sent.",
        ),
        bills: line(
          "Bolletta di esempio · controlla il periodo di consumo.",
          "Sample bill · check the usage period.",
        ),
        invest:
          g.region === 3
            ? "US · USD · simulated"
            : line("Portafoglio di esempio, nessun ordine.", "Sample portfolio. No orders."),
        feed: copy.groups.news[g.news + 1],
        passport: line("Fonti attive", "Active sources") + " · " + info.active,
        preferences: copy.groups.tone[g.tone + 1],
        automations: line("Promemoria del lunedì · esempio", "Monday reminder · sample"),
      }[event.key];
    if (event.kind === "run")
      return {
        first: line(
          "Ciao, sono Kiwi. Come vuoi chiamarmi?",
          "Hi, I’m Kiwi. What should you call me?",
        ),
        replay: line("Riparti dal primo obiettivo.", "Start again with your first goal."),
        tutorial: line(
          "Apri Percorso, scegli una lezione, poi torna al Radar.",
          "Open Learning path, pick a lesson, then return to Radar.",
        ),
        intro: line(
          "Scegli le aree da monitorare. Ogni azione richiede conferma.",
          "Choose areas to track. Confirm each action yourself.",
        ),
        third: line(
          "Tre giorni dopo · vuoi rivedere il confronto?",
          "Three days later · review the comparison?",
        ),
        return: line(
          "Il tuo primo consiglio è ancora disponibile.",
          "Your first tip is still available.",
        ),
        month: line("Nuovo mese di esempio.", "New sample month."),
        day: line("Nuovo giorno di esempio.", "New sample day."),
      }[event.key];
    if (event.kind === "toggle") {
      if (!e[event.key]) return line("Disattivato", "Off");
      if (key === "assistant")
        return line("Ciao! Rivediamo insieme le spese?", "Hi! Review spending together?");
      if (key === "headlines") return copy.groups.news[g.news + 1];
      if (key === "executive")
        return line(
          "Chiamata simulata con operatore. Nessun dato trasmesso.",
          "Simulated agent call. No data sent.",
        );
      if (key === "opportunity")
        return line("Una bolletta da ricontrollare.", "One bill to review.");
      if (key === "sound") return line("Suono attivo", "Sound on");
      return copy.flags[event.key] + " · " + line("Collegamento simulato", "Sample connection");
    }
    switch (event.key) {
      case "call":
        return [
          line("Nessuna chiamata in corso.", "No call in progress."),
          line(
            "Chiamata di esempio prevista. Non condividere codici.",
            "Expected sample call. Never share codes.",
          ),
          line(
            "Chiamata non riconosciuta. Interrompi e verifica nell’app.",
            "Unrecognized call. Hang up and verify independently.",
          ),
          line(
            "Chiamata persa. Nessuna richiamata automatica.",
            "Missed call. No automatic callback.",
          ),
        ][g.call];
      case "partner":
        return x.partnerProduct
          ? copy.groups.partner[x.partnerProduct + 1] +
              " · " +
              (g.partner === 4
                ? line("Riepilogo simulato", "Sample recap")
                : line("Nessun contatto reale", "No real contact"))
          : line("Nessun partner", "No partner");
      case "funnel":
      case "result":
        return (
          copy.groups.funnel[g.funnel + 1] +
          " · " +
          copy.groups.result[g.result + 1] +
          " · " +
          (it ? questions : answers)[g.funnel] +
          " · " +
          followUp(routes[g.funnel], g.result, it ? "it" : "in")
        );
      case "booking":
        return (
          copy.groups.booking[g.booking + 1] +
          " · " +
          info.slot +
          ":00 · " +
          line("Nessuna chiamata reale", "No real call")
        );
      case "region":
        return [
          line("Italia · EUR", "India · INR"),
          line("Nessun consiglio da vedere.", "Nothing to optimize."),
          "LATAM · " + line("Calcoli locali non disponibili", "Local calculations unavailable"),
          "US · USD · " + line("Portafoglio simulato", "Sample portfolio"),
        ][g.region];
      case "version":
        return g.version ? "Radar · Feed · Investi · Kiwi" : "Radar · Kiwi";
      case "lessons":
        return info.unlocked ? line("Radar sbloccato", "Radar unlocked") : "0 / 10";
      case "scope":
        return g.scope
          ? line(
              "Conto, bollette, casa, auto, rate, investimenti",
              "Account, bills, home, car, debt, investments",
            )
          : info.active + " / 6";
      case "profile":
        return copy.groups.profile[info.profile + 1];
      case "tax":
        return g.tax
          ? line("Confronta imposte e trattenute.", "Compare tax and deductions.")
          : line("Controlla i documenti.", "Check documents.");
      case "tip":
        return [
          line("Controlla le spese ricorrenti.", "Check recurring costs."),
          (it ? questions : answers)[5],
          (it ? questions : answers)[3],
        ][g.tip];
      case "product":
        return g.product
          ? line("Check-up disponibile nella simulazione", "Sample check-up available")
          : "Radar";
      case "tone":
        return [
          line("Controlla le spese.", "Check spending."),
          line("Partiamo insieme da una spesa.", "Let’s start with one expense."),
          info.active + " / 6",
        ][g.tone];
      case "recap":
        return g.recap
          ? (g.recap === 1 ? "7 " + line("giorni", "days") : x.date.slice(0, 7)) +
              " · " +
              info.signal +
              " " +
              line("avvisi", "alerts")
          : line("Nessun riepilogo", "No recap");
      case "expression":
        return "Kiwi · " + copy.groups.expression[g.expression + 1];
      case "news":
        return line(
          "Notizia fittizia · nessun prezzo in tempo reale.",
          "Fictional story · no live price.",
        );
      case "nav":
        return line("Controlla la barra in basso.", "Check the tab bar.");
    }
  };
  return (
    <section className={s.preview} data-event={key} aria-live="polite">
      <div>
        <Icon size={28} />
        <strong>
          {it
            ? eventName(event)
            : event.kind === "jump"
              ? english.destinations[event.key]
              : event.kind === "run"
                ? english.actions[event.key]
                : event.kind === "toggle"
                  ? english.flags[event.key]
                  : english.groups[event.key][event.index + 1]}
        </strong>
        <button onClick={dismiss} aria-label={it ? "Chiudi anteprima" : "Close preview"}>
          <Check size={18} />
        </button>
      </div>
      <p>{body()}</p>
      <small>
        {x.date} · {info.active}/6 · {copy.groups.profile[info.profile + 1]}
      </small>
    </section>
  );
}

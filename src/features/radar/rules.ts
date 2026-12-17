import { catalog, type SampleCard } from "@/lib/lab/catalog";
import type { LabMarket } from "@/lib/lab/scenario";
import type { Target } from "./records";
export type Id = SampleCard["id"];
type Method = "compare" | "verify" | "learn" | "prepare" | "jar" | "stress" | "usage";
type Rule = [Target | null, Method, string, string, string, string];
export const rules: Record<Id, Rule> = {
  C1: [
    "bank",
    "compare",
    "Il deposito scade fra 90 giorni. Un taglio non modifica da solo il contratto.",
    "The deposit matures in 90 days. A rate cut alone does not change it.",
    "Tasso al rinnovo · durata · commissioni",
    "Renewal rate · term · fees",
  ],
  "C2*": [
    "bank",
    "compare",
    "Saldo senza interessi. Sottrai la riserva prima del confronto.",
    "Idle balance. Subtract the cash buffer before comparing.",
    "Saldo disponibile · riserva · tasso netto",
    "Available balance · cash buffer · net rate",
  ],
  "C3*": [
    "bank",
    "verify",
    "Il tasso del conto è invariato dopo il rialzo.",
    "Account yield has not changed after a hike.",
    "Data del tasso · durata comparabile · rinnovo",
    "Rate date · matching terms · renewal",
  ],
  C4: [
    "bank",
    "learn",
    "Su 100, un rendimento del 2% con prezzi a +4% equivale a 102 ÷ 1,04 = 98,08 in potere d’acquisto.",
    "On 100, a 2% yield with prices up 4% means 102 ÷ 1.04 = 98.08 in purchasing power.",
    "Il potere d’acquisto diminuisce",
    "Purchasing power falls",
  ],
  "C5*": [
    "bank",
    "verify",
    "Prezzi +2%, rendimento lordo 3%. Verifica costi e imposte prima di concludere.",
    "Prices rose 2%, gross yield is 3%. Costs and taxes still matter.",
    "Periodo · imposte · prossimo controllo",
    "Time period · taxes · next review",
  ],
  C6: [
    null,
    "learn",
    "Un titolo di Stato ha un emittente e una scadenza. Il prezzo prima della scadenza può scendere.",
    "A government bond has an issuer and maturity. Its price can fall before maturity.",
    "La vendita anticipata può comportare perdite",
    "An early sale can cause a loss",
  ],
  C7: [
    null,
    "learn",
    "Uno spread sovrano più ampio non decide il tasso del tuo conto.",
    "A wider sovereign spread does not set your deposit rate.",
    "Il contratto resta da verificare",
    "The account terms still need checking",
  ],
  M1: [
    "bank",
    "compare",
    "Il parametro a dieci anni è sceso. Confronta il costo residuo a pari durata.",
    "The ten-year benchmark fell. Compare remaining costs at the same term.",
    "Rate residue · nuova offerta · spese di cambio",
    "Remaining payments · new quote · switching fees",
  ],
  M2: [
    "bank",
    "stress",
    "Il parametro variabile sale. La data di revisione decide quando cambia la rata.",
    "The floating benchmark rose. The reset date determines when the instalment changes.",
    "Capitale · mesi residui · tasso al prossimo reset",
    "Principal · months left · reset rate",
  ],
  "M3*": [
    "bank",
    "verify",
    "Indice variabile in calo. La rata attuale potrebbe restare invariata.",
    "Floating index fell. The current instalment may stay unchanged.",
    "Indice · prossima revisione · soglia minima",
    "Benchmark · next reset · floor",
  ],
  "M4*": [
    "bank",
    "stress",
    "Un rialzo ufficiale può arrivare al prestito con ritardo.",
    "A policy hike may reach the loan with a lag.",
    "Parametro · spread · data di ricalcolo",
    "Benchmark · spread · repricing date",
  ],
  "M5*": [
    "bank",
    "verify",
    "Un taglio annunciato non prova una riduzione applicata.",
    "An announced cut does not prove a lower payment.",
    "Annuncio · data effettiva · nuovo piano",
    "Announcement · effective date · new schedule",
  ],
  M6: [
    "bank",
    "learn",
    "Lo spread del prestito e il parametro di mercato sono parti diverse del preventivo.",
    "The loan spread and market benchmark are different parts of a quote.",
    "Il preventivo può cambiare alla revisione",
    "A quote can change at reset",
  ],
  B1: [
    "bill",
    "usage",
    "Gas +12% in una settimana. Esposizione annua illustrativa 140 €, non risparmio. Alternativa fissa per 12 mesi.",
    "Cooking gas rose 12% in a sample week. Compare the same quantity with a 12-month fixed example.",
    "Consumo annuo · prezzo unitario · vincolo",
    "Annual usage · unit price · fixed term",
  ],
  B2: [
    "bill",
    "usage",
    "Indice elettrico in calo. La tariffa fissa scade fra sei mesi.",
    "Power benchmark fell. The fixed tariff expires in six months.",
    "Stessi kWh · scadenza · costo di uscita",
    "Same kWh · expiry · exit cost",
  ],
  "B3*": [
    "bill",
    "usage",
    "Un prezzo più basso può essere annullato dalla penale.",
    "Exit penalties can outweigh a cheaper gas rate.",
    "Consumo · penale · pareggio",
    "Consumption · penalty · break-even",
  ],
  B4: [
    "bill",
    "verify",
    "Consumi da 180 a 225 unità in periodi uguali. Aumento del 25%.",
    "Usage rose from 180 to 225 units over equal periods. That is a 25% increase.",
    "Periodo · unità · meteo",
    "Period · units · weather",
  ],
  B5: [
    "bill",
    "verify",
    "Avviso fittizio sul fornitore. Nessun rimborso automatico.",
    "A fictional provider notice implies no automatic refund.",
    "Data avviso · contratto interessato · canale ufficiale",
    "Notice date · affected contract · official contact",
  ],
  B6: [
    null,
    "learn",
    "Una notizia sui dazi non basta per stimare la bolletta.",
    "Tariff news alone cannot predict a bill.",
    "Servono contratto e consumo",
    "Contract and usage are needed",
  ],
  A1: [
    "cover",
    "verify",
    "Il rischio meteo è aumentato. La copertura resta da verificare.",
    "Weather risk increased. Coverage is still unknown.",
    "Clausola meteo · franchigia · esclusioni",
    "Weather clause · deductible · exclusions",
  ],
  "A2*": [
    "cover",
    "verify",
    "Avviso fittizio sulla compagnia. Premi diversi possono coprire rischi diversi.",
    "Fictional insurer notice. Different premiums can cover different risks.",
    "Polizza interessata · massimali · esclusioni",
    "Affected policy · limits · exclusions",
  ],
  A3: [
    "cover",
    "verify",
    "Un tragitto più lungo consuma carburante. Sottrai la deviazione dal vantaggio.",
    "A longer route uses fuel. Subtract detour costs from the difference.",
    "Litri · prezzo per litro · consumo extra",
    "Litres · unit price · extra fuel",
  ],
  "A4*": [
    "cover",
    "verify",
    "Il costo per litro cambia. Senza litri noti l’effetto è sconosciuto.",
    "Cost per litre changed. Without volume the effect is unknown.",
    "Data · variazione al litro · litri effettivi",
    "Date · change per litre · actual litres",
  ],
  I1: [
    "broker",
    "learn",
    "L’indice di esempio passa da 100 a 95. L’effetto dipende dall’esposizione e dall’orizzonte.",
    "The sample index moves from 100 to 95. Exposure and horizon matter.",
    "Il portafoglio può muoversi diversamente",
    "A portfolio can move differently",
  ],
  I2: [
    "broker",
    "learn",
    "Da 100 a 90. Il calo del 10% include il precedente 5%.",
    "From 100 to 90. The 10% fall includes the previous 5% move.",
    "Il calo complessivo è del 10%",
    "The total decline is 10%",
  ],
  I3: [
    "broker",
    "learn",
    "Un picco di volatilità indica maggiore variabilità.",
    "A volatility spike describes larger fluctuations.",
    "La direzione futura resta incerta",
    "Future direction remains uncertain",
  ],
  I4: [
    null,
    "learn",
    "Un post social ipotizza una decisione sui tassi. Manca una conferma ufficiale.",
    "A social post speculates about a rate decision. Official confirmation is missing.",
    "Una notizia non è una decisione",
    "A headline is not a decision",
  ],
  N1: [
    "bill",
    "prepare",
    "Bonus fittizio di 300 €. Requisiti non verificati.",
    "Sample energy benefit. Eligibility has not been verified.",
    "Requisiti · documento di fornitura · scadenza",
    "Requirements · supply document · deadline",
  ],
  N2: [
    null,
    "prepare",
    "Volo di esempio cancellato. Prepara una richiesta senza inviarla.",
    "Sample flight cancelled. Prepare a support request without sending it.",
    "Data e tratta · avviso di cancellazione · ricevuta",
    "Date and route · cancellation notice · receipt",
  ],
  N3: [
    "bank",
    "compare",
    "Per un cambio indicativo confronta importo finale e commissioni allo stesso istante.",
    "Compare the final converted amount and charges at the same time.",
    "Cambio · spread · commissione",
    "Exchange rate · spread · fee",
  ],
  N4: [
    "pay",
    "prepare",
    "Due cedolini mostrano una variazione. Chiedi come sono calcolati gli arretrati.",
    "Two payslips show a change. Check how arrears were calculated.",
    "Mese precedente · nuovo importo · domanda per il personale",
    "Prior month · revised amount · payroll question",
  ],
  N5: [
    "broker",
    "verify",
    "Il valore di una posizione dipende dalle unità possedute, non dal solo massimo storico.",
    "A holding depends on units owned, not just the record price.",
    "Unità · prezzo di riferimento · peso in portafoglio",
    "Units · reference price · allocation",
  ],
  "P1*": [
    "pension",
    "prepare",
    "Manca una voce aziendale nel riepilogo di esempio.",
    "A sample employer contribution line is missing.",
    "Condizioni · cedolino · accredito",
    "Conditions · payslip · credit",
  ],
  "P2*": [
    "tax",
    "prepare",
    "La finestra di esempio si chiude a fine anno. Nessuna deduzione confermata.",
    "The sample window ends at year end. No deduction is confirmed.",
    "Anno fiscale · versamenti · limite applicabile",
    "Tax year · contributions · applicable limit",
  ],
  "P3*": [
    "pension",
    "compare",
    "Confronta i costi sullo stesso periodo senza presumere rendimenti uguali.",
    "Compare fees over the same period without assuming equal returns.",
    "Orizzonte · spese · servizi",
    "Horizon · charges · services",
  ],
  "D1*": [
    "bank",
    "verify",
    "È presente una rata, ma manca il tasso contrattuale.",
    "An instalment is visible but the contract rate is unknown.",
    "Contratto · tasso indicato · prossima revisione",
    "Agreement · stated rate · next reset",
  ],
  "S1*": [
    "bank",
    "verify",
    "Le uscite di esempio superano le entrate. Escludi i trasferimenti interni.",
    "Sample outflows exceed income. Exclude internal transfers.",
    "Giroconti · costi una tantum · spese ricorrenti",
    "Transfers · one-offs · recurring expenses",
  ],
  N6: [
    null,
    "jar",
    "Un euro virtuale per ogni post, massimo cinque. Nessun bonifico.",
    "One virtual rupee per post, capped at five. No transfer.",
    "Anteprima salvadanaio",
    "Preview paper jar",
  ],
};
export type Route = "home" | "push" | "detail" | "queue";
export type Evidence = {
  id: Id;
  market: LabMarket;
  currency: "EUR" | "INR";
  date: string;
  expires: string;
  active: boolean;
  approved: boolean;
  present: boolean;
  minor: number | null;
  fees: number;
  status: "new" | "completed" | "dismissed" | "reversed";
  origin: string;
};
export function sampleEvidence(
  id: Id,
  m: LabMarket,
  date: string,
  active = true,
  small = false,
): Evidence {
  const method = rules[id][1];
  const hasImpact = method === "compare" || method === "usage";
  return {
    id,
    market: m,
    currency: m === "it" ? "EUR" : "INR",
    date,
    expires: new Date(Date.parse(date) + 7 * 86400000).toISOString().slice(0, 10),
    active,
    approved: true,
    present: true,
    minor: hasImpact ? (m === "it" ? (small ? 2999 : 4800) : small ? 19900 : 480000) : null,
    fees: 0,
    status: "new",
    origin: "lab-" + id,
  };
}
export function evaluate(e: Evidence, market: LabMarket, day: string, route: Route) {
  const reason = !e.active
    ? "inactive"
    : !e.approved
      ? "withdrawn"
      : e.status !== "new"
        ? e.status
        : e.date > day || e.expires <= day
          ? "expired"
          : market !== e.market || e.currency !== (market === "it" ? "EUR" : "INR")
            ? "foreign"
            : !e.present
              ? "missing"
              : null;
  const net =
    e.minor === null || !["compare", "usage"].includes(rules[e.id][1]) ? null : e.minor - e.fees;
  const small = net !== null && net < (market === "it" ? 3000 : 30000);
  const action = reason ? "blocked" : small ? "monitor" : rules[e.id][1];
  return {
    id: e.id,
    reason,
    action,
    net: reason ? null : net,
    route,
    deliver: !reason && (!small || route === "detail"),
  };
}
const conflicts: Partial<Record<Id, string>> = {
  M2: "reset",
  "M4*": "reset",
  I1: "dip",
  I2: "dip",
  B1: "gas",
  "B3*": "gas",
  C7: "spread",
  M6: "spread",
  C1: "deposit",
  "C2*": "deposit",
  "C3*": "deposit",
  C4: "deposit",
  "C5*": "deposit",
};
export function rank(evidence: Evidence[], market: LabMarket, day: string) {
  const keys = new Set<string>(),
    events = new Set<string>();
  const priority = (e: Evidence) =>
    ["B5", "A2*", "S1*"].includes(e.id) ? 0 : e.id === "I2" ? 1 : 2;
  return evidence
    .filter((e) => evaluate(e, market, day, "queue").deliver)
    .sort(
      (a, b) =>
        priority(a) - priority(b) ||
        a.expires.localeCompare(b.expires) ||
        (b.minor ?? 0) - b.fees - ((a.minor ?? 0) - a.fees) ||
        a.id.localeCompare(b.id),
    )
    .filter((e) => {
      const key = conflicts[e.id] ?? e.id;
      if (keys.has(key) || events.has(e.origin)) return false;
      keys.add(key);
      events.add(e.origin);
      return true;
    });
}
export function ledger(rows: Evidence[], market: LabMarket, day: string) {
  const possible = rank(rows, market, day);
  const sum = (once: boolean) =>
    possible
      .filter((e) => (e.id === "N3") === once)
      .reduce((n, e) => n + Math.max(0, evaluate(e, market, day, "queue").net ?? 0), 0);
  return { recurring: sum(false), oneTime: sum(true), claimed: 0, confirmed: 0 };
}
export const cardFor = (id: Id) => catalog.find((c) => c.id === id)!;

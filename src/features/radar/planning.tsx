"use client";
import { useState } from "react";
import type { LabMarket } from "@/lib/lab/scenario";
import { money } from "./model";
import { isReady, type Links } from "./records";
import { parseAmount, type Section } from "./wallet-model";
import {
  debtSample,
  debt,
  mortgage,
  refinance,
  retirement,
  season,
  followUp,
  type Module,
} from "./planning-model";
import a from "./automations.module.css";

export type ScenarioPlan = { high: boolean; season: boolean; tax: number; result?: number };
export type Plans = { watch: Module[]; checked: string[]; dependants?: string; household?: string };
export type Planner = {
  market: LabMarket;
  day: string;
  links: Links;
  go: (s: Section) => void;
  state: Plans;
  save: (p: Plans) => void;
  demo?: ScenarioPlan;
};
function locale({ market: m }: Planner) {
  const it = m === "it";
  return {
    it,
    t: (x: string, y: string) => (it ? x : y),
    fmt: (n: number) => money(m, n),
    pct: (n: number) =>
      new Intl.NumberFormat(it ? "it-IT" : "en-IN", { maximumFractionDigits: 2 }).format(n) + "%",
  };
}
function Follow({ p, area, result }: { p: Planner; area: Module; result?: number }) {
  const { t } = locale(p);
  const watch = p.state.watch.includes(area);
  return (
    <>
      {result !== undefined && (
        <p>
          {t("Confronto demo", "Sample comparison")} ·{" "}
          {[t("Sopra", "Above"), t("In linea", "In line"), t("Sotto", "Below")][result]} ·{" "}
          {followUp(area, result, p.market)}
        </p>
      )}
      <button
        aria-pressed={watch}
        onClick={() =>
          p.save({
            ...p.state,
            watch: watch ? p.state.watch.filter((x) => x !== area) : [...p.state.watch, area],
          })
        }
      >
        {watch
          ? t("Monitoraggio salvato · rimuovi", "Monitoring saved · remove")
          : t("Continua a monitorare", "Keep monitoring")}
      </button>
      <small>
        {t(
          "Solo in questa sessione, senza avvisi esterni.",
          "In this session only, no external alerts.",
        )}
      </small>
    </>
  );
}
function Debt({ p }: { p: Planner }) {
  const { t, fmt, pct } = locale(p);
  const [high, choose] = useState(!!p.demo?.high);
  const [unknown, hide] = useState(false);
  const sample = debtSample(p.market, p.day, high);
  const d = debt(sample.rows, unknown ? null : sample.income);
  return (
    <>
      <strong>
        {t("Quattro rate", "Four instalments")} · {fmt(d.total)}
      </strong>
      <p>
        {t("Reddito netto", "Net income")} · {unknown ? "—" : fmt(sample.income)}
        <br />
        {t("Rate / reddito", "Payments / income")} · {d.ratio === null ? "—" : pct(d.ratio)}
      </p>
      <p>
        {t(
          "Il 40% è solo un indicatore della demo, non una valutazione di sostenibilità.",
          "40% is a demo marker only. This does not assess affordability.",
        )}
      </p>
      <button aria-pressed={high} onClick={() => choose(!high)}>
        {t("Scenario oltre 40%", "Above 40% scenario")}
      </button>
      <button aria-pressed={unknown} onClick={() => hide(!unknown)}>
        {t("Reddito mancante", "Missing income")}
      </button>
      {d.rows.map((r) => (
        <details key={r.id}>
          <summary>
            {r.id} · {fmt(r.payment)} · {r.due}
          </summary>
          <p>
            {t("Capitale residuo demo", "Sample principal")} ·{" "}
            {r.principal === null ? t("Non disponibile", "Unknown") : fmt(r.principal)}
            <br />
            {t("Tasso annuo", "Annual rate")} ·{" "}
            {r.bps === null ? t("Non disponibile", "Unknown") : pct(r.bps / 100)}
            <br />
            {t("Mesi residui", "Months left")} · {r.months}
          </p>
        </details>
      ))}
      <Follow
        p={p}
        area="debt"
        result={d.above === null ? undefined : d.above ? 0 : d.ratio === 40 ? 1 : 2}
      />
    </>
  );
}
function LoanView({ p }: { p: Planner }) {
  const { t, fmt } = locale(p);
  const initial = mortgage(p.market);
  const [floating, toggle] = useState(false);
  const [values, set] = useState({
    principal: String(initial.principal / 100),
    months: String(initial.months),
    rate: String(initial.bps / 100),
    alt: String(initial.bps / 100 + [-1, 0, 1][p.demo?.result ?? 0]),
    term: String(initial.months),
    fees: "0",
  });
  const [unknown, hide] = useState(false);
  const months = (value: string) => (/^\d{1,3}$/.test(value) ? Number(value) : 0);
  const current = {
    principal: parseAmount(values.principal) ?? 0,
    bps: parseAmount(values.rate) ?? -1,
    months: months(values.months),
  };
  const fee = parseAmount(values.fees);
  const q =
    !unknown && fee === null
      ? null
      : refinance(
          current,
          parseAmount(values.alt) ?? -1,
          months(values.term),
          unknown ? null : fee,
        );
  const labels = {
    principal: t("Capitale residuo", "Outstanding balance"),
    months: t("Mesi residui", "Remaining months"),
    rate: t("Tasso attuale %", "Current annual rate %"),
    alt: t("Tasso alternativo %", "Alternative annual rate %"),
    term: t("Nuova durata in mesi", "New term in months"),
    fees: t("Costi di cambio", "Switching fees"),
  };
  return (
    <>
      <strong>{t("Mutuo", "Home loan")}</strong>
      <div className={a.wrap}>
        {[false, true].map((f) => (
          <button key={String(f)} aria-pressed={floating === f} onClick={() => toggle(f)}>
            {f ? t("Variabile", "Floating") : t("Fisso", "Fixed")}
          </button>
        ))}
      </div>
      {floating && (
        <p>
          {t(
            "Ipotesi di ricalcolo immediato, poi tasso invariato. Non è una previsione.",
            "Illustrative immediate reset, then constant. Future payments can vary.",
          )}
        </p>
      )}
      {(Object.keys(values) as (keyof typeof values)[]).map((k) => (
        <label key={k}>
          {labels[k]}
          <input
            inputMode="decimal"
            maxLength={12}
            value={values[k]}
            disabled={k === "fees" && unknown}
            onChange={(e) => set({ ...values, [k]: e.target.value })}
          />
        </label>
      ))}
      <button aria-pressed={unknown} onClick={() => hide(!unknown)}>
        {t("Costi ignoti", "Unknown fees")}
      </button>
      {q ? (
        <>
          <p>
            {t("Rata mensile", "Monthly payment")} · {fmt(q.current.payment)} →{" "}
            {fmt(q.offer.payment)}
          </p>
          {current.months >= 12 && (
            <p>
              {t("12 rate attuali", "12 current payments")} · {fmt(q.current.payment * 12)}
            </p>
          )}
          <p>
            {t("Differenza mensile", "Monthly difference")} · {fmt(q.monthly)}
          </p>
          <p>
            {t("Totale residuo incluse spese", "Remaining cost including fees")} ·{" "}
            {fmt(q.current.total)} → {q.delta === null ? "—" : fmt(q.current.total - q.delta)}
          </p>
          <p>
            {t("Differenza totale", "Total difference")} ·{" "}
            {q.delta === null ? t("Mancano i costi", "Missing fees") : fmt(q.delta)}
          </p>
          <small>
            {t(
              "Attuale meno alternativa. Interessi mensili, ultima rata rettificata. Nessuna imposta ipotizzata.",
              "Current minus alternative. Monthly interest with final payment adjusted. No taxes assumed.",
            )}
          </small>
          <Follow
            p={p}
            area="loans"
            result={q.delta === null ? undefined : q.delta > 0 ? 0 : q.delta === 0 ? 1 : 2}
          />
        </>
      ) : (
        <p role="alert">
          {t(
            "Verifica capitale, durata 1–480 mesi e tasso 0–50%.",
            "Check principal, term of 1–480 months and rates of 0–50%.",
          )}
        </p>
      )}
    </>
  );
}
function Payslip({ p }: { p: Planner }) {
  const { it, t, fmt } = locale(p);
  const pay = p.links.pay;
  const amount = isReady(pay)
    ? pay?.records.find(
        (e) => e.kind === "income" && e.date <= p.day && e.currency === (it ? "EUR" : "INR"),
      )
    : undefined;
  const deduction = it ? 40000 : 500000;
  return (
    <>
      <strong>{t("Busta paga", "Payslip")}</strong>
      {amount ? (
        <>
          <p>
            {t("Netto importato", "Imported take-home")} · {fmt(amount.minor)} · {amount.date}
          </p>
          <p>
            {t(
              "Esempio indipendente: lordo ricostruito con trattenute ipotetiche",
              "Worked example using hypothetical deductions",
            )}{" "}
            · {fmt(amount.minor + deduction)} − {fmt(deduction)} = {fmt(amount.minor)}
          </p>
        </>
      ) : (
        <p>
          {t(
            "Netto non disponibile. Serve una busta paga autorizzata.",
            "No take-home figure. Allow a sample payslip first.",
          )}
        </p>
      )}
      <button onClick={() => p.go("connections")}>{t("Gestisci fonti", "Manage sources")}</button>
      <button onClick={() => p.go("tax")}>{t("Verifica documenti", "Review documents")}</button>
    </>
  );
}
function Tax({ p }: { p: Planner }) {
  const { it, t, fmt } = locale(p);
  const [variant, choose] = useState(p.demo?.tax ?? 0);
  const [inSeason, set] = useState(!!p.demo?.season);
  const stamp = inSeason ? "2026-09-10" : p.day;
  const active = season(stamp) === "review";
  const pay =
    isReady(p.links.pay) &&
    p.links.pay?.records.some((e) => e.kind === "income" && e.date <= (it ? stamp : p.day));
  const drawer = isReady(p.links.tax)
    ? p.links.tax?.records.find((e) => e.kind === "tax" && e.date <= (it ? stamp : p.day))
    : undefined;
  const { checked } = p.state;
  const evidence = [
    t("Certificazione Unica", "Form 16"),
    t("Ricevute spese", "Expense receipts"),
    ...(p.state.dependants === "yes" ? [t("Documenti familiari", "Dependant documents")] : []),
  ];
  const missing = evidence.filter((s) => !checked.includes(s));
  return (
    <>
      <strong>{it ? "730/2026" : "Income tax · AY 2026–27"}</strong>
      <div className={a.wrap}>
        {[t("A · Documenti", "A · Paperwork"), t("B · Importi", "B · Amounts")].map((n, i) => (
          <button key={i} onClick={() => choose(i)} aria-pressed={variant === i}>
            {n}
          </button>
        ))}
      </div>
      {it && (
        <>
          <p>
            {stamp} · {active ? "Verifica dimostrativa" : "Fuori periodo demo"} · Termine ordinario
            30 settembre 2026
          </p>
          <button aria-pressed={inSeason} onClick={() => set(!inSeason)}>
            Simula settembre
          </button>
          <a
            href="https://infoprecompilata.agenziaentrate.gov.it/portale/documents/d/guest/730_istruzioni_2026.pdf"
            target="_blank"
            rel="noreferrer"
          >
            Agenzia delle Entrate · 730/2026
          </a>
        </>
      )}
      {variant === 0 ? (
        <p>
          {t(
            "Spese sanitarie e familiari: raccogli le prove prima di valutare possibili benefici.",
            "Gather evidence for potential deductions. Check which tax regime applies.",
          )}
        </p>
      ) : (
        <>
          <p>
            {t("Imposta pagata nel documento demo", "Sample tax paid")} ·{" "}
            {drawer ? fmt(drawer.minor) : "—"}
          </p>
          <p>
            {t("Voci da verificare", "Items to review")} · {missing.length} ·{" "}
            {t("Valore recuperabile ignoto", "Recoverable amount unknown")}
          </p>
        </>
      )}
      <p>
        {t("Busta paga", "Payslip")} · {pay ? "OK" : "—"}
        <br />
        {t("Cassetto fiscale", "Tax statement")} · {drawer ? "OK" : "—"}
      </p>
      <button onClick={() => p.go("connections")}>
        {t("Gestisci consensi demo", "Manage sample permissions")}
      </button>
      {(["household", "dependants"] as const).map((field) => (
        <label key={field}>
          {field === "household"
            ? t("Vivi con altri?", "Shared household?")
            : t("Familiari a carico?", "Dependants?")}
          <select
            value={p.state[field] ?? ""}
            onChange={(e) => p.save({ ...p.state, [field]: e.target.value })}
          >
            <option value="">{t("Non so", "Unknown")}</option>
            <option value="yes">{t("Sì", "Yes")}</option>
            <option value="no">No</option>
          </select>
        </label>
      ))}
      {evidence.map((s) => (
        <button
          aria-pressed={checked.includes(s)}
          key={s}
          onClick={() =>
            p.save({
              ...p.state,
              checked: checked.includes(s) ? checked.filter((k) => k !== s) : [...checked, s],
            })
          }
        >
          {s} · {checked.includes(s) ? t("Raccolto", "Collected") : t("Manca", "Missing")}
        </button>
      ))}
      <p>
        {t(
          "Idoneità ignota. Un estratto conto non basta. Nessun rimborso calcolato o invio.",
          "Eligibility unknown. A bank statement alone is insufficient. No refund estimate or filing.",
        )}
      </p>
      {!it && (
        <a
          href="https://www.incometax.gov.in/iec/foportal/help/individual/return-applicable-1?Id=292"
          target="_blank"
          rel="noreferrer"
        >
          Income Tax Department · AY 2026–27
        </a>
      )}
      <Follow area="tax" p={p} result={p.demo?.result} />
    </>
  );
}
function Pension({ p }: { p: Planner }) {
  const { it, t, fmt } = locale(p);
  const [kind, pick] = useState("example");
  const [own, enter] = useState(it ? "1200" : "24000"),
    [employer, match] = useState(it ? "300" : "6000"),
    [fee, charge] = useState("1");
  const plan = retirement(parseAmount(own) ?? -1, parseAmount(employer), parseAmount(fee), 20);
  const balance = isReady(p.links.pension)
    ? p.links.pension?.records.find((e) => e.kind === "retirement" && e.date <= p.day)
    : undefined;
  return (
    <>
      <strong>{t("Previdenza complementare", "Retirement planning")}</strong>
      <p>
        {t(
          "Posizione collegata esclusa dalla proiezione",
          "Linked balance excluded from projection",
        )}{" "}
        · {balance ? fmt(balance.minor) : "—"}
      </p>
      <label>
        {t("Scenario", "Scenario")}
        <select value={kind} onChange={(e) => pick(e.target.value)}>
          <option value="example">{t("Esempio", "Example")}</option>
          <option value="none">{t("Nessun piano", "No plan")}</option>
          <option value="partial">{t("Dati incompleti", "Incomplete information")}</option>
        </select>
      </label>
      {kind === "example" ? (
        <>
          <label>
            {t("Versamento annuo", "Annual personal contribution")}
            <input value={own} onChange={(e) => enter(e.target.value)} inputMode="decimal" />
          </label>
          <label>
            {t("Quota azienda annua", "Annual employer component")}
            <input value={employer} onChange={(e) => match(e.target.value)} inputMode="decimal" />
          </label>
          <label>
            {t("Costo annuo %", "Annual fee %")}
            <input value={fee} onChange={(e) => charge(e.target.value)} inputMode="decimal" />
          </label>
          {plan ? (
            <>
              <p>
                {t("Contributi in 20 anni", "20-year contributions")} · {fmt(plan.paid)}
              </p>
              <p>
                {t("Intervallo ipotetico", "Illustrative range")} · {fmt(plan.low)} –{" "}
                {fmt(plan.high)}
              </p>
              <p>
                {t("Effetto costi al 5%", "Fee drag at 5% growth")} · {fmt(plan.drag)}
              </p>
              <small>
                {t(
                  "Crescita annua 1% o 5%, poi costo e versamento a fine anno. Niente imposte o inflazione. Nessuna garanzia.",
                  "Annual growth of 1% or 5%, then fees and a year-end deposit. Ignores taxes and inflation. No guarantee.",
                )}
              </small>
            </>
          ) : (
            <p role="alert">
              {t("Verifica contributi e costo 0–5%.", "Check contributions and 0–5% fee.")}
            </p>
          )}
        </>
      ) : (
        <p>
          {kind === "none"
            ? t("Nessun piano selezionato.", "No plan selected.")
            : t(
                "Richiedi costi e contributi mancanti.",
                "Ask for missing fee and contribution details.",
              )}
        </p>
      )}
      <p>
        {t("Promemoria demo, non scadenza legale", "Sample review date, no statutory deadline")} ·{" "}
        {p.day.slice(0, 4)}-12-31
      </p>
      <a
        href={
          it
            ? "https://www.covip.it/per-il-cittadino/educazione-previdenziale/faq/informazioni-base?page=0"
            : "https://npstrust.org.in/sites/default/files/annual-reports-document/v8-Final-Annual-Report-of-NPS_2025.pdf#page=78"
        }
        target="_blank"
        rel="noreferrer"
      >
        {it ? "COVIP" : "NPS Trust · 2025"}
      </a>
      <Follow area="pension" p={p} result={p.demo?.result} />
    </>
  );
}
export function Planning({ p, section }: { p: Planner; section: Section }) {
  const { t } = locale(p);
  const Content =
    section === "debt"
      ? Debt
      : section === "loans"
        ? LoanView
        : section === "payslip"
          ? Payslip
          : section === "tax"
            ? Tax
            : section === "pension"
              ? Pension
              : null;
  if (!Content) return null;
  return (
    <section className={a.space} data-planning={section}>
      <small>{t("Simulazione educativa", "Educational sample")}</small>
      <Content p={p} />
    </section>
  );
}

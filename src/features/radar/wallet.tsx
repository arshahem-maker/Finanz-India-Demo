"use client";
import { useLayoutEffect, useRef, useState } from "react";
import type { LabMarket } from "@/lib/lab/scenario";
import { Connections } from "./connections";
import {
  currency,
  collect,
  isReady,
  targets,
  sourceLabels,
  type Target,
  type Entry,
  type Links,
} from "./records";
import {
  sections,
  sectionIds,
  summary,
  corrected,
  project,
  propose,
  parseAmount,
  rowId,
  movement,
  type Section,
  type WalletState,
} from "./wallet-model";
import { examples, money } from "./model";
import s from "./phone.module.css";
import w from "./wallet.module.css";

const categories = {
  balance: ["Saldo", "Balance"],
  holding: ["Posizione", "Holding"],
  retirement: ["Pensione", "Retirement"],
  income: ["Entrate", "Income"],
  transfer: ["Giroconto", "Transfer"],
  purchase: ["Acquisto", "Purchase"],
  refund: ["Rimborso", "Refund"],
  mortgage: ["Mutuo", "Home loan"],
  instalment: ["Rata", "Instalment"],
  bill: ["Bolletta", "Bill"],
  renewal: ["Premio", "Premium"],
  subscription: ["Abbonamento", "Subscription"],
  fee: ["Canone", "Fee"],
  tax: ["Imposta", "Tax"],
};
const groups = {
  bills: ["bill", "subscription"],
  insurance: ["renewal"],
  pension: ["retirement"],
  loans: ["mortgage", "instalment"],
  tax: ["tax"],
};
type Props = {
  market: LabMarket;
  links: Links;
  update: (links: Links) => void;
  state: WalletState;
  save: (v: WalletState) => void;
  section: Section;
  go: (v: Section) => void;
  today: string;
  tips: () => void;
  specialist?: React.ReactNode;
};
export function Wallet(props: Props) {
  const { market: m, links, update, state, save, section, go, today, tips } = props;
  const it = m === "it",
    l = it ? 0 : 1,
    t = (a: string, b: string) => (it ? a : b);
  const fmt = (n: number) => money(m, n);
  const source = (k: Target) => sourceLabels[k][l];
  const ready = targets.filter((k) => isReady(links[k]));
  const imported = collect(links);
  const rows = corrected(imported, state);
  const view = summary(rows, today);
  const sample = examples[m];
  const [step, advance] = useState(0);
  const [metric, select] = useState(0);
  const [value, setValue] = useState(
    section === "autopilot" && state.plan ? String(state.plan.buffer / 100) : "",
  );
  const [rate, setRate] = useState("0");
  const [frequency, weekly] = useState(state.plan?.weekly ?? false);
  const [preview, confirm] = useState(false);
  const [term, search] = useState("");
  const [category, filter] = useState("");
  const [from, start] = useState(today.slice(0, 7) + "-01");
  const [until, end] = useState(today);
  const [recurring, repeat] = useState(false);
  const [merchant, describe] = useState("");
  const [selected, choose] = useState("");
  const detail = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    if (selected) detail.current?.focus();
  }, [selected]);
  const bar = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const button = bar.current?.querySelector<HTMLButtonElement>('[aria-current="page"]');
    if (button && bar.current) bar.current.scrollLeft = button.offsetLeft - 12;
  }, [section]);
  const amount = parseAmount(value);
  const stats = [
    t("Entrate", "Income"),
    t("Uscite nette", "Net expenses"),
    t("Differenza", "Cash flow"),
  ];
  const values = [view.income, view.expense, view.flow];
  const available =
    imported.some((r) => r.kind === "balance") && view.rows.some((r) => r.kind === "income");
  const plan = state.plan;
  const proposed = amount === null ? 0 : propose(view.flow, view.liquid, amount, frequency);
  const projection = project(
    view.total,
    amount ?? 0,
    rate.trim() ? Number(rate.replace(",", ".")) : NaN,
  );
  const item = rows.find((e) => rowId(e) === selected);
  const filtered = rows.filter(
    (e) =>
      e.date >= from &&
      e.date <= until &&
      e.date <= today &&
      (!category || e.kind === category) &&
      (!recurring || !!e.frequency) &&
      e.merchant.toLowerCase().includes(term.toLowerCase().trim()),
  );
  const input = (label: string) => (
    <label>
      {label}
      <input
        inputMode="decimal"
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          confirm(false);
        }}
      />
    </label>
  );
  const connect = (
    <button className={s.primary} onClick={() => go("connections")}>
      {sections.connections[l]} · {ready.length}/8
    </button>
  );
  function list(entries: Entry[]) {
    return (
      <ul className={w.entries}>
        {entries.map((e) => (
          <li key={rowId(e)}>
            <button
              onClick={() => {
                choose(rowId(e));
                setValue(String(e.minor / 100));
              }}
            >
              <span>
                {e.merchant}
                <small>
                  {categories[e.kind][l]} · {e.date}
                  {e.frequency === "annual" && t(" · annuale", " · annual")}
                  {e.unitPriceMinor && " · " + fmt(e.unitPriceMinor) + "/kWh"}
                </small>
              </span>
              <b>{fmt(e.minor)}</b>
            </button>
          </li>
        ))}
      </ul>
    );
  }
  function add() {
    if (!merchant.trim() || amount === null || !amount || state.manual.length >= 100) return;
    const e: Entry = {
      id: crypto.randomUUID(),
      date: today,
      merchant: merchant.trim(),
      account: "other",
      source: "bank",
      revision: 0,
      kind: "purchase",
      minor: amount,
      currency: currency(m),
    };
    save({ ...state, manual: [...state.manual, e] });
    describe("");
    setValue("");
  }
  const guidance = it
    ? ["Scegli una fonte", "Controlla i permessi", "Verifica i dati", "Conferma l’esempio"]
    : ["Choose a source", "Review permission", "Check the records", "Confirm your sample"];
  return (
    <div className={w.wrap}>
      <div className={w.bar} ref={bar} role="group" aria-label={t("Sezioni", "Money sections")}>
        {sectionIds.map((key) => (
          <button
            key={key}
            aria-current={section === key ? "page" : undefined}
            onClick={() => go(key)}
          >
            {sections[key][l]}
          </button>
        ))}
      </div>
      {props.specialist}
      {section === "connections" && (
        <section className={w.connect}>
          <Connections market={m} links={links} update={update} />
        </section>
      )}
      {section === "recap" && (
        <>
          {!ready.length && (
            <section className={s.card}>
              <h2>{t("Nessuna fonte collegata", "No connected sources")}</h2>
              <p>
                {step + 1}/4 · {guidance[step]}
              </p>
              {step < 3 ? (
                <button className={s.primary} onClick={() => advance(step + 1)}>
                  {t("Continua", "Continue")}
                </button>
              ) : (
                connect
              )}
              {step > 0 && (
                <button onClick={() => advance(step - 1)}>{t("Indietro", "Back")}</button>
              )}
              <h3>{t("Anteprima · solo esempio", "Example preview only")}</h3>
              <strong>{fmt(sample.income - sample.rent - sample.bills - sample.food)}</strong>
              <p>
                {t(
                  "Disponibile dopo affitto, bollette e spesa.",
                  "Left after sample rent, bills and groceries.",
                )}
              </p>
              <dl>
                {[
                  [stats[0], sample.income],
                  [t("Affitto", "Rent"), -sample.rent],
                  [t("Bollette", "Bills"), -sample.bills],
                  [t("Spesa", "Groceries"), -sample.food],
                ].map(([label, n]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{fmt(Number(n))}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
          {!!rows.length && (
            <section className={s.card}>
              <h2>
                {t("Mese fino al", "Month through")} {today}
              </h2>
              <strong>{fmt(view.flow)}</strong>
              <p>
                {t("Flusso netto · solo dati disponibili", "Net flow · available records only")}
              </p>
              <div className={w.chart}>
                {values.map((n, i) => (
                  <button key={i} aria-pressed={metric === i} onClick={() => select(i)}>
                    <span>{stats[i]}</span>
                    <i
                      style={{
                        width: (100 * Math.abs(n)) / Math.max(1, ...values.map(Math.abs)) + "%",
                      }}
                    />
                    <b>{fmt(n)}</b>
                  </button>
                ))}
              </div>
              <p role="status">
                {stats[metric]} · {fmt(values[metric])} ·{" "}
                {metric === 2
                  ? t("Entrate meno uscite nette.", "Income less net expenses.")
                  : metric === 1
                    ? t(
                        "Rimborsi sottratti. Giroconti esclusi.",
                        "Refunds deducted. Transfers excluded.",
                      )
                    : t("Stipendio contato una volta.", "Salary counted once.")}
              </p>
              <button onClick={() => go("wallet")}>
                {t("Vedi movimenti", "View transactions")}
              </button>
              {connect}
            </section>
          )}
          <button className={s.primary} onClick={tips}>
            Smart Tips
          </button>
        </>
      )}
      {section === "wallet" && (
        <>
          <section className={s.card}>
            <button className={s.primary} onClick={() => go("invest")}>
              {t("Apri i tuoi investimenti", "Open your holdings")}
            </button>
            <h2>{t("Attività incluse", "Included assets")}</h2>
            <strong>{view.assets.length ? fmt(view.total) : "—"}</strong>
            <p>
              {t("Liquidità", "Liquid balance")} ·{" "}
              {view.assets.some((e) => e.kind === "balance") ? fmt(view.liquid) : "—"}
            </p>
            <p>
              {t(
                "Debiti residui non disponibili. Totale parziale, non patrimonio netto. Bollette e premi sono costi.",
                "Outstanding debt unavailable. This partial asset total excludes liabilities. Bills and premiums are costs.",
              )}
            </p>
            {view.assets.map((e) => (
              <p key={rowId(e)}>
                {source(e.source)} · {e.merchant} · {fmt(e.minor)} · {e.date}
              </p>
            ))}
            {view.assets.length > 0 && (
              <button className={s.primary} onClick={() => go("projection")}>
                {t("Valore di mercato · 30 anni", "Market value · 30 years")}
              </button>
            )}
            {connect}
          </section>
          <section className={s.card}>
            <h2>{t("Movimenti", "Transactions")}</h2>
            <label>
              {t("Cerca", "Merchant search")}
              <input type="search" value={term} onChange={(e) => search(e.target.value)} />
            </label>
            <label>
              {t("Tipo", "Category")}
              <select value={category} onChange={(e) => filter(e.target.value)}>
                <option value="">{t("Tutti", "All")}</option>
                {Object.entries(categories).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v[l]}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {t("Dal", "From")}
              <input type="date" value={from} onChange={(e) => start(e.target.value)} />
            </label>
            <label>
              {t("Al", "To")}
              <input type="date" value={until} onChange={(e) => end(e.target.value)} />
            </label>
            <button aria-pressed={recurring} onClick={() => repeat(!recurring)}>
              {t("Solo ricorrenti", "Recurring only")}
            </button>
            {view.unmatched.length > 0 && (
              <p>{t("Giroconto da verificare", "Unpaired transfer excluded")}</p>
            )}
            <p>
              {t("Flusso filtrato", "Filtered cash flow")} ·{" "}
              {fmt(filtered.reduce((sum, e) => sum + movement(e), 0))}
            </p>
            {filtered.length ? (
              list(filtered)
            ) : (
              <p>{t("Nessun movimento", "No matching records")}</p>
            )}
          </section>
          {!item && (
            <section className={s.card}>
              <h2>{t("Spesa manuale", "Manual expense")}</h2>
              <label>
                {t("Descrizione", "Description")}
                <input maxLength={54} value={merchant} onChange={(e) => describe(e.target.value)} />
              </label>
              {input(t("Importo", "Amount"))}
              <button
                className={s.primary}
                disabled={!amount || !merchant.trim() || state.manual.length >= 100}
                onClick={add}
              >
                {t("Aggiungi spesa", "Add expense")}
              </button>
              {state.manual.length > 0 && (
                <button onClick={() => save({ ...state, manual: state.manual.slice(0, -1) })}>
                  {t("Annulla ultima spesa", "Undo last expense")}
                </button>
              )}
            </section>
          )}
        </>
      )}
      {item && (
        <section ref={detail} tabIndex={-1} className={s.card}>
          <h2>{item.merchant}</h2>
          <p>
            {item.date} ·{" "}
            {item.revision ? source(item.source) + " v" + item.revision : t("Manuale", "Manual")} ·{" "}
            {categories[item.kind][l]}
          </p>
          <p>
            {item.next && t("Prossima data ", "Next date ")}
            {item.next}
          </p>
          {item.related && (
            <p>
              {t("Riferimento", "Linked record")} · {item.related}
            </p>
          )}
          {item.kind !== "transfer" && (
            <>
              {input(t("Correggi importo", "Correct amount"))}
              <p>
                {t("Modifica solo il riepilogo locale.", "Changes the local wallet view only.")}
              </p>
              <button
                disabled={amount === null}
                onClick={() => {
                  if (amount !== null)
                    save({ ...state, corrections: { ...state.corrections, [selected]: amount } });
                  choose("");
                  setValue("");
                }}
              >
                {t("Applica", "Apply correction")}
              </button>
              {state.corrections[selected] !== undefined && (
                <button
                  onClick={() => {
                    const corrections = { ...state.corrections };
                    delete corrections[selected];
                    save({ ...state, corrections });
                    choose("");
                    setValue("");
                  }}
                >
                  {t("Annulla correzione", "Undo correction")}
                </button>
              )}
            </>
          )}
          <button
            onClick={() => {
              choose("");
              setValue("");
            }}
          >
            {t("Chiudi dettaglio", "Close detail")}
          </button>
        </section>
      )}
      {section === "budget" && (
        <section className={s.card}>
          <h2>{t("Limite mensile", "Monthly limit")}</h2>
          {input(t("Nuovo limite", "New limit"))}
          <button
            className={s.primary}
            disabled={!amount}
            onClick={() => {
              if (amount) save({ ...state, limit: amount });
            }}
          >
            {t("Imposta limite", "Set limit")}
          </button>
          <p>
            {stats[1]} · {fmt(view.expense)}
          </p>
          {state.limit !== undefined && (
            <strong>
              {t("Residuo", "Remaining")} · {fmt(state.limit - view.expense)}
            </strong>
          )}
          <p>
            {t("Solo movimenti disponibili fino al", "Only available records through")} {today}
          </p>
          {connect}
        </section>
      )}
      {section === "projection" && (
        <section className={s.card}>
          <h2>{t("Ipotesi a 30 anni", "30-year illustration")}</h2>
          {view.assets.length ? (
            <>
              <p>
                {t("Attività iniziali", "Opening assets")} · {fmt(view.total)}
              </p>
              {input(t("Versamento mensile", "Monthly contribution"))}
              <label>
                {t("Tasso nominale annuo", "Annual nominal rate")} %{" "}
                <input value={rate} inputMode="decimal" onChange={(e) => setRate(e.target.value)} />
              </label>
              <p>
                {t(
                  "Esempio indipendente. Ogni mese applica il tasso annuo diviso 12, arrotonda ai centesimi e aggiunge il versamento. Senza imposte, costi o inflazione. Nessuna garanzia.",
                  "Independent illustration. Each month applies the annual rate divided by 12, rounds to minor units and adds the contribution. Excludes tax, fees and inflation. No guarantee.",
                )}
              </p>
              {projection.length && (!value || amount !== null) ? (
                <>
                  <strong>{fmt(projection[29].end)}</strong>
                  <div
                    className={w.table}
                    tabIndex={0}
                    role="region"
                    aria-label={t("Flussi annuali", "Yearly cash flow")}
                  >
                    <table>
                      <thead>
                        <tr>
                          {[
                            t("Anno", "Year"),
                            t("Inizio", "Start"),
                            t("Versato", "Paid"),
                            t("Variazione", "Change"),
                            t("Fine", "End"),
                          ].map((label) => (
                            <th key={label}>{label}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {projection.map((row) => (
                          <tr key={row.year}>
                            <th>{row.year}</th>
                            {[row.start, row.paid, row.growth, row.end].map((n, i) => (
                              <td key={i}>{fmt(n)}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              ) : (
                <p role="alert">
                  {t(
                    "Controlla l’importo e il tasso da −10 a 15%.",
                    "Check the amount and rate from −10 to 15%.",
                  )}
                </p>
              )}
            </>
          ) : (
            connect
          )}
        </section>
      )}
      {section === "autopilot" && (
        <section className={s.card}>
          <h2>Autopilot</h2>
          <p>
            {t(
              "Simulazione. Nessun bonifico. Minore fra flusso e liquidità, meno riserva. Per la settimana moltiplica per 12/52.",
              "Simulation only. No transfers. Take the smaller of cash flow and liquid balance, subtract the buffer and multiply by 12/52 for weekly runs.",
            )}
          </p>
          {!available ? (
            connect
          ) : (
            <>
              {input(t("Riserva", "Buffer"))}
              <button
                aria-pressed={frequency}
                onClick={() => {
                  weekly(!frequency);
                  confirm(false);
                }}
              >
                {frequency ? t("Ogni settimana", "Weekly") : t("Ogni mese", "Monthly")}
              </button>
              <button disabled={amount === null} onClick={() => confirm(true)}>
                {t("Anteprima", "Preview plan")}
              </button>
              {preview && amount !== null && (
                <>
                  <strong>{fmt(proposed)}</strong>
                  <button
                    className={s.primary}
                    onClick={() => {
                      save({
                        ...state,
                        plan: {
                          buffer: amount,
                          weekly: frequency,
                          paused: false,
                          history: plan?.history ?? [],
                        },
                      });
                      confirm(false);
                    }}
                  >
                    {t("Conferma piano", "Confirm plan")}
                  </button>
                </>
              )}
              {plan && (
                <>
                  <p>
                    {t("Riserva", "Buffer")} · {fmt(plan.buffer)} ·{" "}
                    {plan.weekly ? t("Ogni settimana", "Weekly") : t("Ogni mese", "Monthly")}
                  </p>
                  <button
                    onClick={() => save({ ...state, plan: { ...plan, paused: !plan.paused } })}
                  >
                    {plan.paused ? t("Riprendi", "Resume") : t("Pausa", "Pause")}
                  </button>
                  <button
                    disabled={plan.paused || plan.history.some((h) => h.date === today)}
                    onClick={() =>
                      save({
                        ...state,
                        plan: {
                          ...plan,
                          history: [
                            {
                              date: today,
                              minor: propose(view.flow, view.liquid, plan.buffer, plan.weekly),
                            },
                            ...plan.history,
                          ],
                        },
                      })
                    }
                  >
                    {t("Simula oggi", "Dry run today")}
                  </button>
                  {plan.history.map((h) => (
                    <p key={h.date}>
                      {h.date} · {fmt(h.minor)}
                    </p>
                  ))}
                </>
              )}
            </>
          )}
        </section>
      )}
      {section in groups && (
        <section className={s.card}>
          <h2>{sections[section][l]}</h2>
          {list(rows.filter((e) => groups[section as keyof typeof groups].includes(e.kind)))}
          {section === "bills" && (
            <p>
              {t(
                "Il totale della bolletta non indica il prezzo per kWh.",
                "A bill total alone does not establish a unit price.",
              )}
            </p>
          )}
          {!rows.some((e) => groups[section as keyof typeof groups].includes(e.kind)) && (
            <p>{t("Dati mancanti", "Missing records")}</p>
          )}
          {connect}
        </section>
      )}
    </div>
  );
}

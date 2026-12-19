"use client";
import { useState, useRef, useLayoutEffect } from "react";
import { Eye, EyeOff, ArrowLeft, Plus, ChevronRight, Bookmark } from "lucide-react";
import { after } from "./feed-model";
import { parseAmount } from "./wallet-model";
import type { Entry } from "./records";
import {
  themes,
  cash,
  confirmTrade,
  reverse,
  quantity,
  positions,
  preview,
  watch,
  currency,
  quote,
  manual,
  snapshot,
  stale,
  tradable,
  factor,
  windows,
  type Context,
  type Portfolio,
  type Trade,
} from "./invest-model";
import s from "./invest.module.css";
type Props = {
  c: Context;
  p: Portfolio;
  update: (fn: (old: Portfolio) => Portfolio) => void;
  broker: Entry[];
  connect: () => void;
  learn: () => void;
  tax: () => void;
  event?: string;
};
type Page =
  "home" | "themes" | "edit" | "detail" | "order" | "ledger" | "accounts" | "news" | "plan";
export function Invest({ c, p, update, broker, connect, learn, tax, event }: Props) {
  const it = c.market === "it",
    t = (a: string, b: string) => (it ? a : b);
  const [page, show] = useState<Page>("home"),
    [index, select] = useState(0),
    [key, focus] = useState("");
  const [period, range] = useState(0),
    [hidden, mask] = useState(false),
    [units, enter] = useState(""),
    [basis, paid] = useState("");
  const [amount, ask] = useState(""),
    [draft, review] = useState<Trade | null>(null),
    [note, tell] = useState("");
  const [step, advance] = useState(0),
    [limit, cap] = useState(String(p.target ?? 40));
  const heading = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    heading.current?.closest('[data-tab="money"]')?.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, [page]);
  const rows = positions(c, p, broker),
    row = rows.find((r) => r.key === key);
  const stats = snapshot(rows, period),
    theme = themes[index],
    price = quote(c, index);
  const fmt = (n: number | null) =>
    n === null
      ? "—"
      : hidden
        ? "••••"
        : new Intl.NumberFormat(it ? "it-IT" : "en-IN", {
            style: "currency",
            useGrouping: "always",
            currency: currency(c),
          }).format(n / 100);
  const account = {
    manual: t("Manuale", "Manual"),
    broker: t("Broker · sola lettura", "Read-only broker"),
    paper: t("Simulatore", "Paper"),
  };
  const title = {
    home: t("Portafoglio", "Portfolio"),
    themes: t("Cosa vuoi seguire?", "What would you like to follow?"),
    detail: t("Dettaglio", "Position details"),
    edit: t("Posizione manuale", "Manual position"),
    order: t("Ordine simulato", "Paper order"),
    ledger: t("Registro", "Ledger"),
    accounts: t("Altri conti", "Other accounts"),
    news: t("Notizie", "News"),
    plan: t("Il mio piano", "My plan"),
  };
  const scale = Math.max(...stats.points) - Math.min(...stats.points) || 1;
  const points = stats.points
    .map((v, i) => [i * 36, 90 - ((v - Math.min(...stats.points)) * 78) / scale].join(","))
    .join(" ");
  function go(to: Page) {
    show(to);
    tell("");
    review(null);
    ask("");
    advance(0);
  }
  function edit(id: number) {
    const item = p.manual.find((r) => r.id === id);
    select(id);
    enter(item ? String(item.units / factor) : "");
    paid(item?.basis == null ? "" : String(item.basis / 100));
    go("edit");
  }
  const lesson = (
    <button onClick={learn}>
      {t("Lezione sul rischio", "Learn about risk")} <ChevronRight size={17} />
    </button>
  );
  const follow = (id: number) => (
    <button aria-pressed={p.watch.includes(id)} onClick={() => update((old) => watch(old, id))}>
      <Bookmark size={16} />
      {p.watch.includes(id) ? t("Non seguire più", "Unfollow") : t("Segui", "Follow")}
    </button>
  );
  const order = (id: number) =>
    tradable(c) && (
      <button
        disabled={hidden || quote(c, id) === null || stale(c)}
        onClick={() => {
          select(id);
          go("order");
        }}
      >
        {t("Simula acquisto", "Preview paper order")}
      </button>
    );
  const newsId = index;
  const exposure = rows
    .filter((r) => r.id === newsId)
    .reduce((n, r) => n + (r.marketValue ?? 0), 0);
  const maxWeight = stats.total
    ? (Math.max(
        ...themes.map((_, id) =>
          rows.filter((r) => r.id === id).reduce((v, r) => v + (r.marketValue ?? 0), 0),
        ),
        ...rows.filter((r) => r.id === null).map((r) => r.marketValue ?? 0),
      ) *
        100) /
      stats.total
    : 0;
  const source = t("Prezzi fittizi", "Fictional prices") + " · " + c.stamp + " · " + currency(c);
  return (
    <section className={s.invest} data-invest={page} data-event={event}>
      <div className={s.line}>
        {page !== "home" && (
          <button aria-label={t("Indietro", "Back")} onClick={() => go("home")}>
            <ArrowLeft size={18} />
          </button>
        )}
        <h2 ref={heading} tabIndex={-1}>
          {title[page]}
        </h2>
        <button
          disabled={page === "edit" || page === "order"}
          aria-label={
            hidden ? t("Mostra importi", "Show amounts") : t("Nascondi importi", "Hide amounts")
          }
          onClick={() => mask(!hidden)}
        >
          {hidden ? <EyeOff size={19} /> : <Eye size={19} />}
        </button>
      </div>
      <small>
        {source} · {t("Nessuna operazione reale", "No real trades")}
      </small>
      {stale(c) && (
        <p role="alert">{t("Prezzo scaduto. Ordini bloccati.", "Stale quote. Orders disabled.")}</p>
      )}
      {page === "home" && (
        <>
          <article className={s.hero}>
            <small>{t("TOTALE INVESTIMENTI", "INVESTMENT VALUE")}</small>
            <strong>{fmt(stats.total)}</strong>
            {stats.missing > 0 && (
              <p>
                {stats.missing} · {t("senza prezzo, esclusi", "unpriced, excluded")}
              </p>
            )}
            {stats.delta !== null ? (
              <>
                <p>
                  {fmt(stats.delta)} · {stats.percent?.toFixed(2)}%
                </p>
                <svg
                  viewBox="0 0 288 100"
                  role="img"
                  aria-label={t("Andamento simulato", "Simulated trend")}
                >
                  <polyline
                    fill="none"
                    stroke="currentColor"
                    strokeLinejoin="round"
                    strokeWidth="3"
                    points={points}
                  />
                </svg>
                <div className={s.period}>
                  {(it
                    ? ["1G", "1S", "1M", "3M", "1A", "MAX"]
                    : ["1D", "1W", "1M", "3M", "1Y", "MAX"]
                  ).map((label, i) => (
                    <button key={i} aria-pressed={period === i} onClick={() => range(i)}>
                      {label}
                    </button>
                  ))}
                </div>
                <small>
                  {after(c.stamp, -windows[period])} → {c.stamp} ·{" "}
                  {t(
                    "Quantità attuali a prezzi simulati, escluso broker. Non è rendimento personale.",
                    "Current units repriced on a sample path, excluding broker holdings. Not personal returns.",
                  )}
                </small>
              </>
            ) : (
              <p>
                {rows.length
                  ? t("Storico non disponibile", "History unavailable")
                  : t("Nessuna posizione", "No holdings")}
              </p>
            )}
          </article>
          {tradable(c) && (
            <button onClick={() => go("ledger")}>
              {t("Liquidità virtuale", "Paper cash")} · {fmt(cash(p))} <ChevronRight size={16} />
            </button>
          )}
          <button className={s.lime} onClick={() => go("accounts")}>
            <Plus size={16} />
            {t("Aggiungi investimenti", "Add investments")}
          </button>
          <button onClick={() => go("themes")}>
            {t("Radar di mercato", "Market Radar")} · {p.watch.length}/6
          </button>
          <h3>{t("I tuoi investimenti", "Your holdings")}</h3>
          {rows.map((r) => (
            <button
              key={r.key}
              className={s.row}
              onClick={() => {
                focus(r.key);
                go("detail");
              }}
            >
              <span>
                {r.name}
                <small>
                  {account[r.account]} · {hidden ? "••••" : r.units} ×
                </small>
              </span>
              <span>
                {fmt(r.marketValue)}
                <small>
                  {stats.total && r.marketValue !== null
                    ? ((100 * r.marketValue) / stats.total).toFixed(1) + "%"
                    : "—"}
                </small>
              </span>
            </button>
          ))}
          {(p.history.length > 0 || rows.some((r) => r.account === "broker")) && (
            <details>
              <summary>{t("Cronologia posizioni", "Holdings timeline")}</summary>
              {rows
                .filter((r) => r.account === "broker")
                .map((r) => (
                  <p key={r.key}>
                    {r.stamp} · {r.name} · {account.broker} · {fmt(r.marketValue)}{" "}
                    {stale({ ...c, stamp: r.stamp }) && t("Dato datato", "Stale snapshot")}
                  </p>
                ))}
              {p.history.map((h, i) => (
                <p key={i}>
                  {h.day} · {themes[h.id][0]} · {account.manual} ·{" "}
                  {h.units
                    ? (hidden ? "••••" : h.units / factor) +
                      " · " +
                      t("Costo", "Cost") +
                      " " +
                      fmt(h.basis)
                    : t("Chiusa", "Closed")}
                </p>
              ))}
            </details>
          )}
          <button onClick={() => go("plan")}>
            {t("Crea il tuo piano", "Allocation plan")} · {p.target === null ? "—" : p.target + "%"}
          </button>
          {p.target !== null && maxWeight > p.target && (
            <p role="status">
              {t("Peso oltre la soglia scelta", "Weight exceeds your chosen limit")}
            </p>
          )}
          <button onClick={tax}>{t("Documenti fiscali", "Tax paperwork")}</button>
          <h3>{t("Novità sui tuoi titoli", "Market stories")}</h3>
          {[0, 4, 5].map((id, i) => (
            <button
              key={id}
              onClick={() => {
                select(id);
                go("news");
              }}
            >
              {themes[id][0]} · {["−12%", "+6%", "−3.1%"][i]} <ChevronRight size={16} />
            </button>
          ))}
          <details>
            <summary>{t("Metriche chiave", "Key metrics")}</summary>
            <p>
              {t(
                "La volatilità misura la variabilità. Lo Sharpe rapporta il rendimento in eccesso alla volatilità. Serie storica insufficiente per stimarli.",
                "Volatility measures variability. Sharpe compares excess return to volatility. There is insufficient history to estimate either.",
              )}
            </p>
          </details>
        </>
      )}
      {page === "accounts" && (
        <>
          {c.region === "local" && (
            <button onClick={connect}>
              {t("Collega un broker · sola lettura", "Connect a read-only broker")}
            </button>
          )}
          <button disabled={hidden} onClick={() => edit(0)}>
            {t("Carica a mano", "Enter manually")}
          </button>
          <button onClick={() => go("themes")}>{t("Non ho un broker", "No broker")}</button>
          <p>
            {t(
              "I dati manuali restano separati dal saldo del portafoglio. Non duplicare una posizione già collegata.",
              "Manual examples stay outside your wallet balance. Avoid adding the same holding from two sources.",
            )}
          </p>
          {lesson}
        </>
      )}
      {page === "themes" && (
        <>
          <p>{t("Seguire non significa possedere.", "Following does not create a holding.")}</p>
          {themes.slice(0, 6).map((u, id) => (
            <article key={id}>
              <small>
                {u[0]} · {fmt(quote(c, id))}
              </small>
              <h3>{u[it ? 1 : 2]}</h3>
              <p>{u[it ? 3 : 4]}</p>
              <div className={s.line}>
                {follow(id)}
                <button disabled={hidden} onClick={() => edit(id)}>
                  {t("Manuale", "Manual")}
                </button>
                {order(id)}
              </div>
              {lesson}
            </article>
          ))}
        </>
      )}
      {page === "edit" && (
        <>
          <label>
            {t("Titolo demo", "Sample asset")}
            <select value={index} onChange={(e) => edit(Number(e.target.value))}>
              {themes.map((u, i) => (
                <option key={i} value={i}>
                  {u[0]}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t("Quantità", "Units")}
            <input inputMode="decimal" value={units} onChange={(e) => enter(e.target.value)} />
          </label>
          <label>
            {t("Costo totale facoltativo", "Total cost optional")} · {currency(c)}
            <input inputMode="decimal" value={basis} onChange={(e) => paid(e.target.value)} />
          </label>
          <button
            className={s.lime}
            onClick={() => {
              const qty = quantity(units),
                cost = parseAmount(basis);
              if (!qty || (basis && cost === null)) {
                tell(
                  t(
                    "Controlla quantità (6 decimali) e costo.",
                    "Check units (up to 6 decimals) and cost.",
                  ),
                );
                return;
              }
              update((old) => manual(old, { id: index, units: qty, basis: cost, day: c.day }));
              go("home");
            }}
          >
            {t("Salva posizione", "Save holding")}
          </button>
        </>
      )}
      {page === "detail" && row && (
        <>
          <h3>
            {row.name} · {account[row.account]}
          </h3>
          <p>
            {hidden ? "••••" : row.units} · {fmt(row.marketValue)} · {row.stamp}
          </p>
          <p>
            {t("Costo totale", "Total cost")} · {fmt(row.basis)}
            <br />
            {t("Differenza", "Difference")} ·{" "}
            {fmt(
              row.basis === null || row.marketValue === null ? null : row.marketValue - row.basis,
            )}
          </p>
          {row.id !== null && row.id < 6 && follow(row.id)}
          {row.account === "manual" && row.id !== null && (
            <>
              <button disabled={hidden} onClick={() => edit(row.id!)}>
                {t("Modifica", "Edit")}
              </button>
              <button
                onClick={() => {
                  update((old) => manual(old, { id: row.id!, units: 0, basis: null, day: c.day }));
                  go("home");
                }}
              >
                {t("Rimuovi posizione", "Remove holding")}
              </button>
            </>
          )}
          {row.account === "paper" && <button onClick={() => go("ledger")}>{title.ledger}</button>}
          {row.account === "broker" && (
            <button onClick={connect}>{t("Gestisci collegamenti", "Manage connections")}</button>
          )}
          {lesson}
        </>
      )}
      {page === "plan" && (
        <>
          <label>
            {t("Peso massimo per titolo %", "Maximum weight per asset %")}
            <input
              type="number"
              min={1}
              max={100}
              value={limit}
              onChange={(e) => cap(e.target.value)}
            />
          </label>
          <p>
            {t("Peso massimo osservato", "Largest priced weight")} ·{" "}
            {stats.total ? maxWeight.toFixed(1) + "%" : "—"}
          </p>
          <button
            disabled={!Number.isInteger(Number(limit)) || Number(limit) < 1 || Number(limit) > 100}
            onClick={() => {
              update((old) => ({ ...old, target: Number(limit) }));
              go("home");
            }}
          >
            {t("Salva soglia", "Save threshold")}
          </button>
          {lesson}
        </>
      )}
      {page === "news" && (
        <>
          <small>
            {step + 1}/4 · {theme[0]}
          </small>
          <p>
            {
              [
                c.stamp +
                  " · " +
                  (index === 0
                    ? t(
                        "Aster −12% dopo un rinvio degli ordini di chip.",
                        "Aster fell 12% after chip orders were delayed.",
                      )
                    : index === 4
                      ? t(
                          "Vela +6% dopo vendite superiori alle attese.",
                          "Vela rose 6% after stronger than expected sales.",
                        )
                      : t(
                          "Meridian −3,1% dopo il calo di tre grandi società.",
                          "Meridian fell 3.1% as three large companies declined.",
                        )) +
                  " " +
                  t("Indice globale demo +0,8%.", "Sample global index +0.8%."),

                t("Valore esposto", "Position exposure") +
                  " · " +
                  fmt(exposure) +
                  " · " +
                  t("Variazione simulata 1G", "Simulated 1D change") +
                  " " +
                  fmt(
                    snapshot(
                      rows.filter((r) => r.id === index),
                      0,
                    ).delta,
                  ),
                theme[it ? 3 : 4] +
                  " " +
                  (stats.total
                    ? ((100 * exposure) / stats.total).toFixed(1) +
                      t("% del totale con prezzo", "% of priced holdings")
                    : t("Nessun totale disponibile", "No priced holdings")),
                t(
                  "Un movimento non è un segnale di acquisto o vendita. Verifica concentrazione e orizzonte.",
                  "A price move is not a buy or sell signal. Review concentration and time horizon.",
                ),
              ][step]
            }
          </p>
          {step < 3 ? (
            <button onClick={() => advance(step + 1)}>{t("Avanti", "Next")}</button>
          ) : (
            lesson
          )}
          {step > 0 && (
            <button onClick={() => advance(step - 1)}>{t("Precedente", "Previous")}</button>
          )}
        </>
      )}
      {page === "order" && tradable(c) && (
        <>
          <h3>
            {theme[0]} · {fmt(price)}
          </h3>
          <p>
            {t("Liquidità virtuale", "Paper cash")} · {fmt(cash(p))}
          </p>
          {draft ? (
            <>
              <p>
                {draft.units / factor} × {fmt(draft.price)} · {fmt(draft.cost)}
                <br />
                {t("Commissione", "Fee")} · {fmt(draft.fee)}
                <br />
                {t("Residuo", "Remaining")} · {fmt(cash(p) - draft.fee - draft.cost)}
              </p>
              <button
                className={s.lime}
                onClick={() => {
                  update((old) => confirmTrade(c, old, draft));
                  go("ledger");
                }}
              >
                Conferma simulazione
              </button>
            </>
          ) : (
            <>
              <label>
                Importo USD
                <input inputMode="decimal" value={amount} onChange={(e) => ask(e.target.value)} />
              </label>
              <button
                onClick={() => {
                  const r = preview(c, p, index, parseAmount(amount) ?? 0);
                  if (typeof r === "string")
                    tell(
                      {
                        funds: "Liquidità insufficiente",
                        amount: "Controlla importo",
                        stale: "Prezzo scaduto",
                        unsupported: "Non disponibile",
                      }[r],
                    );
                  else {
                    tell("");
                    review(r);
                  }
                }}
              >
                Anteprima
              </button>
            </>
          )}
          <button onClick={() => go("home")}>Annulla</button>
        </>
      )}
      {page === "ledger" && tradable(c) && (
        <>
          <strong>Liquidità virtuale · {fmt(cash(p))}</strong>
          <p>
            {c.stamp} · {fmt(100000)}
          </p>
          {p.trades.map((r) => (
            <article key={r.seq}>
              <h3>
                #{r.seq} · {themes[r.id][0]}
              </h3>
              <p>
                {r.day} · {hidden ? "••••" : r.units / factor} × {fmt(r.price)} ·{" "}
                {fmt(-r.cost - r.fee)}
              </p>
              {r.reversed ? (
                <p>
                  {r.reversed} · Storno · {fmt(r.cost + r.fee)}
                </p>
              ) : (
                <button onClick={() => update((old) => reverse(c, old, r.seq))}>
                  Storna simulazione
                </button>
              )}
            </article>
          ))}
        </>
      )}
      {note && <p role="status">{note}</p>}
    </section>
  );
}

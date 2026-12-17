"use client";
import { useState } from "react";
import { cardFor, evaluate, rules, type Evidence, type Route } from "./rules";
import { sourceLabels } from "./records";
import { money } from "./model";
import s from "./phone.module.css";
export function Advice({
  e,
  day,
  route,
  close,
  complete,
}: {
  e: Evidence;
  day: string;
  route: Route;
  close: () => void;
  complete: (choice: "completed" | "dismissed") => void;
}) {
  const it = e.market === "it",
    t = (a: string, b: string) => (it ? a : b);
  const [expanded, expand] = useState(route === "detail");
  const [checks, mark] = useState<string[]>([]);
  const [answer, respond] = useState<boolean | null>(null);
  const [posts, setPosts] = useState(0),
    [paused, pause] = useState(false);
  const [cost, change] = useState(0);
  const [rate, adjust] = useState(5);
  const result = evaluate(e, e.market, day, route);
  const [target, method, italian, english, itItems, enItems] = rules[e.id];
  const steps = (it ? itItems : enItems).split(" · ");
  const fmt = (n: number) => money(e.market, n);
  const installment = (pct: number) => {
    const monthly = pct / 1200;
    return Math.round(((it ? 9000000 : 250000000) * monthly) / (1 - (1 + monthly) ** -120));
  };
  const isLearn = method === "learn",
    jar = method === "jar";
  const canFinish = jar ? posts > 0 : isLearn ? answer === true : checks.length === steps.length;
  const impact = result.net;
  const title = cardFor(e.id)[e.market];
  const example = t("Esempio", "Sample");
  return (
    <article className={s.card} data-advice={e.id}>
      <b>
        {e.id} · {route === "push" ? t("Notifica simulata", "Simulated push") : example}
      </b>
      <h2>{title}</h2>
      <small>
        {target ? sourceLabels[target][it ? 0 : 1] : example} · {e.date} → {e.expires}
      </small>
      {result.reason ? (
        <p role="status">
          {t(
            "Non disponibile. Verifica area e dati aggiornati.",
            "Unavailable. Check active area and fresh evidence.",
          )}{" "}
          ({result.reason})
        </p>
      ) : (
        <>
          <p>{it ? italian : english}</p>
          <p>
            {impact === null
              ? t("Stima non disponibile", "Estimate unavailable")
              : t("Differenza possibile", "Possible difference") +
                " · " +
                fmt(impact) +
                (e.id === "N3" ? t(" una tantum", " once") : t(" /anno", " /year"))}
          </p>
          {!expanded ? (
            <button className={s.primary} onClick={() => expand(true)}>
              {t("Apri dettaglio", "Open details")}
            </button>
          ) : (
            <>
              {isLearn ? (
                <>
                  <h3>{t("Quale conclusione è corretta?", "Which conclusion follows?")}</h3>
                  {[true, false]
                    .sort((a, b) =>
                      e.id.charCodeAt(1) % 2 ? Number(a) - Number(b) : Number(b) - Number(a),
                    )
                    .map((v) => (
                      <button key={String(v)} className={s.option} onClick={() => respond(v)}>
                        {v
                          ? steps[0]
                          : t("Il risultato futuro è certo", "The future result is certain")}
                      </button>
                    ))}
                  {answer !== null && (
                    <p role="status">
                      {answer
                        ? t("Esatto", "Correct")
                        : t(
                            "Riprova. Il risultato resta incerto.",
                            "Try again. The outcome is still uncertain.",
                          )}
                    </p>
                  )}
                </>
              ) : jar ? (
                <>
                  <p>
                    {steps[0]} · {fmt(posts * 100)} / {fmt(500)}
                  </p>
                  <button disabled={paused || posts === 5} onClick={() => setPosts(posts + 1)}>
                    {t("Simula un post", "Simulate post")}
                  </button>
                  <button disabled={!posts} onClick={() => setPosts(posts - 1)}>
                    {t("Annulla ultimo", "Undo last")}
                  </button>
                  <button onClick={() => pause(!paused)}>
                    {paused ? t("Riprendi", "Resume") : t("Pausa", "Pause")}
                  </button>
                </>
              ) : (
                <>
                  {method === "stress" && (
                    <>
                      <label>
                        {t("Tasso annuo ipotetico", "Sample annual rate")} · {rate}%
                        <input
                          type="range"
                          min="2"
                          max="10"
                          value={rate}
                          onChange={(ev) => adjust(Number(ev.target.value))}
                        />
                      </label>
                      <p>
                        {fmt(it ? 9000000 : 250000000)} · 120{" "}
                        {t("mesi a rata costante", "equal monthly payments")} ·{" "}
                        {fmt(installment(rate))}
                      </p>
                      <p>
                        ±1% · {fmt(installment(rate - 1))} – {fmt(installment(rate + 1))}
                      </p>
                    </>
                  )}
                  {impact !== null && (
                    <>
                      {method === "usage" && (
                        <p>
                          {t(
                            "1.000 unità annue. Prezzo per unità",
                            "1,000 annual units. Price per unit",
                          )}{" "}
                          · {it ? "1,20 €" : "₹12.00"} →{" "}
                          {((it ? 1.2 : 12) - impact / 100000).toFixed(5)} · 12{" "}
                          {t("mesi", "months")}
                        </p>
                      )}
                      <label>
                        {t("Costi aggiuntivi", "Extra fees")} · {fmt(cost)}
                        <input
                          type="range"
                          min="0"
                          max={impact * 2}
                          step="1"
                          value={cost}
                          onChange={(ev) => change(Number(ev.target.value))}
                        />
                      </label>
                      <p>
                        {fmt(impact)} − {fmt(cost)} = {fmt(impact - cost)}
                      </p>
                      {method === "usage" && impact > 0 && (
                        <p>
                          {t("Pareggio", "Break-even")} · {Math.ceil((cost * 12) / impact)}{" "}
                          {t("mesi", "months")}
                        </p>
                      )}
                    </>
                  )}
                  <h3>
                    {method === "prepare"
                      ? t("Prepara la richiesta demo", "Prepare sample request")
                      : t("Verifica l’esempio", "Review sample")}
                  </h3>
                  {steps.map((step) => (
                    <label key={step}>
                      <input
                        type="checkbox"
                        checked={checks.includes(step)}
                        onChange={() =>
                          mark(
                            checks.includes(step)
                              ? checks.filter((x) => x !== step)
                              : [...checks, step],
                          )
                        }
                      />{" "}
                      {step}
                    </label>
                  ))}
                </>
              )}
              <button
                className={s.primary}
                disabled={!canFinish}
                onClick={() => complete("completed")}
              >
                {t("Completa verifica", "Finish review")}
              </button>
            </>
          )}
          <button onClick={() => complete("dismissed")}>
            {t("Ignora e monitora", "Dismiss and monitor")}
          </button>
        </>
      )}
      <button onClick={close}>{t("Chiudi", "Close")}</button>
    </article>
  );
}

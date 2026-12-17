"use client";
import { useState } from "react";
import { areas, catalog, categories } from "@/lib/lab/catalog";
import type { LabMarket } from "@/lib/lab/scenario";
import {
  evaluate,
  ledger,
  rank,
  rules,
  sampleEvidence,
  type Id,
  type Evidence,
  type Route,
} from "@/features/radar/rules";
import { money } from "@/features/radar/model";
import { sourceLabels } from "@/features/radar/records";
import s from "./workbench.module.css";

export function useBank(market: LabMarket, day: string) {
  const [rows, queue] = useState<Evidence[]>([]);
  const [notice, report] = useState("");
  const [card, set] = useState<{ e: Evidence; route: Route } | null>(null);
  const [active, enable] = useState(true);
  const [small, reduce] = useState(false);
  const [age, setAge] = useState(false);
  const it = market === "it";
  const t = (a: string, b: string) => (it ? a : b);
  function make(id: Id) {
    const sample = sampleEvidence(id, market, day, active, small);
    return age ? { ...sample, expires: day } : sample;
  }
  const sorted = rank(
    active && !age
      ? rows.map((e) =>
          small && e.minor !== null ? { ...e, minor: market === "it" ? 2999 : 19900 } : e,
        )
      : [],
    market,
    day,
  );
  function enqueue(ids: Id[]) {
    const next = [...rows];
    for (const id of ids) {
      const e = make(id);
      if (
        evaluate(e, market, day, "queue").deliver &&
        !next.some((x) => x.id === id && x.expires > day)
      )
        next.push(e);
    }
    queue(next);
    report(t("In coda", "Queued") + " · " + rank(next, market, day).length);
  }
  function reset() {
    queue([]);
    report("");
    set(null);
    enable(true);
    reduce(false);
    setAge(false);
  }
  function finish(choice: "completed" | "dismissed") {
    if (!card) return;
    queue([...rows.filter((x) => x.id !== card.e.id), { ...card.e, status: choice }]);
    report(
      card.e.id +
        " · " +
        (choice === "completed"
          ? t(
              "Verifica completata. Nessun risparmio confermato.",
              "Review complete. No savings confirmed.",
            )
          : t("Ignorato", "Dismissed")),
    );
    set(null);
  }
  return {
    market,
    day,
    rows,
    sorted,
    active,
    enable,
    small,
    reduce,
    age,
    setAge,
    notice,
    report,
    card,
    set,
    make,
    enqueue,
    reset,
    finish,
  };
}
export function Bank({ bank: b, home }: { bank: ReturnType<typeof useBank>; home: () => void }) {
  const { market, day } = b;
  const it = market === "it",
    t = (a: string, c: string) => (it ? a : c);
  const [kind, setKind] = useState(-1),
    [area, setArea] = useState(-1);
  const [id, choose] = useState<Id>("B1");
  const [all, view] = useState(true);
  const filtered = catalog.filter(
    (c) => (kind === -1 || c.kind === kind) && (area === -1 || c.area === area),
  );
  const current = filtered.find((c) => c.id === id) ?? filtered[0];
  const index = filtered.indexOf(current);
  const fmt = (n: number) => money(market, n);
  const totals = ledger(b.sorted, market, day);
  function show(e: Evidence, route: Route) {
    const decision = evaluate(e, market, day, route);
    if (!decision.deliver) {
      b.report(
        t("Non inviato · ", "Not delivered · ") +
          (decision.reason === "expired"
            ? t("scaduto", "expired")
            : decision.reason === "inactive"
              ? t("area inattiva", "inactive area")
              : (decision.reason ?? t("sotto soglia", "below threshold"))),
      );
      return;
    }
    home();
    b.set({ e, route });
    b.report("");
  }
  function preview() {
    if (!current) return null;
    const e = b.make(current.id);
    const [target, method, ita, en, actionIT, actionIN] = rules[e.id];
    const info = evaluate(e, market, day, "detail");
    return (
      <>
        <h3>
          {current.id} · {current[market]}
        </h3>
        <dl className={s.fields}>
          {[
            [t("Tema", "Topic"), areas[market][current.area]],
            [t("Cosa cambia", "Change"), it ? ita : en],
            [
              t("Effetto", "Impact"),
              info.reason === "expired"
                ? t("scaduto", "expired")
                : info.reason === "inactive"
                  ? t("area inattiva", "inactive area")
                  : (info.reason ??
                    (info.net === null ? t("Non disponibile", "Unavailable") : fmt(info.net))),
            ],
            [t("Opzione", "Option"), it ? actionIT : actionIN],
            [
              t("Azione", "Action"),
              info.action === "monitor"
                ? t("Monitora", "Monitor")
                : {
                    verify: t("Verifica", "Check"),
                    prepare: t("Prepara", "Prepare"),
                    learn: t("Impara", "Learn"),
                    jar: t("Simula", "Simulate"),
                    compare: t("Confronta", "Compare"),
                    usage: t("Confronta consumi", "Compare usage"),
                    stress: t("Simula rata", "Stress test"),
                  }[method],
            ],
          ].map(([label, body]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{body}</dd>
            </div>
          ))}
        </dl>
        <small>
          {t("Esempio", "Fixture")} ·{" "}
          {target ? sourceLabels[target][it ? 0 : 1] : t("Notizia", "News")} · {e.date} →{" "}
          {e.expires}
        </small>
        <div className={s.row}>
          <button disabled={index <= 0} onClick={() => choose(filtered[index - 1].id)}>
            {t("Precedente", "Previous")}
          </button>
          <button onClick={() => show(e, "home")}>{t("Mostra in home", "Show on Home")}</button>
          <button
            disabled={index >= filtered.length - 1}
            onClick={() => choose(filtered[index + 1].id)}
          >
            {t("Successivo", "Next")}
          </button>
          <button onClick={() => show(e, "push")}>{t("Simula notifica", "Simulate push")}</button>
          <button onClick={() => show(e, "detail")}>{t("Dettaglio", "Detail")}</button>
          <button onClick={() => b.enqueue([e.id])}>{t("Accoda", "Enqueue")}</button>
        </div>
        {index === filtered.length - 1 && <p>{t("Fine elenco", "End of list")}</p>}
      </>
    );
  }
  return (
    <section className={s.bank} aria-label={t("Banco consigli", "Recommendation bank")}>
      <h2>
        {t("Catalogo", "Catalog")} · {filtered.length} / {catalog.length}
      </h2>
      <div className={s.row}>
        {[t("Tutti", "All types"), ...categories[market]].map((label, i) => (
          <button key={label} aria-pressed={kind === i - 1} onClick={() => setKind(i - 1)}>
            {label}{" "}
            {
              catalog.filter((c) => (!i || c.kind === i - 1) && (area === -1 || c.area === area))
                .length
            }
          </button>
        ))}
      </div>
      <div className={s.row}>
        {[t("Tutte", "All areas"), ...areas[market]].map((label, i) => (
          <button key={label} aria-pressed={area === i - 1} onClick={() => setArea(i - 1)}>
            {label}{" "}
            {
              catalog.filter((c) => (!i || c.area === i - 1) && (kind === -1 || c.kind === kind))
                .length
            }
          </button>
        ))}
      </div>
      <div className={s.row}>
        <button
          aria-pressed={b.active}
          onClick={() => {
            b.enable(!b.active);
            b.set(null);
          }}
        >
          {t("Area attiva", "Active area")}
        </button>
        <button
          aria-pressed={b.small}
          onClick={() => {
            b.reduce(!b.small);
            b.set(null);
          }}
        >
          {t("Sotto 30 €", "Below ₹300")}
        </button>
        <button
          aria-pressed={b.age}
          onClick={() => {
            b.setAge(!b.age);
            b.set(null);
          }}
        >
          {t("Scaduto", "Expired")}
        </button>
      </div>
      <p role="status">{b.notice}</p>
      {current ? (
        preview()
      ) : (
        <p>{t("Nessun esempio. Cambia filtro.", "No matches. Change a filter.")}</p>
      )}
      <div className={s.row}>
        <button onClick={() => b.enqueue(filtered.map((c) => c.id))}>{t("Riempi", "Fill")}</button>
        <button disabled={!b.sorted.length} onClick={() => show(b.sorted[0], "queue")}>
          {t("Apri mazzo", "Open deck")} · {b.sorted.length}
        </button>
        <button onClick={() => b.reset()}>{t("Svuota", "Clear")}</button>
        <button aria-expanded={all} onClick={() => view(!all)}>
          {all ? t("Nascondi elenco", "Hide list") : t("Vedi tutti", "View all")}
        </button>
      </div>
      <p>
        {t("Possibile annuo", "Annual possible")} · {fmt(totals.recurring)} ·{" "}
        {t("Una tantum", "Once")} {fmt(totals.oneTime)}
      </p>
      <p>
        {t("Richiesto", "Claimed")} {fmt(totals.claimed)} · {t("Confermato", "Confirmed")}{" "}
        {fmt(totals.confirmed)}
      </p>
      {all && (
        <div className={s.row}>
          {filtered.map((card) => (
            <button key={card.id} aria-pressed={current === card} onClick={() => choose(card.id)}>
              {card.id} · {card[market]}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

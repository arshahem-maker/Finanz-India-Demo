"use client";
import { useState, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import {
  after,
  buildFeed,
  canNotify,
  lifecycle,
  mark,
  restoreFeed,
  type FeedMode,
  type Phase,
  type FeedState,
} from "./feed-model";
import { cardFor, rules, type Evidence } from "./rules";
import { Advice } from "./advice";
import type { Entry } from "./records";
import type { LabMarket } from "@/lib/lab/scenario";
import s from "./phone.module.css";
import w from "./feed.module.css";

const subscribe = (refresh: () => void) => {
  window.addEventListener("sample-feed", refresh);
  return () => window.removeEventListener("sample-feed", refresh);
};
export function useFeed(
  m: LabMarket,
  lab: boolean,
  day: string,
  rows: Entry[],
  active: number[],
  opt: FeedMode = {},
) {
  const key = "finanz-feed-v1-" + m;
  const raw = useSyncExternalStore(
    subscribe,
    () => {
      if (lab) return null;
      try {
        return sessionStorage.getItem(key);
      } catch {
        return null;
      }
    },
    () => null,
  );
  const [memory, keep] = useState<FeedState | null>(null);
  const [undo, setUndo] = useState<FeedState["cards"] | null>(null);
  const state = memory ?? restoreFeed(raw);
  function save(next: FeedState) {
    if (lab) {
      keep(next);
      return;
    }
    try {
      sessionStorage.setItem(key, JSON.stringify(next));
      keep(null);
      window.dispatchEvent(new Event("sample-feed"));
    } catch {
      keep(next);
    }
  }
  function act(e: Evidence, phase: Phase, delay = 1) {
    if (["completed", "dismissed", "uninterested", "snoozed"].includes(phase)) setUndo(state.cards);
    save(mark(state, e.id, phase, day, delay));
  }
  function revert() {
    if (undo) save({ ...state, cards: undo });
    setUndo(null);
  }
  return {
    ...buildFeed(m, day, rows, active, state, opt),
    state,
    m,
    day,
    opt,
    save,
    act,
    undo,
    revert,
  };
}
type Feed = ReturnType<typeof useFeed> & {
  linked?: React.ReactNode;
  delivery?: { personal: boolean; prefs: import("./automation-model").Prefs };
};
const stories = [
  [
    "Aster perde il 12% dopo un ritardo. Un singolo titolo non descrive tutto il mercato.",
    "Aster fell 12% after a delay. A single share does not describe the whole market.",
  ],
  [
    "Gli utili di Vela crescono del 6%. Un trimestre non determina il prossimo.",
    "Vela earnings rose 6%. One quarter cannot tell us the next.",
  ],
  [
    "L’indice di esempio perde il 3,1%. I singoli titoli possono muoversi diversamente.",
    "The sample index fell 3.1%. Individual holdings can move differently.",
  ],
];
export function News({ feed: f }: { feed: Feed }) {
  const { m, state, opt, day } = f;
  const it = m === "it";
  const [story, setStory] = useState(opt.news ?? 0);
  const visible = opt.headlines || state.news;
  return (
    <section className={w.news}>
      <button
        aria-pressed={visible}
        onClick={() => f.save({ ...state, news: !state.news })}
        disabled={opt.headlines}
      >
        {it ? "Notizie in Home" : "Home news"} · {visible ? "On" : "Off"}
      </button>
      {visible && (
        <article>
          <b>
            {it ? "Scenario inventato" : "Fictional news"} · {day}
          </b>
          <p>{stories[story][it ? 0 : 1]}</p>
          <button onClick={() => setStory((story + 1) % stories.length)}>
            {it ? "Altra notizia" : "Next story"}
          </button>
        </article>
      )}
    </section>
  );
}
export function FeedDeck({ feed: f, compact = false }: { feed: Feed; compact?: boolean }) {
  const query = useSearchParams();
  const { m, state, day, live, archive, opt } = f;
  const it = m === "it",
    t = (a: string, b: string) => (it ? a : b);
  const [hour, clock] = useState(12),
    [message, report] = useState("");
  const selected = query.get("tip");
  const current = live.find((e) => e.id === selected) ?? live[0];
  const phase = current ? lifecycle(current, state, day) : null;
  const opened = current && selected === current.id && (phase === "started" || phase === "opened");
  const index = live.indexOf(current);
  const change = (e?: Evidence) => {
    const url = new URL(location.href);
    if (e) url.searchParams.set("tip", e.id);
    else url.searchParams.delete("tip");
    if (url.href !== location.href) window.history.pushState(null, "", url);
  };
  function open(e: Evidence) {
    if (lifecycle(e, state, day) === "new") f.act(e, "opened");
    change(e);
  }
  function done(status: Phase, n = 1) {
    f.act(current, status, n);
    change();
  }
  function permitted(e: Evidence) {
    if (!f.delivery) return true;
    const { personal, prefs } = f.delivery;
    const source = rules[e.id][0];
    const topic =
      source === "bill" || source === "mail"
        ? 1
        : source === "tax"
          ? 2
          : source === "broker"
            ? 4
            : 0;
    return personal && !prefs.muted && prefs.topics.includes(topic) && prefs.frequency !== 0;
  }
  function notify() {
    if (f.delivery?.prefs.frequency === 1 && state.lastAlert && state.lastAlert > after(day, -7)) {
      report(t("Limite settimanale", "Weekly delivery limit"));
      return;
    }
    if (!permitted(current) || !canNotify(state, current, day, hour)) {
      report(
        t(
          "Nessun invio. Controlla orario, stato e consenso.",
          "No delivery. Check time, status and permission.",
        ),
      );
      return;
    }
    const key = current.origin + current.date;
    f.save({ ...state, lastAlert: day, delivered: [...state.delivered, key].slice(-100) });
    report("");
  }
  const labels = {
    new: t("Nuovo", "New"),
    opened: t("Letto", "Read"),
    started: t("In corso", "Started"),
    completed: t("Completato", "Completed"),
    snoozed: t("Rinviato", "Snoozed"),
    dismissed: t("Ignorato", "Dismissed"),
    uninterested: t("Non interessa", "Not interested"),
    expired: t("Scaduto", "Expired"),
    withdrawn: t("Ritirato", "Withdrawn"),
  };
  const name = (e: Evidence) => cardFor(e.id)[m];
  const title = t("Consigli", "Smart Tips");
  const summary =
    opt.recap === 1
      ? t("Riepilogo settimanale", "Weekly recap")
      : opt.recap === 2 || opt.follow === "month"
        ? t("Riepilogo mensile", "Monthly recap")
        : "";
  return (
    <section className={w.feed} data-feed="" aria-label={title}>
      {f.linked}
      {summary && (
        <article className={s.card}>
          <h2>{summary}</h2>
          <p>
            {day} · {archive.filter((e) => lifecycle(e, state, day) === "completed").length}{" "}
            {t("verifiche completate", "reviews completed")} · {live.length}{" "}
            {t("disponibili", "available")}
          </p>
        </article>
      )}
      <h2>
        {title} · {live.length}
      </h2>
      {live
        .filter(
          (e) =>
            permitted(e) &&
            state.delivered.includes(e.origin + e.date) &&
            lifecycle(e, state, day) === "new",
        )
        .map((e) => (
          <button key={e.id} onClick={() => open(e)}>
            {t("Notifica simulata", "Sample notification")} · {name(e)}
          </button>
        ))}
      {current && phase ? (
        <article className={s.card}>
          <small>
            {current.id} · {labels[phase]} · {current.date} → {current.expires}
          </small>
          {opened && phase === "started" ? (
            <Advice
              key={current.id}
              e={current}
              day={day}
              route="detail"
              close={() => change()}
              complete={done}
            />
          ) : (
            <>
              <h3>{name(current)}</h3>
              {opened && (
                <>
                  <p>{rules[current.id][it ? 2 : 3]}</p>
                  <p>
                    {rules[current.id][0]
                      ? t(
                          "Perché lo vedi? È una verifica sui dati di esempio.",
                          "Why this? A sample source supports this review.",
                        )
                      : t(
                          "Perché lo vedi? Una breve lezione per tutti.",
                          "Why this? A short lesson available to everyone.",
                        )}
                  </p>
                  <button className={s.primary} onClick={() => f.act(current, "started")}>
                    {t("Inizia verifica", "Start review")}
                  </button>
                  <button onClick={() => done("snoozed")}>
                    {t("Ricorda domani", "Snooze one day")}
                  </button>
                  <button onClick={() => done("snoozed", 3)}>
                    {t("Fra tre giorni", "Snooze three days")}
                  </button>
                  <button onClick={() => done("uninterested")}>
                    {t("Non mi interessa", "Not interested")}
                  </button>
                  <button onClick={() => done("dismissed")}>{t("Ignora", "Dismiss")}</button>
                  <button onClick={() => change()}>{t("Chiudi", "Close tip")}</button>
                </>
              )}
              {!opened && (
                <button className={s.primary} onClick={() => open(current)}>
                  {t("Apri consiglio", "Open tip")}
                </button>
              )}
              {phase === "opened" && day >= after(state.cards[current.id].day, 1) && (
                <p>
                  {day >= after(state.cards[current.id].day, 3)
                    ? t("Tre giorni dopo. Vuoi riprendere?", "Three days later. Ready to resume?")
                    : t("È passato un giorno.", "One day later.")}
                </p>
              )}
            </>
          )}
          {!compact && live.length > 1 && (
            <div className={w.controls}>
              <button onClick={() => open(live[(index + live.length - 1) % live.length])}>
                {t("Precedente", "Previous tip")}
              </button>
              <span>
                {index + 1}/{live.length}
              </span>
              <button onClick={() => open(live[(index + 1) % live.length])}>
                {t("Successivo", "Next tip")}
              </button>
            </div>
          )}
        </article>
      ) : (
        <p>{t("Nessun altro consiglio valido.", "No more eligible tips.")}</p>
      )}
      {f.undo && (
        <button onClick={f.revert}>{t("Annulla ultima azione", "Undo last action")}</button>
      )}
      {!compact && (
        <>
          <details>
            <summary>
              {t("Archivio", "Archive")} · {archive.length}
            </summary>
            {archive.map((e) => (
              <p key={e.id}>
                {name(e)} · {labels[lifecycle(e, state, day)]}
                {lifecycle(e, state, day) === "snoozed" && " · " + state.cards[e.id].wake}
              </p>
            ))}
          </details>
          <details>
            <summary>{t("Avvisi nella simulazione", "In-app notifications")}</summary>
            <p>
              {t("Solo mentre questa simulazione è aperta.", "Only while this simulation is open.")}
            </p>
            <button
              aria-pressed={state.permission === "allowed"}
              onClick={() => f.save({ ...state, permission: "allowed" })}
            >
              {t("Consenti", "Allow notifications")}
            </button>
            <button
              aria-pressed={state.permission === "denied"}
              onClick={() => f.save({ ...state, permission: "denied", delivered: [] })}
            >
              {t("Rifiuta", "Decline notifications")}
            </button>
            {(["from", "to", "hour"] as const).map((field, i) => (
              <label key={field}>
                {
                  [
                    t("Silenzio dalle", "Quiet from"),
                    t("Fino alle", "Quiet until"),
                    t("Ora simulata", "Sample hour"),
                  ][i]
                }
                <select
                  value={field === "hour" ? hour : state[field]}
                  onChange={(event) =>
                    field === "hour"
                      ? clock(Number(event.target.value))
                      : f.save({ ...state, [field]: Number(event.target.value) })
                  }
                >
                  {Array.from({ length: 24 }, (_, n) => (
                    <option key={n} value={n}>
                      {n}:00
                    </option>
                  ))}
                </select>
              </label>
            ))}
            <button disabled={!current} onClick={notify}>
              {t("Prova notifica", "Test notification")}
            </button>
            <p role="status">{message}</p>
          </details>
        </>
      )}
    </section>
  );
}

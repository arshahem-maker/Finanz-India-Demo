"use client";
import { useEffect, useState, useRef, useLayoutEffect } from "react";
import { after } from "./feed-model";
import { money } from "./model";
import { sourceLabels, type Entry } from "./records";
import {
  tick,
  categories,
  compile,
  explain,
  fires,
  reason,
  restoreBook,
  sample,
  templates,
  threshold,
  type Book,
  type World,
  type Rule,
  type Prefs,
} from "./automation-model";
import a from "./automations.module.css";

export function useAutomation(world: World, lab: boolean) {
  const key = "finanz-rules-v1-" + world.market;
  const [stored, set] = useState<Book | null>(null);
  const [warning, warn] = useState(false);
  useEffect(() => {
    let next = restoreBook(null);
    if (!lab)
      try {
        next = restoreBook(sessionStorage.getItem(key));
      } catch {
        queueMicrotask(() => warn(true));
      }
    let active = true;
    queueMicrotask(() => {
      if (active) set(next);
    });
    return () => {
      active = false;
    };
  }, [key, lab]);
  const book = stored ? tick(stored, world) : restoreBook(null);
  useEffect(() => {
    if (!stored || stored === book) return;
    let active = true;
    queueMicrotask(() => {
      if (active) set(book);
    });
    return () => {
      active = false;
    };
  }, [book, stored]);
  useEffect(() => {
    if (!lab && stored)
      try {
        sessionStorage.setItem(key, JSON.stringify(book));
      } catch {
        queueMicrotask(() => warn(true));
      }
  }, [book, stored, key, lab]);
  return { world, book, save: set, warning, ready: !!stored };
}

type Controller = ReturnType<typeof useAutomation>;
const reasons = {
  sent: ["Avviso simulato", "Sample alert"],
  source: ["Fonte assente", "Source missing"],
  scope: ["Solo profilo personale", "Personal scope only"],
  topic: ["Tema disattivato", "Topic off"],
  frequency: ["Frequenza limitata", "Frequency limit"],
  paused: ["In pausa", "Paused"],
  duplicate: ["Già emesso", "Already delivered"],
  condition: ["Condizione assente", "Condition not met"],
  muted: ["Silenziato", "Muted"],
  permission: ["Consenso assente", "Permission missing"],
  quiet: ["Orario silenzioso", "Quiet hours"],
};
const options = [
  [
    ["Solo scadenze", "Deadlines only"],
    ["Settimanale", "Weekly"],
    ["Quando rilevato", "When found"],
  ],
  [
    ["Diretto", "Direct"],
    ["Calmo", "Calm"],
    ["Numerico", "Numerical"],
  ],
  [
    ["Avvisa", "Alert"],
    ["Prepara confronto", "Prepare comparison"],
    ["Proponi contatto", "Offer contact"],
  ],
];
export function Spaces({
  control,
  startRules,
  event,
  entries,
  open,
}: {
  control: Controller;
  startRules?: boolean;
  event?: string;
  entries: Entry[];
  open: (key: string) => void;
}) {
  const { world: w, book: b, save } = control;
  const it = w.market === "it",
    loc = it ? 0 : 1,
    t = (x: string, y: string) => (it ? x : y);
  const p = b.prefs;
  const [panel, show] = useState(event ?? (startRules ? "automations" : "index"));
  const root = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const el = root.current;
    if (
      el &&
      el.parentElement &&
      el.getBoundingClientRect().top < el.parentElement.getBoundingClientRect().top
    )
      el.parentElement.scrollTop = 0;
  }, [panel]);
  const [draft, edit] = useState<Prefs>(p);
  const [filter, setFilter] = useState(-2),
    [search, find] = useState(""),
    [id, select] = useState(0);
  const [value, setValue] = useState<string | null>(null),
    [message, tell] = useState("");
  const [removed, undo] = useState<Rule | null>(null);
  const [returnTo, back] = useState("index");
  const [response, respond] = useState(false);
  const [channel, switchTo] = useState(false);
  const title = (i: number) => templates[i][loc];
  const saved = b.rules.find((r) => r.id === id);
  const rule: Rule = {
    version: 1,
    id,
    start: saved?.start ?? w.date,
    threshold: Number(value ?? saved?.threshold ?? threshold(id, w.market)),
    active: saved?.active ?? false,
  };
  const valid =
    Number.isSafeInteger(rule.threshold) && rule.threshold > 0 && rule.threshold <= 1000000;
  const last = b.log.find((e) => e.id === id);
  const sensor = sample(id, w.market, w.date);
  const allowed = (i: number) => {
    const source = templates[i][3];
    return (
      w.personal && p.topics.includes(templates[i][2]) && (!source || w.sources.includes(source))
    );
  };
  const visible = b.log.filter(
    (e) =>
      e.reason === "sent" && p.permission && allowed(e.id) && b.rules.some((r) => r.id === e.id),
  );
  function go(key: string) {
    if (key === "preferences") edit(p);
    show(key);
    tell("");
    find("");
    back("index");
  }
  function preview(i: number) {
    select(i);
    setValue(null);
    tell("");
    back(panel);
    show("detail");
  }
  function put(r: Rule) {
    save({ ...b, rules: [...b.rules.filter((v) => v.id !== r.id), r] });
    undo(null);
    tell(t("Salvata", "Saved"));
  }
  function remove() {
    if (!saved) return;
    undo(saved);
    save({ ...b, rules: b.rules.filter((r) => r.id !== id) });
    go("automations");
  }
  function run() {
    const result = reason(rule, w, b);
    save(tick(b, w, rule));
    tell(reasons[result][loc]);
  }
  const nav = [
    ["preferences", t("Preferenze", "Preferences")],
    ["automations", t("Automazioni", "Automations")],
    ["whatsapp", t("Messaggi", "Messages") + " · " + visible.filter((e) => !e.read).length],
    ["goals", t("Obiettivi", "Goals")],
    ["purchases", t("Acquisti", "Purchases")],
    ["connections", t("Collegamenti", "Connections")],
  ];
  const match = (s: string) => s.toLowerCase().includes(search.trim().toLowerCase());
  const buttons = (ids: number[]) =>
    ids.map((i) => (
      <button key={i} onClick={() => preview(i)}>
        {title(i)} {b.rules.some((r) => r.id === i && r.active) && " · On"}
      </button>
    ));
  const names = [t("Tutte", "All"), t("Attive", "Active"), ...categories.map((c) => c[loc])];
  const active = templates
    .map((_, i) => i)
    .filter(
      (i) =>
        (filter === -2 ||
          (filter === -1
            ? b.rules.some((r) => r.active && r.id === i)
            : filter === templates[i][2])) &&
        match(title(i)),
    );
  const source = templates[id][3];
  const form = (name: string) =>
    it ? "Quando " + name + " allora avvisami" : "When " + name + " then alert me";
  const intro = t("Simulazione · Solo in app", "Simulation · In app only");
  const label = (i: number, stamp: string) =>
    options[2][p.authority][loc] +
    " · " +
    (p.tone === 0
      ? title(i)
      : p.tone === 1
        ? t("Con calma, controlliamo ", "Take a moment to review ") + title(i)
        : title(i) + " · " + sample(i, w.market, stamp).value + " " + templates[i][6 + loc]);
  return (
    <section ref={root} className={a.space} data-space={panel} data-event={event}>
      <div className={a.header}>
        <strong>
          {panel === "detail"
            ? title(id)
            : (nav.find((r) => r[0] === panel)?.[1] ?? t("Spazi personali", "Personal spaces"))}
        </strong>
        {panel !== "index" && (
          <button onClick={() => go(panel === "detail" ? returnTo : "index")}>
            {t("Indietro", "Back")}
          </button>
        )}
      </div>
      <small>
        {intro} · {w.date} · {it ? "Europe/Rome" : "Asia/Kolkata"} · 09:00
      </small>
      {control.warning && <p role="alert">{t("Solo in memoria", "Memory only")}</p>}
      {(panel === "index" || panel === "automations") && (
        <input
          type="search"
          aria-label={t("Cerca spazi", "Search spaces")}
          placeholder={t("Cerca", "Search")}
          value={search}
          onChange={(e) => find(e.target.value)}
        />
      )}
      {panel === "index" && (
        <>
          <div className={a.tiles}>
            {nav
              .filter((n) => match(n[1]))
              .map(([k, n]) => (
                <button key={k} onClick={() => (k === "connections" ? open(k) : go(k))}>
                  {n}
                </button>
              ))}
          </div>
          {search && buttons(templates.map((_, i) => i).filter((i) => match(title(i))))}
        </>
      )}
      {panel === "preferences" && (
        <>
          <p>{t("Temi monitorati", "Monitored topics")}</p>
          <div className={a.wrap}>
            {categories.map((c, i) => (
              <button
                key={i}
                aria-pressed={draft.topics.includes(i)}
                onClick={() =>
                  edit({
                    ...draft,
                    topics: draft.topics.includes(i)
                      ? draft.topics.filter((n) => n !== i)
                      : [...draft.topics, i],
                  })
                }
              >
                {c[loc]}
              </button>
            ))}
          </div>
          {(["frequency", "tone", "authority"] as const).map((field, i) => (
            <label key={field}>
              {
                [t("Frequenza", "Frequency"), t("Tono", "Tone"), t("Autorizzazione", "Authority")][
                  i
                ]
              }
              <select
                value={draft[field]}
                onChange={(e) => edit({ ...draft, [field]: Number(e.target.value) })}
              >
                {options[i].map((o, j) => (
                  <option key={j} value={j}>
                    {o[loc]}
                  </option>
                ))}
              </select>
            </label>
          ))}
          <p>
            {t(
              "Nessuna autorizzazione al contatto. La frequenza settimanale vale per singola regola.",
              "Contact always needs a separate choice. Weekly limits apply per rule.",
            )}
          </p>
          <button
            className={a.primary}
            onClick={() => {
              save({ ...b, prefs: { ...draft, permission: p.permission, muted: p.muted } });
              tell(t("Preferenze salvate", "Preferences saved"));
            }}
          >
            {t("Salva preferenze", "Save preferences")}
          </button>
        </>
      )}
      {panel === "automations" && (
        <>
          <div className={a.wrap}>
            {names.map((n, i) => (
              <button key={n} aria-pressed={filter === i - 2} onClick={() => setFilter(i - 2)}>
                {n}
              </button>
            ))}
          </div>
          {removed && (
            <button onClick={() => put(removed)}>{t("Annulla eliminazione", "Undo delete")}</button>
          )}
          <details>
            <summary>{t("Crea con una frase", "Create from text")}</summary>
            <p>
              {t("Usa il titolo esatto. Esempio", "Use the exact title. Example")} ·{" "}
              {form(title(0))}
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const parsed = compile(
                  String(new FormData(e.currentTarget).get("command")),
                  w.market,
                );
                if (parsed === undefined)
                  tell(
                    t(
                      "Scegli un titolo e l’azione avvisami.",
                      "Choose a template title and the action alert me.",
                    ),
                  );
                else preview(parsed);
              }}
            >
              <input aria-label={t("Regola", "Rule")} name="command" required maxLength={100} />
              <button>{t("Prepara", "Prepare")}</button>
            </form>
          </details>
          <p>
            {active.length} / 15 ·{" "}
            {t(
              "Verifica ogni giorno simulato, recupero massimo 7 giorni.",
              "Checks each sample day, catching up at most 7 days.",
            )}
          </p>
          {buttons(active)}
        </>
      )}
      {panel === "detail" && (
        <>
          <p>
            {source ? sourceLabels[source][loc] : t("Feed demo", "Demo feed")} ·{" "}
            {t(
              "Scenario fittizio indipendente dal saldo",
              "Fictional scenario independent of your balance",
            )}
          </p>
          <p>{explain(id, w.market, w.date)}</p>
          {id === 11 && b.goal && (
            <p>
              {t("Obiettivo", "Goal")} · {money(w.market, b.goal * 100)}
            </p>
          )}
          <label>
            {t("Soglia", "Threshold")} · {templates[id][6 + loc]}
            <input
              type="number"
              min={1}
              max={1000000}
              value={value ?? rule.threshold}
              onChange={(e) => {
                setValue(e.target.value);
                tell("");
              }}
            />
          </label>
          <p>
            {t("Valore simulato", "Sample value")} · {sensor.value} ·{" "}
            {valid && fires(rule, sensor)
              ? t("Condizione vera", "Matches")
              : reasons.condition[loc]}
          </p>
          <p>
            {t("Ultimo controllo", "Last run")} ·{" "}
            {last ? last.date + " · " + reasons[last.reason][loc] : "—"}
            <br />
            {t("Prossimo", "Next")} · {saved?.active ? after(w.date, 1) : "—"}
          </p>
          {!valid && <p role="alert">1 – 1,000,000</p>}
          <div className={a.wrap}>
            <button disabled={!valid} onClick={() => put(rule)}>
              {t("Salva regola", "Save rule")}
            </button>
            <button
              disabled={!valid}
              onClick={() =>
                tell(
                  reasons[reason({ ...rule, active: true }, w, b)][loc] +
                    " · " +
                    t("Solo prova", "Dry run only"),
                )
              }
            >
              {t("Prova", "Test run")}
            </button>
            <button
              className={a.primary}
              disabled={!valid}
              onClick={() => put({ ...rule, active: !rule.active, start: w.date })}
            >
              {rule.active ? t("Pausa", "Pause") : t("Attiva", "Activate")}
            </button>
            {saved && (
              <>
                <button disabled={saved.threshold !== rule.threshold} onClick={run}>
                  {t("Esegui ora", "Run now")}
                </button>
                <button onClick={remove}>{t("Elimina", "Delete")}</button>
              </>
            )}
            <button onClick={() => go("whatsapp")}>{t("Messaggi", "Messages")}</button>
            {source && (
              <button onClick={() => open("connections")}>
                {t("Collegamenti", "Connections")}
              </button>
            )}
            {[12, 13, 14].includes(id) && (
              <button onClick={() => open("path")}>{t("Percorso", "Learning path")}</button>
            )}
          </div>
        </>
      )}
      {panel === "whatsapp" && (
        <>
          <p>
            {t(
              "Nessun invio esterno. Le due viste condividono lo stesso avviso.",
              "No external delivery. Both views share the same alert.",
            )}
          </p>
          <div className={a.wrap}>
            <button aria-pressed={!channel} onClick={() => switchTo(false)}>
              WhatsApp
            </button>
            <button aria-pressed={channel} onClick={() => switchTo(true)}>
              {t("Blocco schermo", "Lock screen")}
            </button>
            <button
              onClick={() =>
                save({
                  ...b,
                  prefs: { ...p, permission: !p.permission },
                  log: p.permission ? b.log.map((e) => ({ ...e, read: true })) : b.log,
                })
              }
            >
              {p.permission ? t("Revoca", "Revoke") : t("Consenti simulazione", "Allow simulation")}
            </button>
            <button onClick={() => save({ ...b, prefs: { ...p, muted: !p.muted } })}>
              {p.muted ? t("Riattiva", "Unmute") : t("Silenzia", "Mute")}
            </button>
          </div>
          <div className={channel ? a.lock : a.thread}>
            <strong>{channel ? "09:00" : "Kiwi"}</strong>
            {!channel && (
              <>
                <p>{t("Vuoi verificare le regole attive?", "Want to check active rules?")}</p>
                <button onClick={() => respond(!response)}>
                  {t("Mostra riepilogo", "Show summary")}
                </button>
                {response && (
                  <p>
                    {t("Regole attive", "Active rules")} ·{" "}
                    {b.rules.filter((r) => r.active && allowed(r.id)).length} ·{" "}
                    {t("Non letti", "Unread")} · {visible.filter((e) => !e.read).length}
                  </p>
                )}
              </>
            )}
            {!visible.length && <p>{t("Nessun avviso", "No alerts")}</p>}
            {visible.map((e) => (
              <button
                key={e.id + e.date}
                onClick={() => {
                  save({ ...b, log: b.log.map((r) => (r === e ? { ...e, read: true } : r)) });
                  preview(e.id);
                }}
              >
                {e.read ? t("Letto", "Read") : t("Nuovo", "New")} · {e.date} ·{" "}
                {channel ? t("Apri per i dettagli", "Open for details") : label(e.id, e.date)}
              </button>
            ))}
          </div>
          <button onClick={() => go("automations")}>{t("Automazioni", "Automations")}</button>
          <details>
            <summary>{t("Registro", "Activity log")}</summary>
            {b.log.slice(0, 40).map((e, i) => (
              <p key={i}>
                {e.date} · {title(e.id)} · {reasons[e.reason][loc]}
              </p>
            ))}
          </details>
        </>
      )}
      {panel === "goals" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const goal = Number(new FormData(e.currentTarget).get("goal"));
            if (goal >= 1 && goal <= 1000000 && Number.isInteger(goal)) {
              save({ ...b, goal });
              tell(t("Obiettivo salvato", "Goal saved"));
            }
          }}
        >
          <label>
            {t("Obiettivo risparmio €", "Savings goal ₹")}
            <input type="number" name="goal" min={1} max={1000000} required defaultValue={b.goal} />
          </label>
          <button>{t("Salva", "Save")}</button>
        </form>
      )}
      {panel === "purchases" && (
        <>
          {w.personal &&
          w.sources.includes("bank") &&
          entries.some((e) => e.kind === "purchase") ? (
            entries
              .filter((e) => e.kind === "purchase")
              .map((e, i) => (
                <p key={i}>
                  {e.date} · {money(w.market, e.minor)}
                </p>
              ))
          ) : (
            <p>{t("Nessun acquisto visibile", "No visible purchases")}</p>
          )}
          <button onClick={() => open("wallet")}>{t("Portafoglio", "Wallet")}</button>
        </>
      )}
      {message && <p role="status">{message}</p>}
    </section>
  );
}

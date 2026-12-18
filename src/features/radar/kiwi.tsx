"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { History, Phone, Send, Plus, X } from "lucide-react";
import { groups } from "@/lib/lab/experiment";
import { english } from "@/lib/lab/english";
import { sourceLabels } from "./records";
import { sections } from "./wallet-model";
import { nickname } from "./welcome-model";
import {
  classify,
  intents,
  questions,
  recover,
  reply,
  kindLabel,
  type Intent,
  type Context,
  type Journal,
  type Destination,
} from "./kiwi-model";
import k from "./kiwi.module.css";

export function Flame({ face = 0 }: { face?: number }) {
  return (
    <svg data-face={face} width="36" height="40" viewBox="0 0 48 52" aria-hidden="true">
      <path
        fill="var(--r-accent)"
        stroke="var(--r-ink)"
        strokeWidth="2"
        d="M22 2Q38 11 35 24L41 17Q54 46 25 50Q-6 47 7 19L13 26Q12 17 22 2Z"
      />
      <g fill="var(--r-ink)">
        {[16, 31].map((x) => (
          <ellipse
            key={x}
            cx={x + (face === 5 ? 2 : 0)}
            cy={face === 5 ? 26 : 30}
            rx="2.6"
            ry={face === 9 ? 1 : face === 7 ? 5 : 3.6}
          />
        ))}
        {face === 6 ? (
          <circle cx="24" cy="38" r="4" />
        ) : (
          <path
            fill="none"
            stroke="currentColor"
            strokeWidth="2.3"
            strokeLinecap="round"
            d={face === 8 ? "M16 36Q24 48 32 36" : "M20 37Q24 41 28 37"}
          />
        )}
        <text x="35" y="13" fontSize="13" fontWeight="bold">
          {["", "✎", "≡", "⌖", "±", "?", "♪", "•", "✦", "z"][face]}
        </text>
      </g>
    </svg>
  );
}
export function useJournal(m: string, lab: boolean) {
  const [state, set] = useState<Journal>({ threads: [] });
  const [temporary, warn] = useState(false);
  const key = "finanz-kiwi-v1-" + m;
  useLayoutEffect(() => {
    if (lab) return;
    try {
      const restored = recover(sessionStorage.getItem(key));
      queueMicrotask(() => set(restored));
    } catch {
      queueMicrotask(() => warn(true));
    }
  }, [lab, key]);
  function save(next: Journal) {
    set(next);
    if (!lab)
      try {
        sessionStorage.setItem(key, JSON.stringify(next));
      } catch {
        warn(true);
      }
  }
  return { state, save, temporary };
}
export function Kiwi({
  ctx,
  name,
  store,
  move,
  close,
  face = 0,
  event,
}: {
  ctx: Context;
  name: string;
  store: ReturnType<typeof useJournal>;
  move: (dest: Destination) => void;
  close: () => void;
  face?: number;
  event?: string;
}) {
  const { state, save, temporary } = store;
  const { threads, alias } = state;
  const it = ctx.market === "it",
    loc = it ? 0 : 1,
    t = (a: string, b: string) => (it ? a : b);
  const [menu, show] = useState(false),
    [search, filter] = useState(""),
    [draft, type] = useState(""),
    [voice, call] = useState<"off" | "offer" | "listening" | "denied" | "expired">("off");
  const [mode, setMode] = useState(0);
  const [expanded, expand] = useState(false);
  const current = threads[0];
  const messages = current?.messages ?? [];
  const label = (i: Intent) => questions[i][loc];
  const title = (thread: Journal["threads"][number]) =>
    thread.title ??
    (thread.messages.length ? label(thread.messages[0]) : t("Nuova chat", "New chat"));
  const end = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const log = end.current;
    if (!log || menu) return;
    const reveal = () => {
      log.scrollTop = log.scrollHeight;
    };
    reveal();
    const observer = new ResizeObserver(reveal);
    observer.observe(log);
    return () => observer.disconnect();
  }, [current, menu]);
  useEffect(() => {
    if (voice !== "listening") return;
    const timer = setTimeout(() => call("expired"), 15000);
    return () => clearTimeout(timer);
  }, [voice]);
  useEffect(() => {
    if (!mode) return;
    const timer = setTimeout(() => setMode(0), 1000);
    return () => clearTimeout(timer);
  }, [mode]);
  const expression = voice === "listening" ? 7 : menu ? 2 : draft ? 1 : mode || face;
  function send(id: Intent) {
    const updated = { ...current, messages: [...messages, id].slice(-20) };
    save({ ...state, threads: [updated, ...threads.slice(1)] });
    type("");
    expand(false);
    setMode(
      voice === "listening"
        ? 6
        : id === "unknown" || id === "wrong"
          ? 0
          : id === "lesson"
            ? 8
            : id === "spend" || id === "weekend"
              ? 4
              : id === "rows" || id === "due"
                ? 3
                : 5,
    );
    call("off");
  }
  function choose(next: Journal["threads"]) {
    save({ ...state, threads: next.slice(0, 12) });
    type("");
    show(false);
    filter("");
    call("off");
    setMode(0);
  }
  const fresh = () => choose([{ messages: [] }, ...threads.filter((r) => r.messages.length)]);
  return (
    <section className={k.chat} data-kiwi="" data-event={event}>
      <div className={k.head}>
        <Flame face={expression} />
        <div>
          <strong>{name}</strong>
          <small>{(it ? groups : english.groups).expression[expression + 1]}</small>
        </div>
        <button
          aria-label={t("Cronologia", "History")}
          onClick={() => {
            show(!menu);
            call("off");
          }}
        >
          <History />
        </button>
        <button aria-label={t("Nuova chat", "New chat")} onClick={fresh}>
          <Plus />
        </button>
        <button
          aria-label={t("Chiamata simulata", "Simulated call")}
          onClick={() => {
            call("offer");
            show(false);
          }}
        >
          <Phone />
        </button>
        <button aria-label={t("Chiudi chat", "Close chat")} onClick={close}>
          <X />
        </button>
      </div>
      <small>
        {t("Simulazione locale · Nessuna IA online", "Local simulation · No online AI")} · {ctx.day}
      </small>
      {temporary && <small role="alert">{t("Solo in memoria", "Memory only")}</small>}
      {menu ? (
        <div className={k.log}>
          <p>
            {t(
              "Ultime 12 chat, 20 temi ciascuna. Le risposte sono ricalcolate.",
              "Last 12 chats, 20 topics each. Answers use current records.",
            )}
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const n = nickname.safeParse(new FormData(e.currentTarget).get("alias"));
              if (n.success) save({ ...state, alias: n.data });
            }}
          >
            <input
              name="alias"
              aria-label={t("Il tuo nome", "Your nickname")}
              placeholder={t("Il tuo nome", "Your nickname")}
              maxLength={32}
              defaultValue={alias}
            />
            <button>{t("Salva", "Save")}</button>
          </form>
          <input
            type="search"
            aria-label={t("Cerca chat", "Search chats")}
            placeholder={t("Cerca chat", "Search chats")}
            value={search}
            onChange={(e) => filter(e.target.value)}
          />
          {threads.map(
            (r, i) =>
              [title(r), ...r.messages.map(label)]
                .join(" ")
                .toLowerCase()
                .includes(search.toLowerCase()) && (
                <article key={i + title(r)}>
                  <button onClick={() => choose([r, ...threads.filter((other) => other !== r)])}>
                    {title(r)}
                  </button>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const n = nickname.safeParse(new FormData(e.currentTarget).get("title"));
                      if (n.success)
                        save({
                          ...state,
                          threads: threads.map((a) => (a === r ? { ...a, title: n.data } : a)),
                        });
                    }}
                  >
                    <input
                      name="title"
                      aria-label={t("Titolo", "Title")}
                      maxLength={32}
                      defaultValue={title(r)}
                    />
                    <button>{t("Rinomina", "Rename")}</button>
                  </form>
                  <button
                    aria-label={t("Elimina ", "Delete ") + title(r)}
                    onClick={() => save({ ...state, threads: threads.filter((a) => a !== r) })}
                  >
                    {t("Elimina", "Delete")}
                  </button>
                </article>
              ),
          )}
          <button
            onClick={() => {
              save({ threads: [] });
              type("");
              show(false);
            }}
          >
            {t("Cancella tutto", "Clear all")}
          </button>
        </div>
      ) : (
        <>
          <div ref={end} className={k.log} role="log">
            <p>
              {t("Ciao", "Hello")}
              {alias ? " " + alias : ""}!{" "}
              {t(
                "Scegli un tema. Ricalcolo le risposte sui dati disponibili.",
                "Choose a topic. Answers refresh with available records.",
              )}
            </p>
            {messages.map((id, i) => {
              const { text, source, action } = reply(id, ctx);
              return (
                <article key={i + id}>
                  <strong>{label(id)}</strong>
                  <p>{text}</p>
                  {source.length > 0 && (
                    <details>
                      <summary>
                        {t("Fonti", "Sources")} · {source.length}
                      </summary>
                      {source.map((r, j) => (
                        <small key={j}>
                          {sourceLabels[r.source][loc]} · {r.date} · {kindLabel(r.kind, it)} ·{" "}
                          {new Intl.NumberFormat(it ? "it-IT" : "en-IN", {
                            style: "currency",
                            useGrouping: "always",
                            currency: r.currency,
                          }).format(r.minor / 100)}{" "}
                          {r.next && " → " + r.next}
                        </small>
                      ))}
                    </details>
                  )}
                  {action && (
                    <button onClick={() => move(action)}>
                      {action === "lesson"
                        ? label("lesson")
                        : action === "tips"
                          ? "Smart Tips"
                          : action === "automations"
                            ? t("Automazioni", "Automations")
                            : sections[action][loc]}
                    </button>
                  )}
                </article>
              );
            })}
          </div>
          {voice !== "off" && (
            <div role="status">
              {t("Simulazione senza microfono", "Simulation without a microphone")}
              {voice === "offer" ? (
                <>
                  <button onClick={() => call("listening")}>
                    {t("Avvia", "Start simulation")}
                  </button>
                  <button onClick={() => call("denied")}>{t("Rifiuta", "Decline")}</button>
                </>
              ) : voice === "listening" ? (
                <>
                  <button onClick={() => send("spend")}>
                    {t("Simula domanda sulle spese", "Simulate spending question")}
                  </button>
                  <button onClick={() => call("off")}>Stop</button>
                </>
              ) : voice === "expired" ? (
                t(" · Tempo scaduto", " · Timed out")
              ) : (
                t(" · Rifiutata, scrivi qui", " · Declined, use text")
              )}
            </div>
          )}
          <div className={k.chips} data-expanded={expanded}>
            {intents.slice(0, expanded ? intents.length - 2 : 3).map((id) => (
              <button key={id} onClick={() => send(id)}>
                {label(id)}
              </button>
            ))}
            <button onClick={() => expand(!expanded)}>
              {expanded ? t("Meno", "Less") : t("Altro", "More")}
            </button>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (draft.trim()) send(classify(draft, ctx.market));
            }}
          >
            <input
              aria-label={t("Domanda", "Question")}
              autoComplete="off"
              maxLength={240}
              placeholder={t("Scrivi senza dati personali", "Ask without personal details")}
              value={draft}
              onChange={(e) => type(e.target.value)}
            />
            <button aria-label={t("Invia", "Send")} disabled={!draft.trim()}>
              <Send size={20} />
            </button>
          </form>
        </>
      )}
    </section>
  );
}

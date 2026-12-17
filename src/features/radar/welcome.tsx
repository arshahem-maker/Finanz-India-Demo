"use client";
import { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowLeft, ArrowUp, Pencil } from "lucide-react";
import { Emoji } from "@/components/fz/emoji";
import { initial, nickname, restore, problems, type Profile } from "./welcome-model";
import type { LabMarket } from "@/lib/lab/scenario";
import w from "./welcome.module.css";

function subscribe(refresh: () => void) {
  window.addEventListener("storage", refresh);
  window.addEventListener("sample-update", refresh);
  return () => {
    window.removeEventListener("storage", refresh);
    window.removeEventListener("sample-update", refresh);
  };
}
export function useWelcome(market: LabMarket, lab: boolean) {
  const key = "finanz-sample-v1-" + market;
  const raw = useSyncExternalStore(
    subscribe,
    () => {
      if (lab) return null;
      try {
        return localStorage.getItem(key);
      } catch {
        return false;
      }
    },
    () => null,
  );
  const [session, set] = useState<Profile | null>(null);
  const [failure, error] = useState(false);
  const saved = restore(raw || null),
    remember = !!saved;
  const p = session ?? saved ?? initial(market === "it");
  function save(next: Profile, store = remember) {
    if (lab) {
      set(next);
      return;
    }
    try {
      if (store) localStorage.setItem(key, JSON.stringify(next));
      else if (remember) localStorage.removeItem(key);
      set(store ? null : next);
      error(false);
      window.dispatchEvent(new Event("sample-update"));
    } catch {
      set(next);
      error(true);
    }
  }
  const failed = failure || raw === false;
  return { p, save, remember, failed, lab, market };
}
type Account = ReturnType<typeof useWelcome>;
export function Storage({ account: a }: { account: Account }) {
  const it = a.market === "it";
  return a.lab ? (
    <small>{it ? "Solo per questa simulazione" : "This simulation only"}</small>
  ) : (
    <>
      <label className={w.remember}>
        <input
          type="checkbox"
          checked={a.remember}
          onChange={(e) => a.save(a.p, e.target.checked)}
        />
        {it
          ? "Salva nome dell’assistente, tema e passaggio su questo dispositivo. Deseleziona per cancellare."
          : "Remember assistant name, topic and step on this device. Uncheck to erase."}
      </label>
      {a.failed && (
        <p role="alert">
          {it
            ? "Memoria non disponibile. Impossibile confermare le modifiche salvate."
            : "Storage unavailable. Saved changes could not be verified."}
        </p>
      )}
    </>
  );
}
export function Welcome({
  account: a,
  exit,
  event,
}: {
  account: Account;
  exit: () => void;
  event?: string;
}) {
  const { market, p, save } = a,
    it = market === "it",
    naming = p.step === "name",
    choosing = p.step === "choose";
  const [draft, edit] = useState(""),
    [invalid, warn] = useState(false),
    [answer, respond] = useState<number | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const problem = problems[market][p.topic ?? 0];
  const change = (step: Profile["step"]) => {
    respond(null);
    warn(false);
    save({ ...p, step });
  };
  function name(text: string) {
    const result = nickname.safeParse(text);
    if (!result.success) {
      warn(true);
      return;
    }
    warn(false);
    edit("");
    save({ ...p, name: result.data, step: "choose" });
  }
  function finish() {
    change("done");
    exit();
  }
  useLayoutEffect(() => {
    const h = heading.current;
    if (h) {
      h.closest("section")?.scrollTo(0, 0);
      h.focus({ preventScroll: true });
    }
  }, [p.step]);
  return (
    <section className={w.chat} data-event={event} aria-labelledby="welcome-title">
      <header>
        {(!choosing || it) && !(it && naming) && (
          <button
            aria-label={it ? "Indietro" : "Back"}
            onClick={() => change(naming ? "choose" : choosing ? "name" : "choose")}
          >
            <ArrowLeft size={19} />
          </button>
        )}
        <Emoji name="kiwi" size={40} eager />
        <strong>{naming ? "Finanz" : p.name}</strong>
        <button onClick={finish}>{it ? "Salta" : "Skip"}</button>
      </header>
      <small>{it ? "Simulazione · Profilo di esempio" : "Simulation · Sample data"}</small>
      {naming && it && (
        <p>
          Ciao Alessandro! Sono il tuo assistente dentro Finanz. Il tuo nome e quello che hai
          risposto all&apos;iscrizione li conosco già: non te li richiedo.
        </p>
      )}
      <h1 id="welcome-title" ref={heading} tabIndex={-1}>
        {naming
          ? it
            ? "Dimmi solo una cosa: come vuoi chiamarmi?"
            : "What should you call me?"
          : choosing
            ? it
              ? "Da quale problema con i soldi vuoi partire?"
              : "What would you like help with?"
            : problem.title}
      </h1>
      {naming ? (
        <>
          <div className={w.row}>
            {["Kiwi", "Fin", "Zeno"].map((n) => (
              <button key={n} onClick={() => name(n)}>
                {n}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              name(draft);
            }}
          >
            <input
              aria-label={it ? "Nome dell’assistente" : "Assistant nickname"}
              aria-invalid={invalid}
              value={draft}
              onChange={(e) => edit(e.target.value)}
              autoComplete="off"
              placeholder={it ? "Scegli un altro nome" : "Choose another name"}
            />
            <button aria-label={it ? "Invia" : "Send"}>
              <ArrowUp size={19} />
            </button>
          </form>
          {invalid && (
            <div role="alert">
              {it
                ? "Usa fino a 32 caratteri, con almeno una lettera o un numero."
                : "Use up to 32 characters with a letter or number."}
            </div>
          )}
        </>
      ) : choosing ? (
        <>
          <div className={w.options}>
            {problems[market].map((item, i) => (
              <button key={i} onClick={() => save({ ...p, step: "exercise", topic: i })}>
                {item.title}
              </button>
            ))}
          </div>
          <button onClick={() => change("name")}>
            <Pencil size={15} />
            {it ? "Cambia nome all’assistente" : "Rename assistant"}
          </button>
        </>
      ) : (
        <>
          <p>{problem.question}</p>
          <div className={w.options}>
            {problem.options.map((o, i) => (
              <button aria-pressed={answer === i} key={i} onClick={() => respond(i)}>
                {o}
              </button>
            ))}
          </div>
          <div role="status">
            {answer !== null && (
              <>
                <b>
                  {answer === problem.correct
                    ? it
                      ? "Esatto!"
                      : "Correct!"
                    : it
                      ? "Riprova"
                      : "Try again"}
                </b>{" "}
                {problem.why}
              </>
            )}
          </div>
          {answer !== null && (
            <button className={w.next} onClick={finish}>
              {it ? "Vai alla Home" : "Go to Home"}
            </button>
          )}
        </>
      )}
      <Storage account={a} />
    </section>
  );
}

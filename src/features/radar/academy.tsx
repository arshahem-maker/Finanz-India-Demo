"use client";
import { useState, useSyncExternalStore, useEffect } from "react";
import { BookOpen, Check, LockKeyhole, Gift, ChevronRight } from "lucide-react";
import { applyPracticeCorrect, buyStreakFreeze, refillHearts } from "@/lib/gamification";
import { type LabMarket } from "@/lib/lab/scenario";
import { paths, courses, bonus, type Unit } from "./courses";
import {
  answer,
  available,
  finish,
  fresh,
  readProgress,
  urgent,
  visibleUnits,
  type Progress,
} from "./learning";
import s from "./phone.module.css";

const subscribe = (refresh: () => void) => {
  window.addEventListener("lesson-session", refresh);
  return () => window.removeEventListener("lesson-session", refresh);
};
export function useAcademy(m: LabMarket, lab: boolean, ten: boolean, date?: string) {
  const key = "finanz-course-v1-" + m;
  const raw = useSyncExternalStore(
    subscribe,
    () => {
      if (lab) return null;
      try {
        return sessionStorage.getItem(key);
      } catch {
        return false;
      }
    },
    () => null,
  );
  const [memory, keep] = useState<Progress | null>(null);
  const [failed, fail] = useState(false);
  const [tick, refresh] = useState(() => Date.now());
  const now = () => (date ? Date.parse(date + "T12:00:00Z") : Date.now());
  const day = () =>
    date ??
    new Intl.DateTimeFormat("sv-SE", {
      timeZone: m === "it" ? "Europe/Rome" : "Asia/Kolkata",
    }).format(new Date());
  const state =
    memory ??
    (lab
      ? { ...fresh(m, ten), count: 5, best: 5, kiwis: 18000, lastActiveDay: date ?? null }
      : (readProgress(m, raw || null) ?? fresh(m)));
  const p = { ...state, ...refillHearts(state, date ? Date.parse(date + "T12:00:00Z") : tick) };
  const next = p.heartsRefillAt;
  useEffect(() => {
    if (!next || date) return;
    const timer = setTimeout(
      () => refresh(Date.now()),
      Math.max(1, Math.min(next - Date.now() + 10, 1800000)),
    );
    return () => clearTimeout(timer);
  }, [date, next, tick]);
  function save(value: Progress | null) {
    refresh(Date.now());
    if (lab) {
      keep(value);
      return;
    }
    try {
      if (value) sessionStorage.setItem(key, JSON.stringify(value));
      else sessionStorage.removeItem(key);
      keep(null);
      fail(false);
      window.dispatchEvent(new Event("lesson-session"));
    } catch {
      keep(value ?? fresh(m));
      fail(true);
    }
  }
  return { p, save, m, it: m === "it", day, now, failed: failed || raw === false, lab };
}
type Academy = ReturnType<typeof useAcademy>;
type Props = { a: Academy; open: (id: string) => void };
const names = ["Salary", "Safety net", "Credit", "Fraud safety", "First SIP"];
export function CourseMap({ a, open, map }: { a: Academy; open: Props["open"]; map: boolean }) {
  const { m, p, it, save } = a;
  const nodes = visibleUnits(m, p);
  const active = nodes.find((u) => !p.done.includes(u.id));
  const next = courses[m].find((u) => !p.done.includes(u.id));
  return (
    <>
      <h2 className={s.chapter}>
        {it ? "Fai il tuo primo investimento" : names[paths.indexOf(p.path)]}
      </h2>
      <p className={s.progress}>
        {p.done.length} / {courses[m].length} · Radar {Math.min(10, p.done.length)} / 10 ·{" "}
        {it ? "Vite" : "Hearts"} {p.hearts}
      </p>
      {!it && (
        <>
          <label className={s.picker}>
            Learning path
            <select value={p.path} onChange={(e) => save({ ...p, path: e.target.value })}>
              {paths.map((id, i) => (
                <option value={id} key={id}>
                  {names[i]}
                </option>
              ))}
            </select>
          </label>
          <button className={s.help} onClick={() => open("shield-upi-kyc-frauds")}>
            UPI fraud help · always open
          </button>
        </>
      )}
      {a.failed && (
        <p role="alert">{it ? "Progressi solo in memoria" : "Progress lasts only until reload"}</p>
      )}
      {p.radar === "offer" && <Unlock a={a} />}
      {!active && next && (
        <section className={s.card}>
          <h2>{it ? "Continua" : "Path complete"}</h2>
          <p>
            {p.done.length < 10
              ? 10 - p.done.length + " more distinct lessons to unlock Radar."
              : "Try another path."}
          </p>
          <button
            className={s.primary}
            onClick={() => {
              const path = paths.find((k) =>
                visibleUnits(m, { ...p, path: k }).some((u) => u.id === next.id),
              );
              if (path) save({ ...p, path });
            }}
          >
            {next.title}
          </button>
        </section>
      )}
      <ol className={map ? s.map : s.list}>
        {nodes.map((u, i) => {
          const done = p.done.includes(u.id),
            locked = !available(m, p, u);
          const Icon = done ? Check : locked ? LockKeyhole : BookOpen;
          return (
            <li key={u.id} data-state={done ? "done" : locked ? "locked" : "open"}>
              <button aria-current={u === active ? "step" : undefined} onClick={() => open(u.id)}>
                {map ? (
                  <span>
                    <Icon size={42} strokeWidth={1.5} />
                  </span>
                ) : (
                  <b>{i + 1}</b>
                )}
                <div>
                  {u === active && (
                    <small>
                      {p.answers[u.id] !== undefined
                        ? it
                          ? "RIPRENDI"
                          : "RESUME"
                        : it
                          ? "CONTINUA"
                          : "CONTINUE"}
                    </small>
                  )}
                  {u.id === bonus ? "Optional · " : ""}
                  {it && i > 9 && i !== 13 ? i + 1 + " · " : ""}
                  {u.title}
                  <small>
                    {done
                      ? it
                        ? "Completata"
                        : "Completed"
                      : locked
                        ? it
                          ? "Bloccata"
                          : "Locked"
                        : ""}
                  </small>
                </div>
                {!map && <ChevronRight size={18} />}
              </button>
              {map && (i + 1) % 5 === 0 && (
                <div className={s.gift}>
                  <Gift size={20} />
                  {done
                    ? it
                      ? "Distintivo ottenuto"
                      : "Badge earned"
                    : it
                      ? "Premio misterioso"
                      : "Mystery reward"}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </>
  );
}
export function Unlock({ a }: { a: Academy }) {
  const { p, save, it } = a;
  return (
    <section className={s.card}>
      <h2>{it ? "Il Radar è pronto" : "Radar is ready"}</h2>
      <p>
        {it
          ? "10 lezioni diverse. Solo simulazione."
          : "10 distinct lessons. Sample only. No account connection."}
      </p>
      <button className={s.primary} onClick={() => save({ ...p, radar: "active" })}>
        {it ? "Attiva" : "Activate Radar"}
      </button>
      {p.radar === "offer" && (
        <button onClick={() => save({ ...p, radar: "later" })}>{it ? "Più tardi" : "Later"}</button>
      )}
    </section>
  );
}
export function Study({
  a,
  u,
  close,
  open,
}: {
  a: Academy;
  u: Unit;
  close: () => void;
  open: Props["open"];
}) {
  const { it, p, m, save, day, now } = a;
  const [leaving, leave] = useState(false);
  const [recap, show] = useState<number | null>(null);
  const choice = p.answers[u.id],
    done = p.done.includes(u.id);
  const next = visibleUnits(m, p).find((x) => !p.done.includes(x.id));
  if (leaving)
    return (
      <section className={s.card}>
        <p>
          {it
            ? "Lasciare la lezione? La risposta viene conservata."
            : "Leave this lesson? Your answer stays in this tab."}
        </p>
        <button className={s.primary} onClick={close}>
          {it ? "Salva ed esci" : "Save and exit"}
        </button>
        <button onClick={() => leave(false)}>{it ? "Resta" : "Keep learning"}</button>
      </section>
    );
  if (recap !== null)
    return (
      <section className={s.card}>
        <h2>
          {it ? "Riepilogo" : "Recap"} · +{recap} Kiwi
        </h2>
        <p>{u.why}</p>
        {p.radar === "offer" && <Unlock a={a} />}
        {next && (
          <button className={s.primary} onClick={() => open(next.id)}>
            {it ? "Avanti" : "Next"} · {next.title}
          </button>
        )}
        <button onClick={close}>{it ? "Torna al percorso" : "Return to map"}</button>
      </section>
    );
  if (!available(m, p, u))
    return (
      <section className={s.card}>
        <p>{it ? "Completa prima le lezioni precedenti." : "Complete earlier lessons first."}</p>
        {next && <button onClick={() => open(next.id)}>{next.title}</button>}
      </section>
    );
  if (!p.hearts && !urgent(u) && !done && choice === undefined) return <Practice a={a} />;
  return (
    <section className={s.card}>
      <p>{u.example}</p>
      <h2>{u.question}</h2>
      {u.options.map((o, i) => (
        <button
          className={s.option}
          key={i}
          aria-pressed={choice === i}
          disabled={choice !== undefined && choice !== i}
          onClick={() => save(answer(p, u, i, now()))}
        >
          {o}
        </button>
      ))}
      <div role="status">
        {choice !== undefined && (
          <>
            <b>
              {choice === u.correct
                ? it
                  ? "Esatto!"
                  : "Correct!"
                : it
                  ? "Da rivedere"
                  : "Review this"}
            </b>{" "}
            {u.why}
          </>
        )}
      </div>
      {u.id === "sip-first-checklist" && (
        <>
          <p>
            Review identity requirements, payment method and nomination options in the sample. No
            documents required.
          </p>
          {(["reviewed", "skipped"] as const).map((v) => (
            <button key={v} aria-pressed={p.review === v} onClick={() => save({ ...p, review: v })}>
              {v === "reviewed" ? "Mark reviewed" : "Skip checklist"}
            </button>
          ))}
        </>
      )}
      {choice !== undefined && (
        <button
          className={s.primary}
          disabled={u.id === "sip-first-checklist" && p.review === "unknown"}
          onClick={() => {
            const updated = finish(p, u, day());
            save(updated);
            show(updated.kiwis - p.kiwis);
          }}
        >
          {it ? "Completa lezione" : "Finish lesson"}
        </button>
      )}
      {choice !== undefined && (
        <button onClick={() => leave(true)}>{it ? "Esci dalla lezione" : "Leave lesson"}</button>
      )}
    </section>
  );
}
function Practice({ a }: { a: Academy }) {
  const { p, it, save, now } = a;
  const [wrong, set] = useState(false);
  return (
    <section className={s.card}>
      <h2>{it ? "Allenamento · +1 vita" : "Practice · +1 heart"}</h2>
      <p>
        {it ? "Hai 50 € e spendi 20 €. Quanto resta?" : "You have ₹50 and spend ₹20. What remains?"}
      </p>
      <button
        className={s.primary}
        onClick={() => save({ ...p, ...applyPracticeCorrect(p, 1, now()) })}
      >
        30
      </button>
      <button onClick={() => set(true)}>70</button>
      {wrong && <p role="status">{it ? "Sottrai la spesa." : "Subtract the expense."}</p>}
    </section>
  );
}
export function Rewards({ a }: { a: Academy }) {
  const { it, p, save } = a;
  const buy = buyStreakFreeze(p);
  const [confirm, ask] = useState(false);
  return (
    <section className={s.card}>
      <p>
        {it ? "Giorni di fila" : "Day streak"} {p.count} · {p.kiwis} Kiwi ·{" "}
        {it ? "Protezioni" : "Freezes"} {p.freezes}
      </p>
      <p>
        {it ? "Lezioni completate" : "Lessons completed"} {p.done.length} · {it ? "Vite" : "Hearts"}{" "}
        {p.hearts}/5
      </p>
      <button
        disabled={!buy}
        className={s.primary}
        onClick={() => {
          if (buy) save({ ...p, ...buy });
        }}
      >
        {it ? "Proteggi la serie" : "Buy streak freeze"} · 100 Kiwi
      </button>
      {p.hearts < 5 && <Practice a={a} />}
      <p>
        {a.lab
          ? it
            ? "Solo simulazione"
            : "Simulation only"
          : it
            ? "Progressi temporanei in questa scheda."
            : "Sample progress stays in this tab for this session."}
      </p>
      {confirm ? (
        <>
          <button
            onClick={() => {
              save(null);
              ask(false);
            }}
          >
            {it ? "Conferma" : "Confirm reset"}
          </button>
          <button onClick={() => ask(false)}>{it ? "Annulla" : "Cancel"}</button>
        </>
      ) : (
        <button onClick={() => ask(true)}>
          {it ? "Azzera progressi" : "Reset sample progress"}
        </button>
      )}
    </section>
  );
}

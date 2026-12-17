"use client";
import { useSearchParams } from "next/navigation";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import {
  BatteryFull,
  BookOpen,
  ChevronRight,
  House,
  Lightbulb,
  LockKeyhole,
  Menu,
  Radar,
  Route,
  Signal,
  UserRound,
  Wallet,
  Wifi,
  X,
} from "lucide-react";
import { Emoji } from "@/components/fz/emoji";
import type { LabMarket } from "@/lib/lab/scenario";
import { activeTab, examples, labels, money, tabs, type Tab } from "./model";
import { Storage, Welcome, useWelcome } from "./welcome";
import s from "./phone.module.css";

const icons = {
  home: House,
  path: Route,
  money: Wallet,
  tips: Lightbulb,
  space: UserRound,
  radar: Radar,
};
function Status() {
  return (
    <div className={s.status} aria-hidden="true">
      9:41 <Signal size={19} />
      <Wifi size={17} />
      <BatteryFull size={25} />
    </div>
  );
}
function Sheet({
  close,
  title,
  children,
  it,
}: {
  close: () => void;
  title: string;
  children: ReactNode;
  it: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby="sample-sheet-title"
      className={s.sheet}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div>
        <header>
          <h2 id="sample-sheet-title">{title}</h2>
          <button className={s.circle} aria-label={it ? "Chiudi" : "Close"} onClick={close}>
            <X size={20} />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}

export function RadarPhone({
  market,
  lab = false,
  unlocked = false,
  limited = false,
  preview,
  revision = 0,
  welcomeEvent,
}: {
  market: LabMarket;
  lab?: boolean;
  unlocked?: boolean;
  limited?: boolean;
  preview?: ReactNode;
  revision?: number;
  welcomeEvent?: string;
}) {
  const query = useSearchParams();
  const it = market === "it";
  const t = labels[market],
    sample = examples[market];
  const variant = query.get("nav") === "b",
    tab = activeTab(query.get("tab"), variant);
  const account = useWelcome(market, lab);
  const [editing, setEditing] = useState(false);
  const [dismissed, dismiss] = useState(-1);
  const showWelcome =
    (lab
      ? !!welcomeEvent && dismissed !== revision
      : !query.has("tab") && account.p.step !== "done") || editing;
  const detail = query.get("detail");
  const lesson = sample.lessons.find((_, i) => detail === "lesson-" + i);
  const panel = lesson ?? (detail === "stats" ? (it ? "I tuoi risultati" : "Your progress") : null);
  const [saved, setSaved] = useState(false);
  const [scale, setScale] = useState(1);
  const viewport = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const positions = useRef<Partial<Record<Tab, number>>>({});
  const title = useRef<HTMLHeadingElement>(null);
  const last = useRef(tab);
  useLayoutEffect(() => {
    const el = viewport.current!;
    const update = () =>
      setScale(Math.min(1, (el.clientHeight - 40) / 844, (el.clientWidth - 40) / 390));
    const observer = new ResizeObserver(update);
    observer.observe(el);
    update();
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => {
    const el = body.current;
    if (!el) return;
    el.scrollTop = positions.current[tab] ?? 0;
    if (last.current !== tab) title.current?.focus({ preventScroll: true });
    last.current = tab;
    const remember = () => {
      positions.current[tab] = el.scrollTop;
    };
    el.addEventListener("scroll", remember);
    return () => el.removeEventListener("scroll", remember);
  }, [tab, showWelcome]);
  useLayoutEffect(() => {
    if (revision && body.current) body.current.scrollTop = 0;
  }, [revision]);
  function go(next: Tab, mode = variant, layer?: string, replace = false) {
    const url = new URL(window.location.href);
    url.searchParams.set("tab", next);
    if (mode) url.searchParams.set("nav", "b");
    else url.searchParams.delete("nav");
    if (layer) url.searchParams.set("detail", layer);
    else url.searchParams.delete("detail");
    if (url.href === window.location.href) return;
    window.history[replace ? "replaceState" : "pushState"](
      layer ? { radarLayer: true } : null,
      "",
      url,
    );
  }
  const close = () =>
    window.history.state?.radarLayer ? window.history.back() : go(tab, variant, undefined, true);
  const amount = (n: number) => money(market, n);
  const rest = sample.income - sample.rent - sample.bills - sample.food;
  const tip = (
    <article className={s.card}>
      <Lightbulb />
      <h2>{it ? "Prima delle prossime spese" : "Before your next payday"}</h2>
      <p>
        {it
          ? "Confronta le ultime due bollette e controlla i costi fissi."
          : "Check recurring UPI AutoPay mandates before budgeting the rest of your salary."}
      </p>
      <button className={s.primary} aria-pressed={saved} onClick={() => setSaved(!saved)}>
        {saved
          ? it
            ? "Rimuovi dai salvati"
            : "Remove from saved"
          : it
            ? "Salva per dopo"
            : "Save for later"}
      </button>
    </article>
  );
  const openLesson = (i: number) => go(tab, variant, "lesson-" + i);
  return (
    <div data-radar="" lang={it ? "it" : "en-IN"} className={s.stage} ref={viewport}>
      <div
        className={s.phone}
        data-phone={market}
        style={{ "--fit": scale } as React.CSSProperties}
      >
        <Status />
        {showWelcome ? (
          <Welcome
            account={account}
            event={welcomeEvent}
            exit={() => {
              setEditing(false);
              dismiss(revision);
              if (tab !== "home") go("home");
            }}
          />
        ) : (
          <>
            <div className={s.top}>
              <button
                className={s.circle}
                aria-label={it ? "Apri percorso" : "Open learning path"}
                onClick={() => go("path")}
              >
                <Menu size={18} />
              </button>
              <span hidden id="counter-legend">
                {it ? "Giorni di fila, gemme e kiwi" : "Streak days, gems and kiwis"}
              </span>
              <button
                className={s.stats}
                onClick={() => go(tab, variant, "stats")}
                aria-describedby="counter-legend"
              >
                <b className="sr-only">{it ? "I tuoi risultati" : "Your progress"}</b>
                <span>
                  5 <Emoji name="fire" size={17} />
                </span>
                <span>
                  5 <Emoji name="gem" size={17} />
                </span>
                <span>
                  18,000 <Emoji name="kiwi" size={18} />
                </span>
              </button>
              <button
                className={s.circle}
                aria-label={it ? "Profilo" : "Profile"}
                onClick={() => go("space")}
              >
                <UserRound size={18} />
              </button>
            </div>
            <div
              ref={body}
              className={s.body}
              role="region"
              aria-label={t[tab]}
              tabIndex={0}
              data-tab={tab}
            >
              <h1 className={tab === "home" ? s.hidden : s.title} tabIndex={-1} ref={title}>
                {t[tab]}
              </h1>
              <p className={s.sample}>
                {it ? "Simulazione · Dati di esempio" : "Simulation · Sample data"}
              </p>
              {preview}
              {tab === "home" && (
                <>
                  <h2 className={s.chapter}>
                    {it ? "Fai il tuo primo investimento" : "Plan your first salary"}
                  </h2>
                  <ol className={s.map}>
                    {sample.lessons.map((label, i) => (
                      <li key={label}>
                        <button onClick={() => openLesson(i)}>
                          <span>
                            <BookOpen size={48} strokeWidth={1.25} />
                          </span>
                          {label}
                        </button>
                      </li>
                    ))}
                  </ol>
                </>
              )}
              {tab === "path" && (
                <ol className={s.list}>
                  {sample.lessons.map((label, i) => (
                    <li key={label}>
                      <button onClick={() => openLesson(i)}>
                        <b>{i + 1}</b>
                        {label}
                        <ChevronRight size={18} />
                      </button>
                    </li>
                  ))}
                </ol>
              )}
              {tab === "money" && limited && (
                <p>
                  {it
                    ? "Dati locali non disponibili per questo scenario."
                    : "Local figures are unavailable in this scenario."}
                </p>
              )}
              {tab === "money" && !limited && (
                <section className={s.card}>
                  <p>{it ? "Disponibile questo mese" : "Left this month"}</p>
                  <strong>{amount(rest)}</strong>
                  <dl>
                    {(
                      [
                        [it ? "Entrate" : "Take-home pay", sample.income],
                        [it ? "Affitto" : "Rent", -sample.rent],
                        [it ? "Bollette" : "Bills", -sample.bills],
                        [it ? "Spesa" : "Groceries", -sample.food],
                      ] as const
                    ).map(([label, n]) => (
                      <div key={label}>
                        <dt>{label}</dt>
                        <dd>{amount(n)}</dd>
                      </div>
                    ))}
                  </dl>
                  <button className={s.primary} onClick={() => go(variant ? "tips" : "radar")}>
                    Smart Tips
                  </button>
                </section>
              )}
              {tab === "space" && (
                <>
                  <section className={s.card}>
                    <h2>
                      {it ? "Assistente" : "Assistant"} · {account.p.name}
                    </h2>
                    <button
                      className={s.primary}
                      onClick={() => {
                        account.save({ ...account.p, step: "choose" });
                        setEditing(true);
                      }}
                    >
                      {it ? "Riprendi la conversazione" : "Return to starter exercises"}
                    </button>
                    <Storage account={account} />
                    <h2>{it ? "Navigazione" : "Navigation"}</h2>
                    <div className={s.switches}>
                      {[false, true].map((mode) => (
                        <button
                          key={String(mode)}
                          aria-pressed={variant === mode}
                          onClick={() => go("space", mode)}
                        >
                          {mode
                            ? it
                              ? "B · Tips nella barra"
                              : "B · Tips in tab bar"
                            : it
                              ? "A · Tips nel Radar"
                              : "A · Tips in Radar"}
                        </button>
                      ))}
                    </div>
                    <a href={lab ? "/lab/" + (it ? "in" : "it") : it ? "/in" : "/it"}>
                      {it ? "India · English" : "Italia · Italiano"}
                      <ChevronRight size={18} />
                    </a>
                  </section>
                  <h2 className={s.title}>{it ? "Salvati" : "Saved"}</h2>
                  {saved ? tip : <p>{it ? "Nessun consiglio salvato." : "No saved tips yet."}</p>}
                </>
              )}
              {tab === "radar" && unlocked && (
                <section className={s.dark}>
                  <Radar size={68} />
                  <h2>{it ? "Radar acceso" : "Radar unlocked"}</h2>
                  <p>10 / 10</p>
                </section>
              )}
              {tab === "radar" && !unlocked && (
                <>
                  <section className={s.dark}>
                    <Radar size={68} />
                    <h2>{it ? "Attiva il Radar" : "Unlock Radar"}</h2>
                    <p>
                      {it
                        ? "Completa 10 lezioni per attivarlo."
                        : "Complete 10 lessons to unlock it."}
                    </p>
                    <button className={s.primary} onClick={() => go("path")}>
                      {t.path}
                    </button>
                  </section>
                  {!variant && tip}
                </>
              )}
              {tab === "tips" && tip}
            </div>
            <nav className={s.nav} aria-label={it ? "Navigazione principale" : "Main navigation"}>
              <button
                className={s.orb}
                aria-label="Radar"
                aria-current={tab === "radar" ? "page" : undefined}
                onClick={() => go("radar")}
              >
                <Radar size={38} />
                {!unlocked && <LockKeyhole size={15} />}
              </button>
              <div className={s.bar}>
                {tabs(variant).map((id) => {
                  const Icon = icons[id];
                  return (
                    <button
                      key={id}
                      aria-label={t[id]}
                      title={t[id]}
                      aria-current={tab === id ? "page" : undefined}
                      onClick={() => go(id)}
                    >
                      <Icon size={24} strokeWidth={1.9} />
                    </button>
                  );
                })}
              </div>
            </nav>
            {panel && (
              <Sheet title={panel} close={close} it={it}>
                {lesson ? (
                  <>
                    <p>
                      {it ? "Lezione di esempio" : "Sample lesson"}{" "}
                      {sample.lessons.indexOf(lesson) + 1} / {sample.lessons.length}
                    </p>
                    <button
                      className={s.primary}
                      onClick={() => go(tab === "path" ? "home" : "path", variant, undefined, true)}
                    >
                      {tab === "path" ? t.home : t.path}
                    </button>
                  </>
                ) : (
                  <dl>
                    <div>
                      <dt>{it ? "Giorni di fila" : "Day streak"}</dt>
                      <dd>5</dd>
                    </div>
                    <div>
                      <dt>{it ? "Gemme" : "Gems"}</dt>
                      <dd>5</dd>
                    </div>
                    <div>
                      <dt>Kiwi</dt>
                      <dd>18,000</dd>
                    </div>
                  </dl>
                )}
              </Sheet>
            )}
          </>
        )}
      </div>
    </div>
  );
}

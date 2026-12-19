"use client";
import { useSearchParams } from "next/navigation";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import {
  BatteryFull,
  ChevronRight,
  House,
  Lightbulb,
  LockKeyhole,
  Menu,
  Radar,
  Route,
  Signal,
  UserRound,
  Wallet as WalletIcon,
  Wifi,
  X,
} from "lucide-react";
import { Emoji } from "@/components/fz/emoji";
import type { LabMarket } from "@/lib/lab/scenario";
import { activeTab, labels, tabs, type Tab } from "./model";
import { Storage, Welcome, useWelcome } from "./welcome";
import { courses } from "./courses";
import { CourseMap, Rewards, Study, Unlock, useAcademy } from "./academy";
import { ScopeView, useScope, type Mode } from "./scope-view";
import { Protection, Receipts, SharedCases } from "./protection";
import { initialFolder, type Product } from "./protection-model";
import { Invest } from "./invest";
import { emptyPortfolio, type Portfolio, type Region } from "./invest-model";
import { Planning, type Plans, type ScenarioPlan } from "./planning";
import { Wallet } from "./wallet";
import { Kiwi, Flame, useJournal } from "./kiwi";
import { corrected, initialWallet, findSection, type Section } from "./wallet-model";
import { inspect } from "./scopes";
import { Spaces, useAutomation } from "./automations";
import type { Target } from "./records";
import { useFeed, FeedDeck, News } from "./feed";
import type { FeedMode } from "./feed-model";
import s from "./phone.module.css";

const icons = {
  home: House,
  path: Route,
  money: WalletIcon,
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
  compact,
  it,
}: {
  close: () => void;
  title: string;
  children: ReactNode;
  compact?: boolean;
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
      aria-label={title}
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
        {!compact && (
          <header>
            <h2>{title}</h2>
            <button className={s.circle} aria-label={it ? "Chiudi" : "Close"} onClick={close}>
              <X size={20} />
            </button>
          </header>
        )}
        {children}
      </div>
    </dialog>
  );
}

export function RadarPhone({
  market,
  lab = false,
  unlocked: ten = false,
  date,
  mode,
  feedMode,
  limited = false,
  preview,
  revision = 0,
  welcomeEvent,
  face,
  assistantEvent,
  spaceEvent,
  planning,
  region = "local",
  investEvent,
}: {
  market: LabMarket;
  lab?: boolean;
  unlocked?: boolean;
  date?: string;
  mode?: Mode;
  feedMode?: FeedMode;
  limited?: boolean;
  preview?: ReactNode;
  revision?: number;
  welcomeEvent?: string;
  face?: number;
  assistantEvent?: string;
  spaceEvent?: string;
  planning?: ScenarioPlan;
  region?: Region;
  investEvent?: string;
}) {
  const query = useSearchParams();
  const it = market === "it";
  const t = labels[market];
  const variant = query.get("nav") === "b",
    tab = activeTab(query.get("tab"), variant);
  const account = useWelcome(market, lab);
  const [editing, setEditing] = useState(false);
  const [dismissed, dismiss] = useState(-1);
  const showWelcome =
    (lab
      ? !!welcomeEvent && dismissed !== revision
      : !query.has("tab") && account.p.step !== "done") || editing;
  const [wallet, saveWallet] = useState(initialWallet);
  const section = findSection(query.get("section"));
  const positionKey = tab === "money" ? tab + section : tab;
  function changeSection(next: Section) {
    const url = new URL(location.href);
    url.searchParams.set("section", next);
    if (url.href !== location.href) window.history.pushState(null, "", url);
  }
  const detail = query.get("detail");
  const academy = useAcademy(market, lab, ten, date);
  const scope = useScope(mode?.checkup);
  const personal = inspect({ ...scope.state, scope: "solo" }, market, mode);
  const feed = useFeed(
    market,
    lab,
    date ?? "2026-12-16",
    personal.records,
    personal.active,
    feedMode,
  );
  const automation = useAutomation(
    {
      market,
      date: feed.day,
      personal: !limited && scope.state.scope === "solo",
      sources: personal.records.map((r) => r.source),
      hour: 9,
      quietFrom: feed.state.from,
      quietTo: feed.state.to,
    },
    lab,
  );
  const [plans, savePlans] = useState<Plans>({ watch: [], checked: [] });
  const [folder, saveFolder] = useState(initialFolder);
  const [selected, selectProduct] = useState<Product>(0);
  const desk = { areas: personal.active, market, day: feed.day, folder, save: saveFolder };
  const visibleDocs = automation.world.personal
    ? Object.values(folder.docs).filter((d) => d.linked && personal.active.includes(d.bill ? 0 : 2))
    : [];
  const linked = automation.world.personal ? (
    <SharedCases
      desk={desk}
      open={(id) => {
        selectProduct(id);
        const url = new URL(location.href);
        url.searchParams.set("tab", "money");
        url.searchParams.set("section", id < 4 ? "bills" : "insurance");
        window.history.pushState(null, "", url);
      }}
    />
  ) : null;
  const notifications = {
    linked,
    ...feed,
    delivery: { personal: automation.world.personal, prefs: automation.book.prefs },
  };
  const unlocked = academy.p.radar === "active" || (lab && !!mode?.panel);
  const lesson = courses[market].find(
    (u, i) => detail === "lesson-" + u.id || detail === "lesson-" + i,
  );
  const panel =
    lesson?.title ?? (detail === "stats" ? (it ? "I tuoi risultati" : "Your progress") : null);
  const [saved, setSaved] = useState(false);
  const [scale, setScale] = useState(1);
  const viewport = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const positions = useRef<Partial<Record<string, number>>>({});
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
    el.scrollTop = positions.current[positionKey] ?? 0;
    if (last.current !== tab) title.current?.focus({ preventScroll: true });
    last.current = tab;
    const remember = () => {
      positions.current[positionKey] = el.scrollTop;
    };
    el.addEventListener("scroll", remember);
    return () => el.removeEventListener("scroll", remember);
  }, [tab, showWelcome, positionKey]);
  useLayoutEffect(() => {
    if (revision && body.current) body.current.scrollTop = 0;
  }, [revision]);
  function go(next: Tab, mode = variant, layer?: string, replace = false) {
    const url = new URL(window.location.href);
    url.searchParams.set("tab", next);
    url.searchParams.delete("space");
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
  const openLesson = (id: string) => go(tab, variant, "lesson-" + id, !!lesson);
  const [accounts, storeAccounts] = useState<Partial<Record<Region, Portfolio>>>({});
  const investing =
    scope.state.scope === "solo" ? (
      <Invest
        key={region}
        event={investEvent}
        c={{ market, region, day: feed.day, stamp: feedMode?.base ?? "2026-12-16" }}
        p={accounts[region] ?? emptyPortfolio()}
        update={(fn) =>
          storeAccounts((old) => ({ ...old, [region]: fn(old[region] ?? emptyPortfolio()) }))
        }
        broker={corrected(personal.records, wallet)}
        connect={() => changeSection("connections")}
        learn={() => openLesson(it ? "it-5" : "sip-when-markets-dip")}
        tax={() => (limited ? go("path") : changeSection("tax"))}
      />
    ) : (
      <p data-event={investEvent}>
        {it ? "Torna al profilo personale." : "Switch to personal scope."}
      </p>
    );
  const journal = useJournal(market, lab);
  const chatting = query.get("kiwi") === "1";
  const [closed, hide] = useState(-1);
  const inline = assistantEvent && closed !== revision && !chatting;
  const target =
    lesson ?? courses[market].find((u) => !academy.p.done.includes(u.id)) ?? courses[market][0];
  function toggleChat(open: boolean) {
    const url = new URL(location.href);
    if (open) {
      url.searchParams.set("kiwi", "1");
      window.history.pushState({ kiwi: true }, "", url);
    } else if (window.history.state?.kiwi) window.history.back();
    else {
      url.searchParams.delete("kiwi");
      window.history.replaceState(null, "", url);
    }
  }
  const launcher = (
    <button
      className={s.circle}
      aria-label={it ? "Apri chat" : "Open chat"}
      onClick={() => toggleChat(true)}
    >
      <Flame face={face} />
    </button>
  );
  const chat = (
    <Kiwi
      store={journal}
      face={face}
      event={inline ? assistantEvent : undefined}
      name={account.p.name}
      ctx={{
        market,
        day: date ?? "2026-12-16",
        lesson: target.title,
        documents: visibleDocs,
        entries: limited ? [] : corrected(personal.records, wallet),
        areas: personal.active,
        shared: scope.state.scope !== "solo",
        tip: limited ? undefined : feed.live[0],
      }}
      close={() => (inline ? hide(revision) : toggleChat(false))}
      move={(dest) => {
        if (inline) hide(revision);
        if (dest === "lesson" && lesson) {
          if (chatting) toggleChat(false);
          return;
        }
        const url = new URL(location.href);
        url.searchParams.delete("kiwi");
        url.searchParams.delete("detail");
        if (dest === "lesson") url.searchParams.set("detail", "lesson-" + target.id);
        else if (dest === "automations") {
          url.searchParams.set("tab", "space");
          url.searchParams.set("space", "automations");
        } else if (dest === "tips") url.searchParams.set("tab", variant ? "tips" : "radar");
        else {
          url.searchParams.set("tab", "money");
          url.searchParams.set("section", dest);
          if (dest === "bills" || dest === "insurance") {
            const first = visibleDocs.find((d) => (dest === "bills" ? d.bill : d.terms));
            if (first) selectProduct(first.id);
          }
        }
        window.history[chatting ? "replaceState" : "pushState"](
          dest === "lesson" ? { radarLayer: true } : null,
          "",
          url,
        );
      }}
    />
  );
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
                {it ? "Giorni di fila, vite e kiwi" : "Streak days, hearts and kiwis"}
              </span>
              <button
                className={s.stats}
                onClick={() => go(tab, variant, "stats")}
                aria-describedby="counter-legend"
              >
                <b className="sr-only">{it ? "I tuoi risultati" : "Your progress"}</b>
                <span>
                  {academy.p.count} <Emoji name="fire" size={17} />
                </span>
                <span>
                  {academy.p.hearts} <Emoji name="gem" size={17} />
                </span>
                <span>
                  {academy.p.kiwis.toLocaleString("en-IN")} <Emoji name="kiwi" size={18} />
                </span>
              </button>
              {!panel && launcher}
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
              data-monitor={tab === "radar" && unlocked ? "on" : undefined}
            >
              <h1
                className={tab === "home" || (tab === "radar" && unlocked) ? s.hidden : s.title}
                tabIndex={-1}
                ref={title}
              >
                {t[tab]}
              </h1>
              <p className={s.sample}>
                {it ? "Simulazione · Dati di esempio" : "Simulation · Sample data"}
              </p>
              {inline && chat}
              {preview}
              {tab === "home" && (
                <>
                  <News key={feedMode?.news} feed={feed} />
                  <FeedDeck feed={notifications} compact />
                </>
              )}
              {(tab === "home" || tab === "path") && (
                <CourseMap a={academy} map={tab === "home"} open={openLesson} />
              )}
              {tab === "money" && limited && section === "invest" && investing}
              {tab === "money" && limited && section !== "invest" && (
                <p>
                  {it
                    ? "Dati locali non disponibili per questo scenario."
                    : "Local figures are unavailable in this scenario."}
                </p>
              )}
              {tab === "money" && !limited && (
                <Wallet
                  key={section}
                  market={market}
                  state={wallet}
                  save={saveWallet}
                  section={section}
                  specialist={
                    section === "invest" ? (
                      investing
                    ) : automation.world.personal &&
                      (section === "bills" || section === "insurance") ? (
                      <Protection
                        key={section}
                        desk={desk}
                        insurance={section === "insurance"}
                        selected={selected}
                        onSelect={selectProduct}
                      />
                    ) : section === "recap" || section === "wallet" ? (
                      linked
                    ) : automation.world.personal ? (
                      <Planning
                        key={
                          section +
                          "-" +
                          (planning?.result ?? "") +
                          "-" +
                          planning?.tax +
                          "-" +
                          planning?.high +
                          "-" +
                          planning?.season
                        }
                        section={section}
                        p={{
                          state: plans,
                          save: savePlans,
                          links: personal.links,
                          market,
                          day: feed.day,
                          go: changeSection,
                          demo: planning,
                        }}
                      />
                    ) : null
                  }
                  go={changeSection}
                  links={personal.links}
                  today={date ?? "2026-12-16"}
                  tips={() => go(variant ? "tips" : "radar")}
                  update={(links) => {
                    const copy = { ...scope.state.links };
                    for (const k of Object.keys(links) as Target[])
                      if (links[k] !== personal.links[k]) copy[k] = links[k];
                    scope.set({ ...scope.state, links: copy });
                  }}
                />
              )}
              {tab === "space" && (
                <>
                  {automation.world.personal && !!folder.receipts.length && (
                    <Receipts desk={desk} />
                  )}
                  {automation.ready && (
                    <Spaces
                      control={automation}
                      key={
                        spaceEvent
                          ? revision
                          : query.get("space") === "automations"
                            ? "rules"
                            : "default"
                      }
                      startRules={query.get("space") === "automations"}
                      event={spaceEvent}
                      entries={corrected(personal.records, wallet)}
                      open={(key) => {
                        if (key === "path") {
                          go("path");
                          return;
                        }
                        const url = new URL(location.href);
                        url.searchParams.set("tab", "money");
                        url.searchParams.set("section", key);
                        window.history.pushState(null, "", url);
                      }}
                    />
                  )}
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
              {tab === "radar" && variant && linked}
              {tab === "radar" && unlocked && (
                <ScopeView
                  key={mode?.panel ? mode.revision : "main"}
                  market={market}
                  control={scope}
                  mode={mode}
                  lessons={academy.p.done.length}
                  name={account.p.name}
                />
              )}
              {tab === "radar" && !unlocked && academy.p.done.length >= 10 && (
                <Unlock a={academy} />
              )}
              {tab === "radar" && !unlocked && academy.p.done.length < 10 && (
                <>
                  <section className={s.dark}>
                    <Radar size={68} />
                    <h2>{it ? "Attiva il Radar" : "Unlock Radar"}</h2>
                    <p>
                      {it
                        ? "Completa 10 lezioni per attivarlo."
                        : "Complete 10 lessons to unlock it."}
                    </p>
                    <p>{academy.p.done.length} / 10</p>
                    <button className={s.primary} onClick={() => go("path")}>
                      {t.path}
                    </button>
                  </section>
                </>
              )}
              {(tab === "tips" ||
                (tab === "radar" && !variant && scope.state.scope === "solo")) && (
                <>
                  <FeedDeck feed={notifications} />
                  {tip}
                </>
              )}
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
                {launcher}
                {lesson ? (
                  <Study key={lesson.id} a={academy} u={lesson} close={close} open={openLesson} />
                ) : (
                  <Rewards a={academy} />
                )}
              </Sheet>
            )}
            {chatting && (
              <Sheet compact title={account.p.name} close={() => toggleChat(false)} it={it}>
                {chat}
              </Sheet>
            )}
          </>
        )}
      </div>
    </div>
  );
}

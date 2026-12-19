"use client";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { routes } from "@/features/radar/planning-model";
import { RadarPhone } from "@/features/radar/phone";
import { SegmentedControl } from "@/components/fz/segmented-control";
import {
  defaultScenario,
  encodeScenario,
  parseScenario,
  PRESETS,
  SWITCHES,
  type LabMarket,
  type ParseIssue,
  type Scenario,
  type PresetId,
  type SwitchId,
} from "@/lib/lab/scenario";
import {
  groups,
  flags,
  actions,
  destinations,
  start,
  snapshot,
  transition,
  target,
  type ExperimentEvent,
} from "@/lib/lab/experiment";
import { english } from "@/lib/lab/english";
import { Bank, useBank } from "./bank";
import { Advice } from "@/features/radar/advice";
import { Preview } from "./preview";
import s from "./workbench.module.css";

const keys = <T extends object>(o: T) => Object.keys(o) as (keyof T)[];
function explain(issue: ParseIssue) {
  switch (issue.kind) {
    case "unknown_preset":
      return "This is not a lab preset. The local default is shown.";
    case "invalid_clock":
      return "Invalid date. The sample date is shown.";
    case "invalid_seed":
      return "Invalid seed. The sample seed is used.";
    case "conflict":
      return "Debt over 40% and the sample call cannot be on together. The call was turned off.";
  }
}
export function LabWorkbench({
  market,
  scenario,
  issues,
}: {
  market: LabMarket;
  scenario: Scenario;
  issues: ParseIssue[];
}) {
  const query = useSearchParams(),
    it = market === "it";
  const copy = it ? { groups, flags, actions, destinations } : english;
  const initial = it ? "it-complete" : "in-first-salary";
  const [shown, setShown] = useState(scenario);
  const [warnings, setWarnings] = useState(issues);
  const [x, setX] = useState(() => start(scenario));
  const [filter, setFilter] = useState("");
  const [panel, setPanel] = useState(query.get("view") !== "phone");
  const [reset, setReset] = useState(0);
  const [bank, setBank] = useState(false);
  const deck = useBank(market, x.date);
  const { card, set: setCard } = deck;
  const [copied, setCopied] = useState("");
  const audio = useRef<HTMLAudioElement | null>(null);
  useEffect(
    () => () => {
      audio.current?.pause();
    },
    [],
  );
  const presets = keys(PRESETS).filter((id) => PRESETS[id].market === market);
  const info = snapshot(x),
    mode = query.get("nav") === "b";
  const radarEvent =
    x.event &&
    !x.issue &&
    !card &&
    (["intro", "areas", "passport"].includes(x.event.key) ||
      (info.unlocked &&
        ["radar", "lessons", "opportunity", "scope", "profile", "connected"].includes(x.event.key)))
      ? x.event.key
      : undefined;
  const matches = (text: string) => text.toLowerCase().includes(filter.trim().toLowerCase());
  function change(next: Scenario, fresh = false) {
    const params = encodeScenario(next);
    const parsed = parseScenario(params);
    setShown(parsed.scenario);
    setWarnings(parsed.issues);
    setCopied("");
    if (fresh) {
      setX(start(next));
      setFilter("");
      setBank(false);
      deck.reset();
      setCard(null);
      setReset((r) => r + 1);
      audio.current?.pause();
    } else {
      setX((prev) => ({
        ...prev,
        selection: {
          ...prev.selection,
          call: parsed.scenario.switches["sample-call"]
            ? 1
            : prev.selection.call === 1
              ? 0
              : prev.selection.call,
        },
        enabled: { ...prev.enabled, executive: false },
      }));
      for (const k of ["tab", "nav"]) if (query.has(k)) params.set(k, query.get(k)!);
    }
    window.history.replaceState(null, "", "?" + params.toString());
  }
  function send(event: ExperimentEvent) {
    setCard(null);
    const next = transition(x, event);
    if (
      ((event.key === "call" && event.kind === "select" && event.index === 1) ||
        (event.key === "executive" && next.enabled.executive)) &&
      shown.switches["debt-over-40"]
    ) {
      setWarnings([{ kind: "conflict", switches: ["debt-over-40", "sample-call"] }]);
      return;
    }
    if (!it && next.issue) {
      next.issue = next.issue.includes("LATAM")
        ? "LATAM has no connections. Choose Local to connect data."
        : next.issue.includes("partner")
          ? "Select a partner first."
          : next.issue.includes("calendario")
            ? "Calendar limit."
            : "Nothing to optimize. Choose Local before simulating an opportunity.";
    }
    if (event.key === "lessons") setReset((r) => r + 1);
    setX(next);
    setCopied("");
    if (next.issue) return;
    const synced = {
      ...shown,
      switches: { ...shown.switches, "sample-call": next.selection.call === 1 },
    };
    setShown(synced);
    setWarnings([]);
    const params = encodeScenario(synced);
    const nav = event.kind === "select" && event.key === "nav" ? event.index === 1 : mode;
    if (nav) params.set("nav", "b");
    if (query.has("tip") && event.kind === "select" && event.key === "nav")
      params.set("tip", query.get("tip")!);
    if (event.key === "bills") params.set("section", "bills");
    params.set("tab", event.key === "areas" || event.key === "passport" ? "radar" : target(event));
    if (event.key === "invest") {
      params.set("tab", "money");
      params.set("section", "invest");
    }
    if (["tax", "funnel", "result"].includes(event.key)) {
      params.set("tab", "money");
      params.set("section", event.key === "tax" ? "tax" : routes[next.selection.funnel]);
    }
    window.history.replaceState(null, "", "?" + params.toString());
    if (event.key === "sound") {
      audio.current?.pause();
      if (next.enabled.sound) {
        const effect = new Audio("/sounds/ding.wav");
        audio.current = effect;
        void effect
          .play()
          .catch(() => setCopied(it ? "Audio non disponibile" : "Audio unavailable"));
      }
    }
  }
  async function share() {
    const url = location.origin + "/lab/" + market + "?preset=" + shown.preset;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(it ? "Link al preset copiato" : "Preset link copied");
    } catch {
      setCopied(url);
    }
  }
  return (
    <main className={s.canvas} data-radar="" data-panel={panel}>
      <button
        className={s.toggle}
        aria-expanded={panel}
        aria-controls={panel ? "controls" : undefined}
        onClick={() => setPanel(!panel)}
      >
        {panel ? (it ? "Apri telefono" : "Open phone") : it ? "Controlli" : "Show controls"}
      </button>
      {panel && (
        <aside id="controls" className={s.controls} lang={it ? "it" : "en-IN"}>
          <header>
            <h1>
              Finanz Radar <span>· {it ? "Italia" : "India"}</span>
            </h1>
            <p role="note" lang="en">
              Simulation. Sample data only. No learner record is read or changed, and nothing is
              sent to a provider.
            </p>
            <div className={s.row}>
              <a
                href={"/lab/" + market}
                onClick={(e) => {
                  e.preventDefault();
                  change(defaultScenario(initial), true);
                }}
              >
                Reset to defaults
              </a>
              <button onClick={share}>{it ? "Copia preset" : "Copy preset"}</button>
              <a href={it ? "/lab/in" : "/lab/it"}>{it ? "India" : "Italia"}</a>
            </div>
            <output>{copied || x.date + " · " + shown.seed}</output>
            <input
              type="search"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder={it ? "Cerca un controllo" : "Find a control"}
              aria-label={it ? "Cerca un controllo" : "Find a control"}
            />
          </header>
          {(warnings.length > 0 || x.issue) && (
            <p role="alert">{x.issue || warnings.map(explain).join(" ")}</p>
          )}
          <button aria-expanded={bank} onClick={() => setBank(!bank)}>
            {it ? "Banco consigli" : "Recommendation bank"}
          </button>
          {bank && <Bank bank={deck} home={() => send({ kind: "jump", key: "home" })} />}
          {!filter && (
            <>
              <SegmentedControl<PresetId>
                label="Preset"
                options={presets.map((id) => ({ value: id, label: PRESETS[id].label }))}
                value={shown.preset}
                onChange={(id) => change(defaultScenario(id), true)}
              />
              <div className={s.row}>
                {keys(SWITCHES).map((id) => (
                  <label key={id}>
                    <input
                      type="checkbox"
                      checked={shown.switches[id]}
                      onChange={(e) =>
                        change({
                          ...shown,
                          switches: { ...shown.switches, [id as SwitchId]: e.target.checked },
                        })
                      }
                    />
                    {SWITCHES[id].label}
                  </label>
                ))}
              </div>
            </>
          )}
          {keys(groups)
            .filter((key) => matches(copy.groups[key].join(" ")))
            .map((key) => (
              <fieldset key={key}>
                <legend>{copy.groups[key][0]}</legend>
                <div className={s.row}>
                  {copy.groups[key].slice(1).map((text, index) => (
                    <button
                      key={text}
                      data-control={key + "-" + index}
                      aria-pressed={(key === "nav" ? Number(mode) : x.selection[key]) === index}
                      onClick={() => send({ kind: "select", key, index })}
                    >
                      {key === "region" && !index
                        ? it
                          ? "Italia completo"
                          : "India · first salary"
                        : text}
                    </button>
                  ))}
                </div>
              </fieldset>
            ))}
          <div className={s.row}>
            {keys(destinations)
              .filter((k) => matches(copy.destinations[k]))
              .map((key) => (
                <button
                  data-control={"jump-" + key}
                  key={key}
                  onClick={() => send({ kind: "jump", key })}
                >
                  {copy.destinations[key]}
                </button>
              ))}
          </div>
          <fieldset>
            <legend>{it ? "Stati da provare" : "Sample states"}</legend>
            <div className={s.row}>
              {keys(flags)
                .filter((k) => matches(copy.flags[k]))
                .map((key) => (
                  <button
                    data-control={"toggle-" + key}
                    key={key}
                    aria-pressed={x.enabled[key]}
                    onClick={() => send({ kind: "toggle", key })}
                  >
                    {copy.flags[key]}
                  </button>
                ))}
            </div>
          </fieldset>
          <div className={s.row}>
            {keys(actions)
              .filter((k) => matches(copy.actions[k]))
              .map((key) => (
                <button
                  key={key}
                  data-control={"run-" + key}
                  onClick={() => send({ kind: "run", key })}
                >
                  {copy.actions[key]}
                </button>
              ))}
          </div>
        </aside>
      )}
      <div className={s.device}>
        <RadarPhone
          key={
            reset +
            "-" +
            x.selection.lessons +
            "-" +
            (x.event && ["first", "replay", "onboarding"].includes(x.event.key) && !card
              ? x.revision
              : "main")
          }
          spaceEvent={
            !card && x.event && ["automations", "preferences", "whatsapp"].includes(x.event.key)
              ? x.event.key
              : undefined
          }
          region={
            x.selection.region === 3
              ? "us"
              : x.selection.region === 2
                ? "latam"
                : x.selection.region === 1
                  ? "empty"
                  : "local"
          }
          investEvent={!card && x.event?.key === "invest" ? "invest" : undefined}
          planning={{
            high: shown.switches["debt-over-40"],
            season: shown.switches["tax-season"],
            tax: x.selection.tax,
            result:
              x.event?.key === "result" || x.event?.key === "funnel"
                ? x.selection.result
                : undefined,
          }}
          face={x.selection.expression}
          assistantEvent={
            !card && (x.event?.key === "ai" || x.event?.key === "expression")
              ? x.event.key
              : undefined
          }
          welcomeEvent={
            x.event && ["first", "replay", "onboarding"].includes(x.event.key) && !card
              ? x.event.key
              : undefined
          }
          market={market}
          lab
          mode={{
            event: radarEvent,
            checkup: x.selection.product === 1,
            full: x.selection.scope === 1,
            investor: info.profile === 2,
            empty: x.selection.region === 1,
            limited: x.selection.region >= 2,
            presets: [
              ...(x.enabled.connected ? (["bank", "bill", "broker", "cover"] as const) : []),
              ...(x.enabled.mail ? (["mail"] as const) : []),
              ...(x.enabled.payslip ? (["pay"] as const) : []),
              ...(x.enabled.pension ? (["pension"] as const) : []),
              ...(x.enabled.drawer ? (["tax"] as const) : []),
            ],
            connected: x.enabled.connected,
            opportunity: x.enabled.opportunity,
            revision: x.revision,
            panel:
              x.event?.key === "intro"
                ? "intro"
                : x.event?.key === "areas"
                  ? "areas"
                  : x.event?.key === "passport"
                    ? "passport"
                    : undefined,
          }}
          feedMode={{
            queue: deck.sorted,
            base: shown.clock,
            headlines: x.enabled.headlines,
            news: x.selection.news,
            recap: x.selection.recap,
            tip: x.selection.tip,
            follow: x.event?.key,
            empty: x.selection.region === 1,
          }}
          date={x.date}
          unlocked={info.unlocked}
          revision={x.revision}
          limited={x.selection.region >= 2}
          preview={
            <>
              {card && (
                <Advice
                  key={card.e.id + card.route}
                  e={card.e}
                  day={x.date}
                  route={card.route}
                  close={() => setCard(null)}
                  complete={deck.finish}
                />
              )}
              {x.event &&
                !card &&
                !radarEvent &&
                !["ai", "expression", "automations", "preferences", "whatsapp", "invest"].includes(
                  x.event.key,
                ) && <Preview x={x} scenario={shown} dismiss={() => setX({ ...x, event: null })} />}
              {x.selection.version === 1 && (
                <div className={s.discover}>
                  {(["radar", "feed", "invest", "ai"] as const).map((key) => (
                    <button key={key} onClick={() => send({ kind: "jump", key })}>
                      {copy.destinations[key]}
                    </button>
                  ))}
                </div>
              )}
              {shown.switches["tax-season"] && (
                <p className={s.notice}>
                  {copy.groups.tax[x.selection.tax + 1]} · {it ? "730 in stagione" : "Tax season"}
                </p>
              )}
              {shown.switches["debt-over-40"] && (
                <p className={s.notice}>{it ? "Rate oltre il 40%" : "EMIs above 40%"} · 42%</p>
              )}
              {x.selection.call > 0 && (
                <p className={s.notice}>
                  {copy.groups.call[x.selection.call + 1]} · {it ? "Simulazione" : "Simulation"}
                </p>
              )}
            </>
          }
        />
      </div>
    </main>
  );
}

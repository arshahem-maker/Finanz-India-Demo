"use client";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Car,
  ChartLine,
  CircleDollarSign,
  House,
  Lightbulb,
  Wallet,
  Repeat,
  Receipt,
  FileText,
  Clock,
  Users,
  Volume2,
  VolumeX,
  Info,
} from "lucide-react";
import type { LabMarket } from "@/lib/lab/scenario";
import {
  configure,
  defaults,
  inspect,
  memberAction,
  permitted,
  toggle,
  topics,
  type Scope,
  type Settings,
} from "./scopes";
import { money } from "./model";
import r from "./scope.module.css";

const icons = [
  Lightbulb,
  CircleDollarSign,
  Car,
  ChartLine,
  House,
  Wallet,
  Repeat,
  Receipt,
  FileText,
  Clock,
  Users,
];
type Panel =
  "main" | "intro" | "areas" | "sources" | "passport" | "members" | "amount" | "items" | "setup";
export type Mode = {
  event?: string;
  checkup?: boolean;
  full?: boolean;
  investor?: boolean;
  empty?: boolean;
  limited?: boolean;
  connected?: boolean;
  opportunity?: boolean;
  panel?: Panel;
  revision?: number;
};
const steps = [
  [
    "Da dove escono i soldi?",
    "Where does money slip away?",
    "Confronta due costi mensili a parità di servizio.",
    "Compare two monthly costs for the same service.",
  ],
  [
    "Monitoraggio",
    "Monitoring",
    "Scegli le aree da controllare e aggiungi esempi.",
    "Choose what to watch and add sample records.",
  ],
  [
    "Avvisi",
    "Alerts",
    "Una variazione apre una verifica nel Radar.",
    "A change can prompt a review in Radar.",
  ],
  [
    "Decidi tu",
    "You decide",
    "Controlla i dati o ignora il suggerimento.",
    "Review the figures or dismiss the suggestion.",
  ],
  [
    "Nel tempo",
    "Over time",
    "Una differenza mensile di 5 € vale 60 € in dodici mesi se resta invariata.",
    "A monthly difference of ₹50 is ₹600 over twelve months if unchanged.",
  ],
  [
    "Autopilot",
    "Autopilot",
    "Esempio: se una bolletta aumenta, prepara un promemoria. Nessuna azione reale.",
    "Example: when a bill rises, prepare a reminder. No real action is taken.",
  ],
];
export function useScope(checkup = false) {
  const [configured, set] = useState<Settings | null>(null);
  return { state: configured ?? defaults(checkup), set };
}
export function ScopeView({
  market: m,
  control,
  mode = {},
  lessons,
  name,
}: {
  market: LabMarket;
  control: ReturnType<typeof useScope>;
  mode?: Mode;
  lessons: number;
  name: string;
}) {
  const { state: s, set } = control;
  const it = m === "it",
    t = (a: string, b: string) => (it ? a : b);
  const [panel, show] = useState<Panel>(
    s.scope !== "solo" && mode.panel !== "passport" ? "main" : (mode.panel ?? "main"),
  );
  const [step, advance] = useState(0);
  const [audio, on] = useState(false);
  const [failed, error] = useState(false);
  const [draft, edit] = useState(s);
  const ref = useRef<HTMLHeadingElement>(null);
  const player = useRef<HTMLAudioElement | null>(null);
  useEffect(
    () => () => {
      player.current?.pause();
    },
    [],
  );
  const scope = s.scope;
  const member = scope === "solo" ? null : s[scope];
  const labels = {
    solo: t("Solo io", "Just me"),
    family: t("Famiglia", "Family"),
    group: t("Gruppo", "Group"),
  };
  const label = (i: number) => topics[i][it ? 0 : 1];
  const data = inspect(s, m, mode);
  const amount = (n: number) => money(m, n);
  const views = {
    main: t("Radar acceso", "Radar unlocked"),
    intro: t("Introduzione", "Introduction"),
    areas: t("Tutte le aree", "All areas"),
    sources: t("Collegamenti", "Connections"),
    passport: "Passport",
    members: t("Condivisione", "Sharing"),
    amount: t("Come si calcola", "How it works"),
    items: t("Scoperte", "Discoveries"),
    setup: t("Configura il Radar", "Set up Radar"),
  };
  function visit(next: Panel) {
    if (next === "intro") {
      advance(0);
      edit(s);
    }
    show(next);
    ref.current?.closest("[data-tab]")?.scrollTo(0, 0);
    ref.current?.focus({ preventScroll: true });
  }
  function sound() {
    player.current?.pause();
    const clip = new Audio("/sounds/ding.wav");
    player.current = clip;
    if (!audio) {
      error(false);
      void clip.play().catch(() => {
        error(true);
        on(false);
      });
    }
    on(!audio);
  }
  const full = mode.full || s.full;
  const selected = panel === "setup" ? draft : s;
  function modify(p: Settings) {
    if (panel === "setup") edit(p);
    else set(p);
  }
  const options = (
    <div className={r.rows}>
      {topics.map((row, i) => (
        <button
          key={i}
          disabled={!permitted(selected, i)}
          aria-pressed={selected.area.includes(i)}
          onClick={() => modify({ ...selected, area: toggle(selected.area, i) })}
        >
          {row[it ? 0 : 1]}
          <span>
            {!permitted(selected, i)
              ? t("Non applicabile", "Not applicable")
              : selected.area.includes(i)
                ? t("Attiva", "On")
                : t("Aggiungi", "Add")}
          </span>
        </button>
      ))}
    </div>
  );
  const empty = !data.active.length
    ? t("Radar in pausa. Scegli un’area per riprendere.", "Radar paused. Select an area to resume.")
    : t(
        "Nessuna opportunità rilevata. Prossimo controllo simulato fra una settimana.",
        "No opportunity found. Next simulated check in a week.",
      );
  const sharing = (stage: Parameters<typeof memberAction>[2], fields: number[] = []) => {
    if (scope !== "solo") set(memberAction(s, scope, stage, fields));
  };
  return (
    <section className={r.root} data-scope={scope} data-event={mode.event}>
      <header>
        {panel !== "main" && (
          <button aria-label={t("Indietro", "Back")} onClick={() => visit("main")}>
            <ArrowLeft size={20} />
          </button>
        )}
        <h2 tabIndex={-1} ref={ref}>
          {views[panel]}
        </h2>
        <button aria-pressed={audio} aria-label={t("Suono", "Sound")} onClick={sound}>
          {audio ? <Volume2 size={20} /> : <VolumeX size={20} />}
        </button>
      </header>
      {failed && <p role="status">{t("Audio non disponibile", "Audio unavailable")}</p>}
      {panel === "main" && (
        <>
          <div className={r.switches}>
            {(["solo", "family", "group"] as Scope[]).map((id) => (
              <button key={id} aria-pressed={id === scope} onClick={() => set({ ...s, scope: id })}>
                {labels[id]}
              </button>
            ))}
          </div>
          {member && (
            <button className={r.action} onClick={() => visit("members")}>
              {views.members} ·{" "}
              {member.stage === "accepted" ? member.fields.length : t("Gestisci", "Manage")}
            </button>
          )}
          <button className={r.amount} onClick={() => visit("amount")}>
            <strong>{amount(data.annual)}</strong>
            <span>{t("/anno", "/year")}</span>
            <Info size={16} />
          </button>
          <p>{t("Differenza stimata · simulazione", "Estimated difference · simulation")}</p>
          <div className={r.orbit}>
            <button className={r.core} onClick={() => visit("items")}>
              <b>{data.items.length}</b>
              {t("opportunità", "opportunities")}
            </button>
            {data.active.map((i, n) => {
              const Icon = icons[i];
              const angle = (2 * Math.PI * n) / data.active.length - Math.PI / 2;
              return (
                <button
                  key={i}
                  aria-label={label(i)}
                  className={r.satellite}
                  style={{
                    left: 50 + 40 * Math.cos(angle) + "%",
                    top: 50 + 40 * Math.sin(angle) + "%",
                  }}
                  onClick={() => visit(member ? "members" : "areas")}
                >
                  <Icon size={20} />
                </button>
              );
            })}
          </div>
          <p>
            {name} ·{" "}
            {data.items.length
              ? t(
                  "Controlla la differenza prima di decidere.",
                  "Check the difference before deciding.",
                )
              : empty}
          </p>
          <button
            className={r.action}
            onClick={() =>
              visit(
                data.items.length
                  ? "items"
                  : member
                    ? "passport"
                    : data.active.length
                      ? "sources"
                      : "areas",
              )
            }
          >
            {data.items.length
              ? t("Mossa della settimana", "This week’s move") + " · " + label(data.items[0].area)
              : member
                ? t("Vedi copertura", "View coverage")
                : data.active.length
                  ? views.sources
                  : views.areas}
          </button>
          {mode.investor && (
            <p>
              {t(
                "Oggi · Un indice da 100 a 98 segna −2%. Esempio, nessuna quotazione reale.",
                "Today · An index moving from 100 to 98 is down 2%. Sample, no live prices.",
              )}
            </p>
          )}
          <div className={r.rows}>
            {!member && (
              <button onClick={() => visit("sources")}>
                {views.sources}
                <span>
                  {data.covered.length} / {data.active.length}
                </span>
              </button>
            )}
            <button onClick={() => visit("items")}>
              {views.items}
              <span>{data.items.length}</span>
            </button>
            {!member && (
              <button onClick={() => visit("areas")}>
                {views.areas}
                <span>
                  {s.area.length} / {topics.length}
                </span>
              </button>
            )}
            <button onClick={() => visit("passport")}>Passport</button>
            {!member && (
              <button onClick={() => visit("intro")}>
                {t("Rivedi l’introduzione", "Replay introduction")}
              </button>
            )}
            {!mode.full && (
              <button aria-pressed={s.full} onClick={() => set({ ...s, full: !s.full })}>
                {full ? t("Vista semplice", "Simple view") : t("Vista completa", "Full view")}
              </button>
            )}
          </div>
          {full && (
            <div className={r.rows}>
              {data.active.map((i) => (
                <button key={i} onClick={() => visit("passport")}>
                  {label(i)}
                  <span>
                    {data.covered.includes(i)
                      ? t("Coperta", "Covered")
                      : t("Da verificare", "Missing")}
                  </span>
                </button>
              ))}
            </div>
          )}
        </>
      )}
      {(panel === "amount" || panel === "items") && (
        <>
          <p>
            {t(
              "Esempi mensili senza costi iniziali. Differenza × 12, solo se le condizioni restano uguali. Nessun risparmio realizzato.",
              "Monthly examples with no setup fees. Difference × 12 if terms stay unchanged. No realised savings.",
            )}
          </p>
          {!data.items.length && <p>{empty}</p>}
          {data.items.map((item) => (
            <article key={item.key}>
              <h3>{label(item.area)}</h3>
              <p>
                ({amount(item.baseline)} − {amount(item.alternative)}) × 12 = {amount(item.annual)}
              </p>
              <button onClick={() => set({ ...s, dismissed: [...s.dismissed, item.key] })}>
                {t("Ignora e monitora", "Dismiss and monitor")}
              </button>
            </article>
          ))}
          <strong>
            {t("Totale", "Total")} · {amount(data.annual)}
          </strong>
          {s.dismissed.some((k) => k.startsWith(scope + "-")) && (
            <button
              onClick={() =>
                set({ ...s, dismissed: s.dismissed.filter((k) => !k.startsWith(scope + "-")) })
              }
            >
              {t("Ripristina", "Restore dismissed")}
            </button>
          )}
        </>
      )}
      {panel === "intro" && (
        <>
          <span>
            {step + 1} / {steps.length}
          </span>
          <article>
            <h3>{steps[step][it ? 0 : 1]}</h3>
            <p>{steps[step][it ? 2 : 3]}</p>
          </article>
          <button
            className={r.action}
            onClick={() => (step === steps.length - 1 ? visit("setup") : advance(step + 1))}
          >
            {t("Continua", "Continue")}
          </button>
          {step > 0 && (
            <button onClick={() => advance(step - 1)}>{t("Precedente", "Previous")}</button>
          )}
          <button onClick={() => visit("setup")}>{t("Salta", "Skip intro")}</button>
        </>
      )}
      {panel === "setup" && (
        <>
          <h3>{t("Dove vivi?", "Living arrangement")}</h3>
          <div className={r.switches}>
            {(["rent", "own", "other"] as const).map((id, i) => (
              <button
                key={id}
                aria-pressed={draft.home === id}
                onClick={() => edit(configure(draft, { home: id }))}
              >
                {[t("Affitto", "Rent"), t("Proprietà", "Own"), t("Altro", "Other")][i]}
              </button>
            ))}
          </div>
          <h3>{t("Hai un veicolo?", "Do you own a vehicle?")}</h3>
          <div className={r.switches}>
            {[true, false].map((v) => (
              <button
                key={String(v)}
                aria-pressed={draft.car === v}
                onClick={() => edit(configure(draft, { car: v }))}
              >
                {v ? t("Sì", "Yes") : t("No", "No")}
              </button>
            ))}
          </div>
          {options}
          {!draft.area.length && (
            <p role="alert">{t("Scegli almeno un’area.", "Choose at least one area.")}</p>
          )}
          <button
            className={r.action}
            disabled={!draft.area.length}
            onClick={() => {
              set(draft);
              visit("main");
            }}
          >
            {t("Attiva", "Activate")} · {draft.area.length}
          </button>
          <button onClick={() => visit("intro")}>{t("Ricomincia", "Start over")}</button>
        </>
      )}
      {panel === "areas" && (
        <>
          {options}
          <button onClick={() => set({ ...s, area: [] })}>{t("Pausa tutto", "Pause all")}</button>
          <button onClick={() => visit("intro")}>{views.setup}</button>
        </>
      )}
      {panel === "sources" && (
        <>
          <p>
            {t("Solo esempi. Non colleghiamo conti.", "Sample records only. No account is linked.")}
          </p>
          {mode.limited ? (
            <p>{t("Collegamenti non disponibili", "Connections unavailable")}</p>
          ) : (
            <div className={r.rows}>
              {data.active.map((i) => (
                <button
                  key={i}
                  disabled={
                    !!((mode.connected && [5, 7].includes(i)) || (mode.opportunity && i === 0))
                  }
                  aria-pressed={data.covered.includes(i)}
                  onClick={() => set({ ...s, sources: toggle(s.sources, i) })}
                >
                  {label(i)} · {topics[i][it ? 2 : 3]}
                  <span>
                    {data.covered.includes(i) ? t("Rimuovi", "Remove") : t("Aggiungi", "Add")}
                  </span>
                </button>
              ))}
            </div>
          )}
          <button onClick={() => visit("areas")}>{views.areas}</button>
        </>
      )}
      {panel === "passport" && (
        <>
          {!member && (
            <article>
              <h3>{t("Lezioni completate", "Completed lessons")}</h3>
              <strong>{lessons}</strong>
            </article>
          )}
          <p>
            {t("Copertura simulata", "Sample coverage")} · {data.covered.length} /{" "}
            {data.active.length}
          </p>
          {data.active.map((i) => (
            <p key={i}>
              {label(i)} ·{" "}
              {data.covered.includes(i)
                ? t("Esempio disponibile", "Sample available")
                : t("Manca ", "Missing ") + topics[i][it ? 2 : 3]}
            </p>
          ))}
          <button onClick={() => visit(member ? "members" : "sources")}>
            {member ? views.members : views.sources}
          </button>
        </>
      )}
      {panel === "members" && member && (
        <>
          <p>
            {labels[scope]} ·{" "}
            {t("Persona fittizia. Nessun invito reale.", "Fictional member. No real invitation.")}
          </p>
          <article>
            <h3>{t("Cosa vedono gli altri", "What others see")}</h3>
            <p>{member.fields.map(label).join(", ") || t("Nessun dato", "Nothing shared")}</p>
            <p>
              {t(
                "Solo differenze di costo per le aree approvate. Nessun saldo o progresso.",
                "Only sample costs for approved areas. No balances or learning progress.",
              )}
            </p>
          </article>
          {member.stage === "pending" ? (
            <>
              <p>{t("In attesa", "Pending")}</p>
              <button className={r.action} onClick={() => sharing("accepted", [0])}>
                {t("Accetta solo bollette", "Accept bills only")}
              </button>
              <button onClick={() => sharing("declined")}>{t("Rifiuta", "Decline")}</button>
            </>
          ) : member.stage === "accepted" ? (
            <>
              {[0, 6].map((i) => (
                <button
                  key={i}
                  aria-pressed={member.fields.includes(i)}
                  onClick={() => sharing("accepted", toggle(member.fields, i))}
                >
                  {label(i)} ·{" "}
                  {member.fields.includes(i) ? t("Revoca", "Revoke") : t("Consenti", "Allow")}
                </button>
              ))}
              <button onClick={() => sharing("removed")}>
                {t("Rimuovi persona", "Remove member")}
              </button>
              <button onClick={() => sharing("left")}>{t("Esci", "Leave")}</button>
            </>
          ) : member.stage === "preview" ? (
            <>
              <p>
                {t(
                  "Invita Giulia a condividere le bollette di esempio?",
                  "Invite Asha to share sample bill costs?",
                )}
              </p>
              <button className={r.action} onClick={() => sharing("pending")}>
                {t("Simula invito", "Simulate invite")}
              </button>
              <button onClick={() => sharing("new")}>{t("Annulla", "Cancel")}</button>
            </>
          ) : (
            <>
              <p role="status">
                {member.stage === "declined"
                  ? t("Invito rifiutato", "Declined")
                  : member.stage === "removed"
                    ? t("Persona rimossa", "Removed")
                    : member.stage === "left"
                      ? t("Hai lasciato il gruppo", "You left")
                      : ""}
              </p>
              <button className={r.action} onClick={() => sharing("preview")}>
                {t("Anteprima invito", "Preview invite")}
              </button>
            </>
          )}
        </>
      )}
    </section>
  );
}

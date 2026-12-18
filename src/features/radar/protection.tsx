"use client";
import { useState } from "react";
import type { LabMarket } from "@/lib/lab/scenario";
import { after } from "./feed-model";
import { money } from "./model";
import { parseAmount } from "./wallet-model";
import {
  bills,
  covers,
  products,
  change,
  compare,
  events,
  sampleBill,
  policy,
  equivalent,
  verified,
  dates,
  cadence,
  status,
  type Product,
  type Bill,
  type Folder,
  type Document,
  type Terms,
  type Action,
} from "./protection-model";
import a from "./automations.module.css";

export type Desk = {
  areas: number[];
  market: LabMarket;
  day: string;
  folder: Folder;
  save: (f: Folder) => void;
};
function words({ market: m }: Desk) {
  const it = m === "it";
  return {
    it,
    l: it ? 0 : 1,
    t: (x: string, y: string) => (it ? x : y),
    fmt: (n: number) => money(m, n),
    price: (n: number) =>
      new Intl.NumberFormat(it ? "it-IT" : "en-IN", {
        style: "currency",
        currency: it ? "EUR" : "INR",
        minimumFractionDigits: 3,
        maximumFractionDigits: 3,
      }).format(n / 1000),
  };
}
function Verify({
  desk,
  id,
  doc,
  commit,
  cancel,
}: {
  desk: Desk;
  id: Product;
  doc?: Document;
  commit: (patch: Partial<Document>) => void;
  cancel: () => void;
}) {
  const { t, it, fmt } = words(desk),
    d = desk.day;
  const b = doc?.bill ?? sampleBill(id < 4 ? id : 0, desk.market, d);
  const term = doc?.terms ?? policy(id >= 4 ? id : 4, desk.market, d);
  const [bad, report] = useState(false);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        const read = (k: string) => String(data.get(k));
        if (id >= 4) {
          const premium = parseAmount(read("premium"));
          if (!premium || premium > 100000000) {
            report(true);
            return;
          }
          commit({ terms: { ...term, premium } });
          return;
        }
        const rate = read("rate").replace(",", ".");
        const draft = {
          provider: read("provider"),
          start: read("start"),
          end: read("end"),
          units: Number(read("units")),
          rate: /^\d+(\.\d{1,3})?$/.test(rate) ? Math.round(Number(rate) * 1000) : 0,
          fixed: parseAmount(read("fixed")) ?? -1,
          tax: parseAmount(read("tax")) ?? -1,
        };
        if (!verified(draft, d)) {
          report(true);
          return;
        }
        commit({ bill: draft });
      }}
    >
      <strong>{t("Verifica il documento di esempio", "Review sample document")}</strong>
      {id < 4 ? (
        <>
          <label>
            {t("Fornitore", "Provider")}
            <select name="provider" defaultValue={b.provider}>
              <option>{it ? "Sole Demo" : "Pipal Demo"}</option>
              <option>Nova Demo</option>
            </select>
          </label>
          <label>
            {t("Dal", "Period start")}
            <input type="date" name="start" defaultValue={b.start} required max={d} />
          </label>
          <label>
            {t("Al", "Period end")}
            <input type="date" name="end" defaultValue={b.end} required max={d} />
          </label>
          <label>
            {t("Consumo", "Usage")} · {products[id][2]}
            <input
              name="units"
              type="number"
              defaultValue={b.units}
              required
              min={0}
              max={1000000}
            />
          </label>
          {(["rate", "fixed", "tax"] as const).map((field, i) => (
            <label key={field}>
              {
                [
                  t("Prezzo unitario", "Unit price"),
                  t("Costi fissi del periodo", "Period fixed fees"),
                  t("Imposte del periodo", "Period taxes"),
                ][i]
              }{" "}
              · {it ? "€" : "₹"}
              <input
                name={field}
                inputMode="decimal"
                defaultValue={b[field] / (i === 0 ? 1000 : 100)}
                required
              />
            </label>
          ))}
        </>
      ) : (
        <>
          <label>
            {t("Premio annuale €", "Annual premium ₹")}
            <input name="premium" defaultValue={term.premium / 100} inputMode="decimal" required />
          </label>
          <p>
            {term.start} → {term.end} · {t("Capitale", "Insured sum")} {fmt(term.sum)}
          </p>
        </>
      )}
      {bad && (
        <p role="alert">
          {t(
            "Controlla importi e periodo (1–366 giorni).",
            "Check amounts and period (1–366 days).",
          )}
        </p>
      )}
      <button className={a.primary}>{t("Conferma esempio", "Confirm sample")}</button>
      <button type="button" onClick={cancel}>
        {t("Annulla", "Cancel")}
      </button>
    </form>
  );
}
function TermsList({ desk, item }: { desk: Desk; item: Terms }) {
  const { t, fmt } = words(desk);
  return (
    <p>
      {t("Premio", "Premium")} {fmt(item.premium)} · {t("Franchigia", "Deductible")}{" "}
      {item.excess === null ? "—" : fmt(item.excess)} · {t("Esclusione", "Exclusion")}{" "}
      {item.exclusion === "sport"
        ? t("sport estremi", "extreme sports")
        : t("dolo", "intentional damage")}{" "}
      · {t("Capitale", "Insured sum")} {fmt(item.sum)} · {item.start} → {item.end} ·{" "}
      {t("Massimo sinistri", "Claim limit")} {item.limit}
    </p>
  );
}
function Compare({
  desk,
  doc,
  act,
  close,
}: {
  desk: Desk;
  doc: Document;
  act: (v: Action, p?: Partial<Document>) => void;
  close: () => void;
}) {
  const { it, t, fmt, price } = words(desk);
  const [choice, pick] = useState(0),
    [charge, fee] = useState("0"),
    [booking, set] = useState(false);
  const b = doc.bill,
    term = doc.terms;
  const options = b
    ? [
        t("Offerta scontata", "Discount offer"),
        t("Uguale", "Same rate"),
        t("Più cara", "Higher rate"),
        t("Tariffa mancante", "Missing rate"),
        t("Dati scaduti", "Stale data"),
      ]
    : [
        t("Stesse condizioni", "Matching terms"),
        t("Franchigia maggiore", "Higher deductible"),
        t("Franchigia ignota", "Unknown deductible"),
      ];
  const rate = b
    ? [
        it && doc.id === 0 && b.rate === 142 ? 109 : Math.max(1, Math.round(b.rate * 0.8)),
        b.rate,
        b.rate + 100,
        null,
        null,
      ][choice]
    : null;
  const cost = parseAmount(charge);
  const match = b && cost !== null ? compare(b, desk.day, rate, b.fixed, cost) : null;
  const quote = term
    ? {
        ...term,
        premium: Math.round(term.premium * 0.9),
        excess: choice === 2 ? null : choice === 1 ? term.excess! * 2 : term.excess,
      }
    : null;
  const comparable = term && quote && equivalent(term, quote) && term.end >= desk.day;
  const difference = match?.saving ?? (comparable ? term!.premium - quote!.premium : undefined);
  const proposal = { difference, comparison: options[choice] + (b ? " · " + fmt(cost ?? 0) : "") };
  return (
    <>
      <label>
        {t("Offerta simulata", "Sample offer")}
        <select disabled={booking} value={choice} onChange={(e) => pick(Number(e.target.value))}>
          {options.map((v, i) => (
            <option key={v} value={i}>
              {v}
            </option>
          ))}
        </select>
      </label>
      {b && (
        <>
          <label>
            {t("Costo iniziale €", "Upfront fee ₹")}
            <input
              disabled={booking}
              inputMode="decimal"
              value={charge}
              onChange={(e) => fee(e.target.value)}
            />
          </label>
          {match && rate !== null ? (
            <div>
              <p>
                {price(b.rate)} → {price(rate)} / {products[doc.id][2]}
              </p>
              <p>
                {match.units} {products[doc.id][2]} · {t("Stima su 365 giorni", "365-day estimate")}
              </p>
              <p>
                {t("Totale attuale", "Current all-in")} · {fmt(match.base)}
                <br />
                {t("Anno 1", "Year one")} · {fmt(match.year)}
                <br />
                {t("Anno 2", "Year two")} · {fmt(match.second)}
              </p>
              <p>
                {t(
                  "Stessi costi fissi e imposte per giorno. Dopo 12 mesi torna il prezzo di partenza.",
                  "Same fixed fees and taxes per day. Original rate returns after 12 months.",
                )}
              </p>
              <p>
                {t("Recupero costo iniziale", "Payback")} ·{" "}
                {match.payback !== null && match.payback <= 12
                  ? match.payback + t(" mesi", " months")
                  : t("Non raggiunto", "Not reached")}
              </p>
            </div>
          ) : (
            <p role="alert">
              {choice === 3
                ? t("Manca il prezzo unitario.", "Unit price missing.")
                : choice === 4 || dates(b.end, desk.day) > 90
                  ? t("Dati scaduti. Aggiorna il documento.", "Stale data. Update the sample.")
                  : t("Controlla il costo iniziale.", "Check the upfront fee.")}
            </p>
          )}
        </>
      )}
      {term && quote && (
        <>
          <strong>{t("Preventivo alternativo", "Alternative quote")}</strong>
          <TermsList desk={desk} item={quote} />
          <p>
            {comparable
              ? t("Condizioni di esempio equivalenti", "Sample terms match")
              : t(
                  "Coperture non confrontabili. Verifica durata e franchigia.",
                  "Coverage not comparable. Check period and deductible.",
                )}
          </p>
        </>
      )}
      {difference !== undefined && (
        <p data-difference="">
          {difference > 0
            ? t("Risparmio potenziale", "Potential saving")
            : difference === 0
              ? t("Nessuna differenza", "No difference")
              : t("Costo maggiore", "Extra cost")}{" "}
          · {fmt(Math.abs(difference))}
        </p>
      )}
      {booking ? (
        <>
          <p>
            {t(
              "Solo simulazione, nessun contatto. Domani alle 10:00 locali.",
              "Simulation only, no contact. Tomorrow at 10:00 local time.",
            )}
          </p>
          <button
            onClick={() => act("requested", { ...proposal, appointment: after(desk.day, 1) })}
          >
            {t("Conferma simulazione", "Confirm simulation")}
          </button>
          <button onClick={() => set(false)}>{t("Indietro", "Back")}</button>
        </>
      ) : (
        <>
          <button
            className={a.primary}
            disabled={difference === undefined}
            onClick={() => act("saved", proposal)}
          >
            {t("Salva confronto", "Save comparison")}
          </button>
          <button onClick={() => set(true)}>
            {t("Richiamata esperto demo", "Sample expert callback")}
          </button>
          <button onClick={() => act("declined")}>{t("Rifiuta", "Decline")}</button>
          <button onClick={close}>{t("Non ora", "Not now")}</button>
        </>
      )}
    </>
  );
}
function FileView({ desk, id }: { desk: Desk; id: Product }) {
  const { market, day, folder, save } = desk;
  const { it, t, l, fmt, price } = words(desk);
  const doc = folder.docs[id],
    b = doc?.bill,
    term = doc?.terms;
  const [step, view] = useState<"info" | "verify" | "compare">("info");
  const [note, tell] = useState("");
  const act = (action: Action, patch?: Partial<Document>) => {
    save(change(folder, id, action, day, patch));
    view("info");
    tell(events[action][l]);
  };
  const unit = products[id][2];
  const days = term ? dates(day, term.end) : 0;
  const monitored = desk.areas.includes(id < 4 ? 0 : 2);
  return (
    <>
      <strong>{products[id][l]}</strong>
      {id < 4 ? (
        <details>
          <summary>{t("Come funziona", "How it works")}</summary>
          <p>
            {t(
              "Usiamo solo i dati della bolletta di esempio. Stima annuale = (consumo × prezzo + costi fissi + imposte) × 365 / giorni, più costo iniziale una volta.",
              "Only the sample bill supplies usage. Annual estimate = (usage × rate + fixed fees + taxes) × 365 / days plus the upfront fee once.",
            )}
          </p>
        </details>
      ) : (
        <>
          <p>
            {
              [
                t(
                  "Confronta danni a terzi e danni al veicolo.",
                  "Distinguish third-party damage from damage to your own vehicle.",
                ),
                t("Controlla edificio e contenuto.", "Check structure and contents separately."),
                t(
                  "Verifica persone coperte e massimali.",
                  "Check covered people and liability limits.",
                ),
                t("Verifica beneficiari e durata.", "Check beneficiaries and policy term."),
              ][id - 4]
            }
          </p>
          {id === 4 && (
            <small>
              {it
                ? "Esempio da 520 € distinto dal movimento di 486 € del portafoglio. Non sommare."
                : "Separate sample from the ₹12,000 wallet entry. Do not add the two."}
            </small>
          )}
        </>
      )}
      {step === "verify" ? (
        <Verify
          desk={desk}
          id={id}
          doc={doc}
          commit={(patch) => act(doc ? "edited" : "added", patch)}
          cancel={() => view("info")}
        />
      ) : (
        <>
          {doc && (
            <>
              {b && (
                <>
                  <p>
                    {b.provider} · {b.start} → {b.end}
                  </p>
                  <p>
                    {b.units} {unit} · {price(b.rate)}/{unit} · {t("Fissi", "Fixed")} {fmt(b.fixed)}{" "}
                    · {t("Imposte", "Tax")} {fmt(b.tax)}
                  </p>
                  <p>
                    {t("Consumo medio", "Average use")} ·{" "}
                    {(b.units / (dates(b.start, b.end) + 1)).toFixed(2)} {unit}/{t("giorno", "day")}
                  </p>
                </>
              )}
              {term && (
                <>
                  <TermsList desk={desk} item={term} />
                  <p>
                    {days >= 0
                      ? days + t(" giorni al rinnovo", " days to renewal")
                      : t("Scaduta", "Expired")}
                  </p>
                  <details>
                    <summary>{t("Cosa non è coperto?", "What is excluded?")}</summary>
                    <p>
                      {term.exclusion === "sport"
                        ? t("Sport estremi.", "Extreme sports.")
                        : t("Danni intenzionali.", "Intentional damage.")}{" "}
                      {t("Altri rischi non verificati.", "Other risks are unverified.")}
                    </p>
                  </details>
                </>
              )}
              {step === "compare" ? (
                <Compare desk={desk} doc={doc} act={act} close={() => view("info")} />
              ) : (
                <>
                  <strong>{status(doc, market, day)}</strong>
                  {doc.comparison && <small>{doc.comparison}</small>}
                  {doc.appointment ? (
                    <>
                      <button onClick={() => act("cancelled")}>
                        {t("Annulla richiamata", "Cancel callback")}
                      </button>
                      <button onClick={() => act("finished")}>
                        {t("Simula esito", "Simulate outcome")}
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        className={a.primary}
                        onClick={() => {
                          view("compare");
                          tell("");
                        }}
                      >
                        {t("Confronta", "Compare")}
                      </button>
                      <button
                        onClick={() => {
                          view("verify");
                          tell("");
                        }}
                      >
                        {t("Modifica", "Edit")}
                      </button>
                      <button
                        disabled={!doc.linked && !monitored}
                        aria-pressed={doc.linked}
                        onClick={() => act(doc.linked ? "unlinked" : "linked")}
                      >
                        {doc.linked
                          ? t("Scollega dal Radar", "Unlink from Radar")
                          : t("Collega al Radar", "Link to Radar")}
                      </button>
                      {!monitored && (
                        <p>{t("Area disattivata nel Radar.", "Area disabled in Radar.")}</p>
                      )}
                      {doc.linked && monitored && (
                        <p>
                          {t("Controllo ogni", "Review every")} {cadence} {t("giorni", "days")} ·{" "}
                          {after(
                            doc.date,
                            (Math.floor(dates(doc.date, day) / cadence) + 1) * cadence,
                          )}
                        </p>
                      )}
                      {term && days >= 0 && (
                        <button
                          aria-pressed={doc.reminder}
                          onClick={() => act(doc.reminder ? "off" : "reminder")}
                        >
                          {t("Promemoria rinnovo", "Renewal reminder")}
                        </button>
                      )}
                    </>
                  )}
                  <button onClick={() => act("removed")}>
                    {t("Rimuovi documento", "Remove document")}
                  </button>
                </>
              )}
            </>
          )}
          {step === "info" && (
            <button
              onClick={() => {
                if (doc) {
                  tell(t("Documento già presente", "Already imported"));
                  return;
                }
                tell("");
                view("verify");
              }}
            >
              {id < 4
                ? t("Carica bolletta demo", "Upload sample bill")
                : t("Carica polizza demo", "Upload sample policy")}
            </button>
          )}
        </>
      )}
      {note && <p role="status">{note}</p>}
    </>
  );
}
export function Protection({
  desk,
  insurance,
  selected,
  onSelect,
}: {
  desk: Desk;
  insurance: boolean;
  selected: Product;
  onSelect: (id: Product) => void;
}) {
  const { t, l } = words(desk);
  const [check, toggle] = useState(false);
  const ids = insurance ? covers : bills;
  const id = ids.includes(selected) ? selected : ids[0];
  return (
    <section className={a.space} data-protection="">
      <strong>
        {insurance ? t("Le mie polizze", "My policies") : t("Consumi", "Usage monitor")} ·{" "}
        {ids.filter((i) => desk.folder.docs[i]).length}/4
      </strong>
      <small>
        {t(
          "Documenti demo indipendenti, fino al ricaricamento",
          "Separate sample documents, cleared on reload",
        )}
      </small>
      <div className={a.tiles}>
        {ids.map((i) => (
          <button key={i} aria-pressed={i === id} onClick={() => onSelect(i)}>
            {products[i][l]}
            {desk.folder.docs[i] ? " · 1" : ""}
          </button>
        ))}
      </div>
      {insurance && (
        <>
          <button aria-pressed={check} onClick={() => toggle(!check)}>
            {t("Check-up protezione", "Protection check-up")}
          </button>
          {check &&
            ids.map((i) => (
              <p key={i}>
                {products[i][l]} ·{" "}
                {desk.folder.docs[i]?.terms
                  ? t("Controlla validità ed esclusioni", "Review validity and exclusions")
                  : t("Copertura ignota", "Coverage unknown")}
              </p>
            ))}
        </>
      )}
      <FileView key={id} desk={desk} id={id} />
      <Receipts desk={desk} />
    </section>
  );
}
export function Receipts({ desk }: { desk: Desk }) {
  const { l, t } = words(desk);
  return (
    <details>
      <summary>
        {t("Ricevute", "Receipts")} · {desk.folder.receipts.length}
      </summary>
      {desk.folder.receipts.map((r, i) => (
        <p key={i}>
          {r.day} · {products[r.id][l]} · {events[r.action][l]}
        </p>
      ))}
    </details>
  );
}
export function SharedCases({ desk, open }: { desk: Desk; open: (id: Product) => void }) {
  const docs = Object.values(desk.folder.docs).filter(
    (d) => d.linked && desk.areas.includes(d.bill ? 0 : 2),
  );
  if (!docs.length) return null;
  return (
    <section data-linked="" className={a.space}>
      {docs.map((d) => (
        <button key={d.id} onClick={() => open(d.id)}>
          {status(d, desk.market, desk.day)}
        </button>
      ))}
    </section>
  );
}

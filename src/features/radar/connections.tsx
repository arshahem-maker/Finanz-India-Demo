"use client";
import { useEffect, useRef, useState } from "react";
import type { LabMarket } from "@/lib/lab/scenario";
import {
  changeLink,
  collect,
  coverage,
  currency,
  fixture,
  funnelAreas,
  isReady,
  normalize,
  providerPage,
  reviewFile,
  sourceLabels,
  targets,
  type Entry,
  type Link,
  type Links,
  type Status,
  type Target,
} from "./records";
import { topics } from "./scopes";
import { money } from "./model";
import r from "./scope.module.css";
const states: Record<Status, [string, string]> = {
  ready: ["Pronto", "Ready"],
  partial: ["Incompleto", "Partial"],
  failed: ["Errore", "Failed"],
  expired: ["Scaduto", "Expired"],
  stale: ["Da aggiornare", "Stale"],
  revoked: ["Revocato", "Revoked"],
  disconnected: ["Scollegato", "Disconnected"],
};
type Step = "list" | "explain" | "consent" | "connecting" | "importing" | "review";
type Trial = "normal" | "partial" | "failed" | "expired" | "duplicate";
export function Connections({
  market: m,
  links,
  update,
  limited,
}: {
  market: LabMarket;
  links: Links;
  update: (links: Links) => void;
  limited?: boolean;
}) {
  const it = m === "it",
    t = (a: string, b: string) => (it ? a : b);
  const [target, pick] = useState<Target>("bank"),
    [step, go] = useState<Step>("list");
  const [trial, simulate] = useState<Trial>("normal");
  const [rows, edit] = useState<Entry[]>([]),
    [warning, warn] = useState(false);
  const [manual, setManual] = useState("");
  const ticket = useRef(0);
  const link = links[target];
  const title = (k: Target) => sourceLabels[k][it ? 0 : 1];
  const next = targets.find((k) => !isReady(links[k]));
  const revision = (link?.revision ?? 0) + 1;
  const areas = coverage(collect(links));
  const label = (k: Status) => states[k][it ? 0 : 1];
  function reset() {
    ticket.current++;
    edit([]);
    go("list");
    warn(false);
    setManual("");
    simulate("normal");
  }
  function commit(status: Status, records: Entry[] = []) {
    const payload: Link = { status, revision, records };
    const changed = changeLink(links, target, payload);
    update(trial === "duplicate" ? changeLink(changed, target, payload) : changed);
    reset();
  }
  function review(items: Entry[]) {
    ticket.current++;
    edit(items);
    setManual(String(items[0].minor / 100));
    go("review");
    warn(false);
  }
  useEffect(
    () => () => {
      ticket.current++;
    },
    [],
  );
  useEffect(() => {
    if (step !== "connecting" && step !== "importing") return;
    const timer = setTimeout(() => {
      if (step === "connecting") {
        go("importing");
        return;
      }
      if (trial === "failed" || trial === "expired" || trial === "partial") {
        update(changeLink(links, target, { status: trial, revision, records: [] }));
        go("list");
        simulate("normal");
        return;
      }
      const result: Entry[] = [];
      let offset: number | null = 0;
      while (offset !== null) {
        const page = providerPage(m, target, revision, offset);
        result.push(...page.rows);
        offset = page.next;
      }
      edit(result);
      setManual(String(result[0].minor / 100));
      go("review");
    }, 350);
    return () => clearTimeout(timer);
  }, [step, trial, links, m, target, revision, update]);
  function confirm() {
    try {
      if (!/^-?\d{1,9}([.]\d{1,2})?$/.test(manual)) throw Error();
      const [major, fraction = ""] = manual.split(".");
      const minor =
        (Math.abs(Number(major)) * 100 + Number(fraction.padEnd(2, "0"))) *
        (manual.startsWith("-") ? -1 : 1);
      const clean = rows.map(({ source, revision: version, ...row }, i) => {
        if (source !== target || version !== revision) throw Error();
        return i === 0 ? { ...row, minor } : row;
      });
      commit("ready", normalize(clean, m, target, revision));
    } catch {
      warn(true);
    }
  }
  if (limited) return <p>{t("Collegamenti non disponibili", "Connections unavailable")}</p>;
  if (step === "list")
    return (
      <>
        <strong role="status">
          {targets.filter((k) => isReady(links[k])).length} / {targets.length}
        </strong>
        {next && (
          <p>
            {t("Prossimo", "Next")} · {title(next)}
          </p>
        )}
        <p>{t("Solo esempi. Nessun movimento reale.", "Read-only sample data. No money moves.")}</p>
        <div className={r.rows}>
          {targets.map((k) => (
            <button
              key={k}
              onClick={() => {
                pick(k);
                go("explain");
              }}
            >
              {title(k)}
              <span>{links[k] ? label(links[k].status) : t("Aggiungi", "Add")}</span>
            </button>
          ))}
        </div>
        {targets.some((k) => links[k]?.status === "partial") && (
          <p role="alert">
            {t(
              "Importazione incompleta. Manca l’importo. Riprova.",
              "Partial import. Missing amount. Retry to include this source.",
            )}
          </p>
        )}
        <h3>{t("Dati per le verifiche", "Evidence by check")}</h3>
        {funnelAreas.map((i) => (
          <p key={i}>
            {topics[i][it ? 0 : 1]} ·{" "}
            {areas.includes(i)
              ? t("Disponibile", "Available")
              : t("Manca ", "Missing ") + topics[i][it ? 2 : 3]}
          </p>
        ))}
        <p>
          {t(
            "WhatsApp è un permesso separato. Nessun messaggio.",
            "WhatsApp is a separate permission. No messages are sent.",
          )}
        </p>
      </>
    );
  return (
    <>
      <h3>{title(target)}</h3>
      <p>{sourceLabels[target][it ? 2 : 3]}</p>
      <p>
        {t(
          "I dati restano in memoria fino al ricaricamento. Scollegando la fonte rimuovi i dati e i relativi avvisi. Le copie di altre fonti restano separate.",
          "Records stay in memory until reload. Disconnect removes this source and its alerts. Other sources keep their own copies.",
        )}
      </p>
      {step === "explain" && (
        <>
          {link && (
            <p>
              {label(link.status)} · v{link.revision}
            </p>
          )}
          {link?.status === "ready" && (
            <>
              <button onClick={() => commit("revoked")}>
                {t("Revoca accesso", "Revoke access")}
              </button>
              <button onClick={() => commit("stale")}>
                {t("Simula dati obsoleti", "Simulate stale data")}
              </button>
            </>
          )}
          {link && link.status !== "disconnected" && (
            <button onClick={() => commit("disconnected")}>{t("Scollega", "Disconnect")}</button>
          )}
          <button className={r.action} onClick={() => go("consent")}>
            {link ? t("Riprova", "Retry") : t("Continua", "Continue")}
          </button>
        </>
      )}
      {step === "consent" && (
        <>
          <p>
            {t(
              "Autorizzi la lettura di un esempio per questa verifica? Usa solo dati inventati.",
              "Allow this check to read an example? Use fictional data only.",
            )}
          </p>
          <label>
            {t("Simula", "Simulate")}{" "}
            <select
              className={r.select}
              value={trial}
              onChange={(e) => simulate(e.target.value as Trial)}
            >
              <option value="normal">{t("Importazione", "Import")}</option>
              <option value="duplicate">{t("Risposta duplicata", "Duplicate response")}</option>
              {(["partial", "failed", "expired"] as const).map((k) => (
                <option key={k} value={k}>
                  {label(k)}
                </option>
              ))}
            </select>
          </label>
          <button
            className={r.action}
            onClick={() => {
              ticket.current++;
              warn(false);
              go("connecting");
            }}
          >
            {t("Autorizza esempio", "Allow sample")}
          </button>
          <button
            onClick={() => {
              review(fixture(m, target, revision).slice(0, 1));
              setManual("");
            }}
          >
            {t("Inserisci importo di esempio", "Enter sample amount")}
          </button>
          <details>
            <summary>{t("Importa JSON di esempio", "Import sample JSON")}</summary>
            <p>{t("Massimo 32 KiB. Formato", "32 KiB maximum. Format")}</p>
            <pre className={r.format}>
              {JSON.stringify(
                fixture(m, target, revision).slice(0, 1),
                [
                  "id",
                  "kind",
                  "date",
                  "merchant",
                  "minor",
                  "currency",
                  "account",
                  "related",
                  "frequency",
                  "next",
                  "units",
                ],
                2,
              )}
            </pre>
            <input
              className={r.file}
              aria-label={t("File JSON", "JSON file")}
              type="file"
              accept=".json,application/json"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const request = ++ticket.current;
                try {
                  const items = await reviewFile(file, m, target, revision);
                  if (ticket.current === request) review(items);
                } catch {
                  if (ticket.current === request) warn(true);
                }
              }}
            />
          </details>
        </>
      )}
      {(step === "connecting" || step === "importing") && (
        <p role="status">
          {step === "connecting"
            ? t("Collegamento…", "Connecting…")
            : t("Importazione…", "Importing…")}
        </p>
      )}
      {step === "review" && (
        <>
          <h3>{t("Verifica prima di confermare", "Review before confirming")}</h3>
          <label>
            {t("Primo importo", "First amount")} · {currency(m)}{" "}
            <input
              className={r.select}
              type="text"
              inputMode="decimal"
              value={manual}
              onChange={(e) => setManual(e.target.value.replace(",", "."))}
            />
          </label>
          {rows.map((entry, i) => (
            <p key={i}>
              {entry.date} · {entry.merchant} ·{" "}
              {i ? money(m, entry.minor) : t("Modifica sopra", "Edit above")}
            </p>
          ))}
          <button className={r.action} onClick={confirm}>
            {t("Conferma", "Confirm import")}
          </button>
        </>
      )}
      {warning && (
        <p role="alert">
          {t(
            "Formato non valido. Usa il modello o inserisci un importo.",
            "Invalid format. Use the template or enter an amount.",
          )}
        </p>
      )}
      <button onClick={reset}>
        {step === "review" ? t("Scarta", "Discard") : t("Non ora", "Not now")}
      </button>
    </>
  );
}

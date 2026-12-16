"use client";
import { useState } from "react";
import { areas, catalog, categories, type SampleCard } from "@/lib/lab/catalog";
import type { LabMarket } from "@/lib/lab/scenario";
import s from "./workbench.module.css";

export function Bank({
  market,
  display,
}: {
  market: LabMarket;
  display: (card: SampleCard) => void;
}) {
  const it = market === "it";
  const [kind, setKind] = useState(-1),
    [area, setArea] = useState(-1);
  const [id, select] = useState<string>("B1");
  const filtered = catalog.filter(
    (c) => (kind === -1 || c.kind === kind) && (area === -1 || c.area === area),
  );
  const current = filtered.find((c) => c.id === id) ?? filtered[0];
  const index = filtered.indexOf(current);
  return (
    <section className={s.bank} aria-label={it ? "Banco consigli" : "Recommendation bank"}>
      <h2>
        {it ? "Catalogo" : "Catalog"} · {filtered.length} / {catalog.length}
      </h2>
      <div className={s.row}>
        {[it ? "Tutti" : "All types", ...categories[market]].map((label, i) => (
          <button key={label} aria-pressed={kind === i - 1} onClick={() => setKind(i - 1)}>
            {label} {i ? catalog.filter((c) => c.kind === i - 1).length : catalog.length}
          </button>
        ))}
      </div>
      <div className={s.row}>
        {[it ? "Tutte" : "All areas", ...areas[market]].map((label, i) => (
          <button key={label} aria-pressed={area === i - 1} onClick={() => setArea(i - 1)}>
            {label}
          </button>
        ))}
      </div>
      {current ? (
        <>
          <h3>
            {current.id} · {current[market]}
          </h3>
          <div className={s.row}>
            <button
              onClick={() => select(filtered[(index + filtered.length - 1) % filtered.length].id)}
            >
              {it ? "Precedente" : "Previous"}
            </button>
            <button onClick={() => display(current)}>
              {it ? "Mostra in home" : "Show on Home"}
            </button>
            <button onClick={() => select(filtered[(index + 1) % filtered.length].id)}>
              {it ? "Successivo" : "Next"}
            </button>
          </div>
          <div className={s.row}>
            {filtered.map((card) => (
              <button key={card.id} aria-pressed={current === card} onClick={() => select(card.id)}>
                {card.id} · {card[market]}
              </button>
            ))}
          </div>
        </>
      ) : (
        <p>{it ? "Nessun esempio. Cambia filtro." : "No matches. Change a filter."}</p>
      )}
    </section>
  );
}

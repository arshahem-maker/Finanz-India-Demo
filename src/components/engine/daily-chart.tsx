"use client";

import { useEffect, useState } from "react";

import { dailyFromLeads, type DailyPoint } from "@/lib/engine-daily";
import { isLocalMode } from "@/lib/lead-client";
import { useAppStore } from "@/lib/store/app-store";
import { useHydrated } from "@/lib/store/use-hydrated";

function label(n: number): string {
  return n < 0 ? "<5" : n.toLocaleString("en-IN");
}

/**
 * Leads per IST day for the last two weeks. Cloud mode reads the aggregate function; local mode builds the
 * same series from the leads on this device. A table sits beside the bars for screen readers.
 *
 * Everything that depends on the clock or the device copy runs only after hydration. Reading them during
 * prerender would make the page render twice.
 */
export function DailyChart() {
  const hydrated = useHydrated();
  if (!hydrated) return <p className="text-sm text-white/70">Loading daily numbers…</p>;
  return <DailySeries />;
}

function DailySeries() {
  const deviceLeads = useAppStore((s) => s.leads);
  const [local] = useState(() => isLocalMode());
  const [points, setPoints] = useState<DailyPoint[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (local) return;
    let active = true;
    fetch("/api/engine/daily")
      .then((res) =>
        res.ok
          ? (res.json() as Promise<DailyPoint[]>)
          : Promise.reject(new Error(String(res.status))),
      )
      .then((data) => {
        if (active) setPoints(data);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [local]);

  if (failed)
    return <p className="text-sm text-white/70">Daily numbers are unavailable right now.</p>;

  const series: DailyPoint[] | null = local
    ? dailyFromLeads(
        Object.values(deviceLeads).map((l) => ({ createdAt: l.createdAt, status: l.status })),
        14,
        new Date(),
      )
    : points;

  if (!series) return <p className="text-sm text-white/70">Loading daily numbers…</p>;

  const max = Math.max(1, ...series.map((p) => Math.max(0, p.leads)));

  return (
    <figure className="space-y-2">
      <figcaption className="text-sm font-semibold text-white/80">
        Leads per day, last 14 days (IST)
      </figcaption>
      <div className="flex h-28 items-end gap-1" aria-hidden="true">
        {series.map((p) => (
          <div
            key={p.day}
            className="flex-1 rounded-t bg-lime-400/80"
            style={{
              height: `${Math.round((Math.max(0, p.leads) / max) * 100)}%`,
              minHeight: p.leads === 0 ? "2px" : undefined,
            }}
          />
        ))}
      </div>
      <table className="sr-only">
        <caption>Leads and activations per day</caption>
        <thead>
          <tr>
            <th scope="col">Day</th>
            <th scope="col">Leads</th>
            <th scope="col">Activated</th>
          </tr>
        </thead>
        <tbody>
          {series.map((p) => (
            <tr key={p.day}>
              <td>{p.day}</td>
              <td>{label(p.leads)}</td>
              <td>{label(p.activated)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-xs text-white/60">Counts under 5 show as &quot;&lt;5&quot;.</p>
    </figure>
  );
}

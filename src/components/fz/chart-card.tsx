"use client";

import { motion, useReducedMotion } from "motion/react";

export type ChartTone = "good" | "bad" | "forest";

const TONE_BG: Record<ChartTone, string> = {
  good: "bg-good",
  bad: "bg-bad",
  forest: "bg-forest",
};
const TONE_STROKE: Record<ChartTone, string> = {
  good: "var(--color-good)",
  bad: "var(--color-bad)",
  forest: "var(--color-forest)",
};

// Number tiles over a hand-drawn SVG line chart (§8.18). Footnote is required: illustrative values need it.
export function ChartCard({
  tiles,
  series,
  footnote,
}: {
  tiles: { value: string; caption: string; tone: ChartTone }[];
  series: { label: string; tone: ChartTone; dashed?: boolean; points: number[] }[];
  footnote: string;
}) {
  const reduced = useReducedMotion();
  const all = series.flatMap((s) => s.points);
  const max = Math.max(...all, 1);
  const min = Math.min(...all, 0);
  const span = max - min || 1;
  const W = 300;
  const H = 150;
  const x = (i: number, n: number) => (n <= 1 ? 0 : (i / (n - 1)) * W);
  const y = (v: number) => H - ((v - min) / span) * H;

  return (
    <figure className="rounded-card bg-surface p-[18px] shadow-soft">
      <div className="mb-4 grid gap-2" style={{ gridTemplateColumns: `repeat(${tiles.length}, minmax(0, 1fr))` }}>
        {tiles.map((t) => (
          <div key={t.caption} className={`rounded-[12px] px-3.5 py-2.5 text-surface ${TONE_BG[t.tone]}`}>
            <p className="font-display text-[26px] leading-7">
              {/* Passion One has no rupee glyph: the ₹ sign is set in Inter (MASTER_PROMPT_V2 §6.1). */}
              {t.value.split("₹").map((part, i) => (
                <span key={i}>
                  {i > 0 ? <span className="font-sans">₹</span> : null}
                  {part}
                </span>
              ))}
            </p>
            <p className="text-[11px] font-bold uppercase tracking-wide">{t.caption}</p>
          </div>
        ))}
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-40 w-full overflow-visible" role="img" aria-label="Illustrative chart">
        <line x1={0} x2={W} y1={H} y2={H} stroke="var(--color-line)" />
        {series.map((s, si) => {
          const d = s.points.map((v, i) => `${i === 0 ? "M" : "L"}${x(i, s.points.length)} ${y(v)}`).join(" ");
          return (
            <motion.path
              key={`${s.label}-${si}`}
              d={d}
              fill="none"
              stroke={TONE_STROKE[s.tone]}
              strokeWidth={3}
              strokeDasharray={s.dashed ? "6 6" : undefined}
              strokeLinecap="round"
              initial={reduced ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.9, delay: si * 0.15, ease: "easeOut" }}
            />
          );
        })}
      </svg>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-ink-2">
        {series.map((s) => (
          <li key={s.label} className="flex items-center gap-1.5">
            <span className={`inline-block h-[3px] w-5 rounded-full ${TONE_BG[s.tone]}`} aria-hidden />
            {s.label}
          </li>
        ))}
      </ul>
      <figcaption className="mt-3 text-[13px] leading-5 text-ink-3">{footnote}</figcaption>
    </figure>
  );
}

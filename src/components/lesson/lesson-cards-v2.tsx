"use client";

import { Callout, ChartCard, EmojiList, Emoji, FzButton } from "@/components/fz";
import { getFact } from "@/content/facts";
import type { LessonCard } from "@/content/schema";
import { lesson1Chart } from "@/lib/lesson1";

type V2Card = Extract<LessonCard, { type: "emojiList" | "stat" | "chart" | "complete" }>;

/**
 * Finanz-style renderers for the Lesson 1 card types (MASTER_PROMPT_V2 §9.6). Titles are Inter, sentence case,
 * led by a 3D emoji. Every chart reads its series and tiles from src/lib/lesson1.ts.
 */
export function V2CardView({ card, isLast, onContinue }: { card: V2Card; isLast: boolean; onContinue: () => void }) {
  const cta = (
    <FzButton className="w-full" onClick={onContinue}>
      {isLast ? "Finish" : "Continue"}
    </FzButton>
  );

  switch (card.type) {
    case "emojiList":
      return (
        <section className="flex flex-1 flex-col gap-5 pt-4">
          <Heading icon={card.icon} title={card.title} />
          <EmojiList items={card.items} />
          {card.callout ? <Callout>{card.callout}</Callout> : null}
          <div className="pt-2">{cta}</div>
        </section>
      );

    case "stat": {
      const fact = getFact(card.sourceId);
      return (
        <section className="flex flex-1 flex-col gap-5 pt-4">
          <Heading icon={card.icon} title={card.title} />
          <Callout variant="fact" source={fact?.source ?? card.sourceId}>
            {card.callout}
          </Callout>
          <p className="text-[17px] leading-7 text-ink-2">{card.body}</p>
          {card.donut ? <Donut share={card.donut.share} label={card.donut.label} /> : null}
          <div className="pt-2">{cta}</div>
        </section>
      );
    }

    case "chart": {
      const chart = lesson1Chart(card.kind);
      return (
        <section className="flex flex-1 flex-col gap-5 pt-4">
          <Heading title={card.title} />
          <p className="text-[17px] leading-7 text-ink-2">{card.body}</p>
          <ChartCard tiles={chart.tiles} series={chart.series} footnote={card.footnote} />
          <div className="pt-2">{cta}</div>
        </section>
      );
    }

    case "complete":
      return (
        <section className="flex flex-1 flex-col items-center gap-5 pt-4 text-center">
          {card.icon ? <Emoji name={card.icon} size={96} /> : null}
          <Heading title={card.title} centred />
          <p className="text-[17px] leading-7 text-ink-2">{card.body}</p>
          {card.callout ? <Callout>{card.callout}</Callout> : null}
          <div className="w-full pt-2">{cta}</div>
        </section>
      );
  }
}

function Heading({ icon, title, centred = false }: { icon?: Parameters<typeof Emoji>[0]["name"]; title: string; centred?: boolean }) {
  return (
    <h1 className={`flex items-center gap-3 text-[28px] font-bold leading-[34px] tracking-[-0.01em] text-ink ${centred ? "justify-center" : ""}`}>
      {icon ? <Emoji name={icon} size={40} /> : null}
      <span>{title}</span>
    </h1>
  );
}

/** A donut showing one share against the rest (Engine card 6 style). */
function Donut({ share, label }: { share: number; label: string }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  const filled = (share / 100) * c;
  return (
    <figure className="flex items-center gap-5">
      <svg viewBox="0 0 140 140" className="size-36 shrink-0 -rotate-90" role="img" aria-label={`${share}% ${label}`}>
        <circle cx="70" cy="70" r={r} fill="none" strokeWidth="18" className="stroke-track" />
        <circle cx="70" cy="70" r={r} fill="none" stroke="var(--color-forest)" strokeWidth="18" strokeDasharray={`${filled} ${c}`} />
      </svg>
      <figcaption className="text-[16px] leading-6 text-ink-2">
        <span className="block font-bold text-forest">
          {share}% {label}
        </span>
        <span className="block">{100 - share}% don&apos;t</span>
      </figcaption>
    </figure>
  );
}

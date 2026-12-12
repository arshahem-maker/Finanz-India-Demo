import { notFound } from "next/navigation";

import { AuroraBackground } from "@/components/brand/aurora-background";
import { Glass } from "@/components/brand/glass";
import { LimeButton } from "@/components/brand/lime-button";
import { SectionTag } from "@/components/brand/section-tag";
import { StatPill } from "@/components/brand/stat-pill";
import { Wordmark } from "@/components/brand/wordmark";
import { ConfettiBurst } from "@/components/motion/confetti-burst";
import { NumberTicker } from "@/components/motion/number-ticker";
import * as Art from "@/components/illustrations";

// Dev-only component gallery. It does not exist in production builds.
export default function KitchenSink() {
  if (process.env.NODE_ENV === "production") notFound();

  const ART = [
    ["Target", Art.Target],
    ["Rocket", Art.Rocket],
    ["Seedling", Art.Seedling],
    ["Shield", Art.Shield],
    ["CardFront", Art.CardFront],
    ["CalendarDrop", Art.CalendarDrop],
    ["RupeeCoin", Art.RupeeCoin],
    ["Piggy", Art.Piggy],
    ["Spotlight", Art.Spotlight],
    ["Handshake", Art.Handshake],
    ["Checklist", Art.Checklist],
    ["KiwiSlice", Art.KiwiSlice],
    ["HeartLeaf", Art.HeartLeaf],
    ["Sparkle", Art.Sparkle],
  ] as const;

  return (
    <div className="bg-surface-2 text-forest-700 space-y-10 p-6">
      <header className="flex items-center justify-between">
        <Wordmark variant="green" />
        <SectionTag>Kitchen sink · dev only</SectionTag>
      </header>

      <section className="space-y-3">
        <h2 className="font-display text-3xl uppercase">Buttons</h2>
        <div className="flex flex-wrap gap-3">
          <LimeButton>Continue</LimeButton>
          <LimeButton variant="secondary">Not now</LimeButton>
          <LimeButton variant="outline">Compare options</LimeButton>
          <LimeButton loading>Saving</LimeButton>
          <LimeButton disabled>Disabled</LimeButton>
        </div>
        <LimeButton full>Full width</LimeButton>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-3xl uppercase">Pills and tags</h2>
        <div className="flex flex-wrap gap-3">
          <StatPill icon="💚" value={5} label="hearts left" />
          <StatPill icon="🥝" value={180} label="kiwis" />
          <StatPill icon="💚" value={2} label="hearts left" dark />
          <SectionTag>A simple solution</SectionTag>
        </div>
        <p className="font-display text-2xl">
          Your future starts with a <mark className="bg-lime-100 px-1">choice</mark>
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-3xl uppercase">Number ticker</h2>
        <p className="text-4xl font-bold">
          ₹<NumberTicker value={370000} />
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-3xl uppercase">Confetti</h2>
        <ConfettiBurst />
        <p className="text-ink-500 text-sm">
          A burst fires on load here. Reduced motion suppresses it.
        </p>
      </section>

      <section className="rounded-card relative overflow-hidden">
        <AuroraBackground />
        <div className="relative space-y-3 p-6">
          <Glass>
            <h3 className="font-display text-2xl text-lime-500 uppercase">Your results</h3>
            <p className="text-white/80">Glass card over the aurora, for dark screens.</p>
          </Glass>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-3xl uppercase">Illustrations</h2>
        <div className="grid grid-cols-3 gap-4 sm:grid-cols-5">
          {ART.map(([name, Component]) => (
            <figure
              key={name}
              className="rounded-card text-ink-500 flex flex-col items-center gap-2 bg-white p-3 text-xs"
            >
              <Component size={96} />
              <figcaption>{name}</figcaption>
            </figure>
          ))}
        </div>
      </section>
    </div>
  );
}

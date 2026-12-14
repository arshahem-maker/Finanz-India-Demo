"use client";

import Link from "next/link";
import { useState } from "react";

import { BottomSheet, Emoji, FzButton, Callout } from "@/components/fz";
import { Wordmark } from "@/components/brand/wordmark";

// Splash (MASTER_PROMPT_V2 §9.1). The claim is India-specific and truthful: this prototype has no user count yet.
export function Splash() {
  const [account, setAccount] = useState(false);
  return (
    <main className="relative flex min-h-dvh flex-col bg-forest-night px-6 pb-8 pt-10 text-surface">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_at_top,rgba(136,230,73,0.14),transparent_70%)]" />

      <div className="relative flex flex-1 flex-col items-center gap-7 text-center">
        <Wordmark />
        <p className="text-[15px] font-bold uppercase tracking-[0.12em] text-lime">Finanz India · case prototype</p>

        <h1 className="font-display text-[40px] leading-[42px] uppercase">
          The{" "}
          <span className="relative inline-block text-surface/70">
            Duolingo
            <span aria-hidden className="absolute inset-x-[-4px] top-1/2 h-[3px] -rotate-6 rounded-full bg-lime" />
          </span>
          , of <span className="text-lime">finance</span>
        </h1>

        <p className="rounded-pill bg-lime-soft/20 px-5 py-2.5 text-[15px] font-semibold text-surface">
          5-minute lessons · Made for India
        </p>

        <div className="mt-2 w-full max-w-xs" aria-hidden>
          <svg viewBox="0 0 300 130" className="w-full overflow-visible">
            <path d="M0 120 C 90 118, 150 90, 300 12 L 300 130 L 0 130 Z" fill="var(--color-forest)" />
            <path d="M0 120 C 90 118, 150 90, 300 12" fill="none" stroke="var(--color-lime)" strokeWidth={6} strokeLinecap="round" />
          </svg>
          <div className="-mt-10 flex justify-between px-2 text-[13px] font-bold uppercase tracking-wide text-surface">
            <span className="flex flex-col items-center gap-1">
              <Emoji name="open-book" size={40} />
              Learn
            </span>
            <span className="flex flex-col items-center gap-1">
              <Emoji name="money-bag" size={40} />
              Save
            </span>
            <span className="flex flex-col items-center gap-1">
              <Emoji name="chart-increasing" size={40} />
              Invest
            </span>
          </div>
        </div>
      </div>

      <div className="relative mt-8 flex flex-col gap-3">
        <Link href="/start" className="inline-flex h-14 items-center justify-center rounded-pill bg-lime text-[17px] font-semibold text-forest shadow-lime-glow">
          Get started
        </Link>
        <FzButton variant="ghost-on-dark" onClick={() => setAccount(true)}>
          I already have an account
        </FzButton>
        <p className="text-center text-[12px] text-surface/60">Education only · No investment advice · Free for learners</p>
      </div>

      <BottomSheet open={account} onClose={() => setAccount(false)} title="Your progress">
        <Callout>This prototype keeps your progress on this device. No sign-in needed.</Callout>
        <div className="mt-5">
          <FzButton className="w-full" onClick={() => setAccount(false)}>
            OK
          </FzButton>
        </div>
      </BottomSheet>
    </main>
  );
}

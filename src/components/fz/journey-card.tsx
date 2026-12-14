"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { Emoji } from "./emoji";

// Dark-green "Your personal path" card (§8.7). The spotlight breathes; reduced motion keeps it still.
export function JourneyCard({
  title,
  caption,
  buttonLabel,
  href,
}: {
  title: string;
  caption?: string;
  buttonLabel: string;
  href: string;
}) {
  const reduced = useReducedMotion();
  return (
    <section className="relative isolate min-h-[380px] overflow-hidden rounded-tile bg-[linear-gradient(180deg,var(--color-forest-deep)_0%,var(--color-forest-black)_100%)] text-surface">
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-2/3 bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.14),transparent_70%)]"
        animate={reduced ? undefined : { opacity: [0.85, 1, 0.85] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      />
      <div className="relative flex flex-col items-center px-6 pt-8">
        <div className="relative grid size-32 place-items-center" aria-hidden>
          <Emoji name="open-book" size={112} eager />
        </div>
        <h2 className="mt-4 text-center text-[24px] font-semibold leading-[30px]">{title}</h2>
        {caption ? <p className="mt-1 text-center text-[14px] text-surface/70">{caption}</p> : null}
      </div>
      <div className="relative p-5 pt-8">
        <Link
          href={href}
          className="inline-flex h-14 w-full items-center justify-center rounded-pill bg-lime text-[17px] font-semibold text-forest transition-transform duration-150 active:scale-[0.97]"
        >
          {buttonLabel}
        </Link>
      </div>
    </section>
  );
}

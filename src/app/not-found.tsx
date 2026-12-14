import Link from "next/link";

import { FzButton } from "@/components/fz/button";
import { Wordmark } from "@/components/brand/wordmark";

export default function NotFound() {
  return (
    <main className="bg-forest-700 flex min-h-dvh flex-col items-center justify-center gap-6 px-6 text-center text-white">
      <Wordmark />
      <h1 className="font-display text-4xl leading-[0.95] text-lime-500 uppercase">
        This page took a wrong SIP.
      </h1>
      <p className="max-w-xs text-white/80">Let&apos;s head home.</p>
      <Link href="/home" className="inline-flex">
        <FzButton type="button">Go home</FzButton>
      </Link>
    </main>
  );
}

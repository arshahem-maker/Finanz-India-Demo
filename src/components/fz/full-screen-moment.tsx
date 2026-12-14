import type { ReactNode } from "react";

// Full-screen dark moment (§8.20): welcome, intro, plan, results and end screens. Passion One is allowed here.
export function FullScreenMoment({
  headlineClassName,
  headline,
  body,
  illustration,
  action,
  variant = "dark",
}: {
  headline: string;
  body?: ReactNode;
  illustration?: ReactNode;
  action?: ReactNode;
  /** "light" is the white card style used for the habit and results screens (§9.2 step 7). */
  variant?: "dark" | "light";
  /** Overrides the headline colour on the dark variant, for example lime on the Lesson 1 intro (§9.3). */
  headlineClassName?: string;
}) {
  const light = variant === "light";
  return (
    <section
      className={`relative flex min-h-dvh flex-col items-center overflow-hidden px-6 pb-10 pt-16 text-center ${
        light ? "bg-surface text-ink" : "bg-forest-night text-surface"
      }`}
    >
      {light ? null : (
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_at_top,rgba(136,230,73,0.12),transparent_70%)]" />
      )}
      <div className="relative flex flex-1 flex-col items-center justify-center gap-6">
        {illustration}
        <h1 className={`font-display text-[36px] leading-[40px] uppercase ${light ? "text-ink" : headlineClassName ?? "text-surface"}`}>{headline}</h1>
        {body ? <div className={`max-w-[320px] text-[16px] leading-6 ${light ? "text-ink-2" : "text-surface/80"}`}>{body}</div> : null}
      </div>
      {action ? <div className="relative w-full max-w-[430px]">{action}</div> : null}
    </section>
  );
}

import type { ButtonHTMLAttributes } from "react";

export type FzButtonVariant = "primary" | "secondary" | "dark" | "ghost-on-dark";

const VARIANTS: Record<FzButtonVariant, string> = {
  primary: "bg-lime text-forest shadow-none hover:bg-lime-hover",
  secondary: "bg-surface text-ink border-[1.5px] border-line",
  dark: "bg-forest text-surface",
  "ghost-on-dark": "bg-transparent text-surface underline underline-offset-4",
};

// Pill button from MASTER_PROMPT_V2 §8.1. Sentence case, Inter 600 17, height 56.
export function FzButton({
  variant = "primary",
  loading = false,
  className = "",
  disabled,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: FzButtonVariant; loading?: boolean }) {
  const isDisabled = disabled || loading;
  return (
    <button
      type="button"
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={[
        "rounded-pill inline-flex h-14 min-w-[120px] items-center justify-center gap-2 px-6 text-[17px] font-semibold",
        "transition-transform duration-150 active:scale-[0.97] disabled:opacity-45 disabled:active:scale-100",
        VARIANTS[variant],
        variant === "primary" ? "shadow-lime-glow" : "",
        className,
      ].join(" ")}
      {...rest}
    >
      {loading ? (
        <span className="flex items-center gap-1">
          <span className="sr-only">Loading</span>
          <span className="flex gap-1" aria-hidden>
            <span className="size-1.5 animate-pulse rounded-full bg-current" />
            <span className="size-1.5 animate-pulse rounded-full bg-current [animation-delay:150ms]" />
            <span className="size-1.5 animate-pulse rounded-full bg-current [animation-delay:300ms]" />
          </span>
        </span>
      ) : (
        children
      )}
    </button>
  );
}

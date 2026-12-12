"use client";

import { forwardRef, type ButtonHTMLAttributes } from "react";
import { motion, type HTMLMotionProps } from "motion/react";

import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "outline";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-lime-500 text-forest-700 shadow-lime-glow hover:bg-lime-300",
  secondary: "bg-white text-forest-700 shadow-button-secondary hover:bg-lime-50",
  ghost: "bg-transparent text-white hover:bg-white/10",
  outline: "border-2 border-forest-700 bg-transparent text-forest-700 hover:bg-lime-50",
};

export interface LimeButtonProps extends Omit<HTMLMotionProps<"button">, "ref" | "children"> {
  children?: React.ReactNode;
  variant?: Variant;
  full?: boolean;
  loading?: boolean;
}

/** Primary pill button. Press scale 0.97 on pointerdown, spring back on release (§7.5). */
export const LimeButton = forwardRef<HTMLButtonElement, LimeButtonProps>(function LimeButton(
  { variant = "primary", full = false, loading = false, className, children, disabled, ...rest },
  ref,
) {
  return (
    <motion.button
      ref={ref}
      whileTap={disabled || loading ? undefined : { scale: 0.97 }}
      transition={{ type: "spring", stiffness: 500, damping: 30 }}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        "rounded-pill inline-flex h-12 min-w-12 items-center justify-center gap-2 px-6",
        "font-display text-base tracking-wide uppercase select-none",
        "transition-colors disabled:cursor-not-allowed disabled:opacity-50",
        VARIANTS[variant],
        full && "w-full",
        className,
      )}
      {...rest}
    >
      {loading ? (
        <span
          aria-hidden="true"
          className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      ) : null}
      {children}
    </motion.button>
  );
});

export type PlainButtonProps = ButtonHTMLAttributes<HTMLButtonElement>;

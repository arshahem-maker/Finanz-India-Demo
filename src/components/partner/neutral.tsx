import type { ButtonHTMLAttributes, ReactNode } from "react";

// A partner's own skin (MASTER_PROMPT_V2 §9.14): grey accents, so the simulator reads as another company.
export function NeutralCard({ className = "", children }: { className?: string; children: ReactNode }) {
  return <section className={`rounded-[12px] border border-[#d7dbe0] bg-white ${className}`}>{children}</section>;
}

export function NeutralButton({
  variant = "solid",
  className = "",
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "solid" | "outline" }) {
  const style =
    variant === "outline"
      ? "border border-[#5b6470] bg-white text-[#2b3138]"
      : "bg-[#2b3138] text-white";
  return (
    <button
      type="button"
      className={`inline-flex h-12 items-center justify-center rounded-[10px] px-5 text-[16px] font-semibold disabled:opacity-50 ${style} ${className}`}
      {...rest}
    />
  );
}

import { Info } from "lucide-react";

// Compliance line shown on Academy, AI, News and offer screens (§8.23).
export function DisclosureLine({ text = "Education only · Not investment advice" }: { text?: string }) {
  return (
    <p className="flex items-center gap-1.5 text-[13px] text-ink-3">
      <Info className="size-4 shrink-0" aria-hidden />
      {text}
    </p>
  );
}

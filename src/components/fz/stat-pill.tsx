import { Emoji } from "./emoji";
import { NumberTicker } from "@/components/motion/number-ticker";
import type { EmojiName } from "@/content/emoji-manifest";

// Hearts and kiwis pill (§8.2). Counts roll up with NumberTicker; kiwis use en-IN grouping.
export function StatPill({ icon, value, label }: { icon: EmojiName; value: number; label: string }) {
  return (
    <span
      aria-label={`${value.toLocaleString("en-IN")} ${label}`}
      className="inline-flex h-10 items-center gap-1.5 rounded-pill border-[1.5px] border-[#d9dcda] bg-surface px-3.5 text-[18px] font-semibold text-ink"
    >
      <NumberTicker value={value} />
      <Emoji name={icon} size={22} />
    </span>
  );
}

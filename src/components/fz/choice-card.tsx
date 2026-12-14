import type { ReactNode } from "react";
import { Emoji } from "./emoji";
import type { EmojiName } from "@/content/emoji-manifest";

// Grid card for onboarding goals (§8.19). Two columns; selected cards get a dark ring.
export function CardGrid({ children, label }: { children: ReactNode; label: string }) {
  return (
    <div role="group" aria-label={label} className="grid grid-cols-2 gap-3">
      {children}
    </div>
  );
}

export function ChoiceCard({
  icon,
  label,
  selected,
  onSelect,
  wide = false,
}: {
  icon: EmojiName;
  label: string;
  selected: boolean;
  onSelect: () => void;
  wide?: boolean;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={[
        "flex flex-col items-center justify-center gap-3 rounded-[16px] p-4 text-center text-[16px] font-semibold text-ink",
        wide ? "h-[72px] flex-row justify-start gap-4 px-5" : "h-[168px]",
        selected
          ? "border-2 border-ink bg-[linear-gradient(180deg,#f4f4f2,#e6e6e3)]"
          : "border-[1.5px] border-line bg-surface",
      ].join(" ")}
    >
      <span className={`grid place-items-center rounded-full bg-chip ${wide ? "size-11" : "size-14"}`}>
        <Emoji name={icon} size={wide ? 28 : 36} />
      </span>
      <span>{label}</span>
    </button>
  );
}

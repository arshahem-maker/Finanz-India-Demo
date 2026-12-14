import { Emoji } from "./emoji";
import type { EmojiName } from "@/content/emoji-manifest";

export type StoryTint = "mint" | "peach" | "lilac" | "sky";

const TINT: Record<StoryTint, string> = {
  mint: "bg-tint-mint",
  peach: "bg-tint-peach",
  lilac: "bg-tint-lilac",
  sky: "bg-tint-sky",
};

// 76px ring with a 64px tinted circle and a 40px emoji (§8.5). Unseen rings are gradient, seen rings grey.
export function StoryBubble({
  label,
  icon,
  tint,
  seen = false,
  badge = false,
  onOpen,
}: {
  label: string;
  icon: EmojiName;
  tint: StoryTint;
  seen?: boolean;
  badge?: boolean;
  onOpen?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex w-[92px] shrink-0 snap-start flex-col items-center gap-1.5"
    >
      <span
        className={[
          "relative grid size-[76px] place-items-center rounded-full p-[3px]",
          seen
            ? "bg-line"
            : "bg-[linear-gradient(135deg,var(--color-ring-from),var(--color-ring-to))]",
        ].join(" ")}
      >
        <span className="border-surface bg-surface grid size-full place-items-center rounded-full border-2">
          <span className={`grid size-16 place-items-center rounded-full ${TINT[tint]}`}>
            <Emoji name={icon} size={40} eager />
          </span>
        </span>
        {badge ? (
          <span className="bg-grass-dark text-surface absolute right-0 bottom-0 grid size-[26px] place-items-center rounded-full">
            <svg viewBox="0 0 24 24" className="size-3.5" aria-hidden>
              <path
                d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z"
                fill="currentColor"
              />
            </svg>
          </span>
        ) : null}
      </span>
      <span
        className={`text-ink text-[15px] whitespace-nowrap ${seen ? "font-normal" : "font-bold"}`}
      >
        {label}
      </span>
    </button>
  );
}

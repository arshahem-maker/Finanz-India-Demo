import Link from "next/link";
import type { ReactNode } from "react";
import { Emoji } from "./emoji";
import type { EmojiName } from "@/content/emoji-manifest";

// Outline tile on Home (§8.8). Streak tile can show a badge (for example "7" with a fire emoji).
export function HomeTile({
  href,
  icon,
  label,
  badge,
}: {
  href: string;
  icon: EmojiName;
  label: string;
  badge?: ReactNode;
}) {
  return (
    <Link
      href={href}
      className="relative flex h-[150px] flex-1 flex-col items-center justify-center gap-2 rounded-card border-[1.5px] border-tile-border bg-surface transition-[transform,border-color] duration-150 active:scale-[0.97] active:border-grass"
    >
      {badge ? <span className="absolute right-2 top-2">{badge}</span> : null}
      <Emoji name={icon} size={56} />
      <span className="text-[18px] font-bold text-grass">{label}</span>
    </Link>
  );
}

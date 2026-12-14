import { Emoji } from "./emoji";
import type { EmojiName } from "@/content/emoji-manifest";

// Icon rows (§8.13): a 24px emoji, then the line of text.
export function EmojiList({ items }: { items: { icon: EmojiName; text: string }[] }) {
  return (
    <ul className="flex flex-col gap-3.5">
      {items.map((item) => (
        <li key={item.text} className="flex items-center gap-3 text-[16px] leading-6 text-ink-2">
          <Emoji name={item.icon} size={24} />
          <span>{item.text}</span>
        </li>
      ))}
    </ul>
  );
}

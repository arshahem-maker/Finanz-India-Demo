import type { EmojiName } from "@/content/emoji-manifest";

// Renders a self-hosted 3D emoji (public/emoji/<name>.webp). Decorative unless a label is given.
// Above-the-fold emoji on Home pass eager: they load at high priority (MASTER_PROMPT_V2 §12.3).
export function Emoji({
  name,
  size = 32,
  label,
  eager = false,
  className,
}: {
  name: EmojiName;
  size?: number;
  label?: string;
  eager?: boolean;
  className?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- static 160px WebP in public/, no optimizer needed
    <img
      src={`/emoji/${name}.webp`}
      width={size}
      height={size}
      alt={label ?? ""}
      aria-hidden={label ? undefined : true}
      decoding="async"
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : "auto"}
      className={className}
    />
  );
}

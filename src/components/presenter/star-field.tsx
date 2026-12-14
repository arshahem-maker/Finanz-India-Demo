import { cn } from "@/lib/utils";

// Deterministic star positions, so the server and client render the same markup.
const STARS = Array.from({ length: 48 }, (_, i) => ({
  x: (i * 37) % 100,
  y: (i * 61) % 100,
  size: 1 + (((i * 17) % 10) / 10) * 1.5,
}));

/** Dark star-field behind the laptop presenter panel (MASTER_PROMPT_V2 §14). Decorative, pure CSS. */
export function StarField({ className, base = "bg-forest-900" }: { className?: string; base?: string }) {
  return (
    <div aria-hidden="true" className={cn(base, "pointer-events-none absolute inset-0 overflow-hidden", className)}>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgb(136_230_73/0.16),transparent_60%)]" />
      {STARS.map((star, i) => (
        <span
          key={i}
          className="absolute rounded-full bg-white/70"
          style={{ left: `${star.x}%`, top: `${star.y}%`, width: star.size, height: star.size }}
        />
      ))}
    </div>
  );
}

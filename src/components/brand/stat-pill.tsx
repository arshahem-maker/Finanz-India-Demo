import { cn } from "@/lib/utils";

/** A pill that shows a count with an icon, for example hearts or kiwis. Numbers use tabular figures. */
export function StatPill({
  icon,
  value,
  label,
  dark = false,
  className,
}: {
  icon: React.ReactNode;
  value: number | string;
  label: string;
  dark?: boolean;
  className?: string;
}) {
  return (
    <span
      aria-label={`${value} ${label}`}
      className={cn(
        "rounded-pill inline-flex h-9 items-center gap-1.5 border px-3 text-sm font-semibold tabular-nums",
        dark
          ? "border-white/20 bg-white/10 text-white"
          : "border-forest-700/15 text-forest-700 bg-white",
        className,
      )}
    >
      <span aria-hidden="true">{icon}</span>
      <span>{value}</span>
    </span>
  );
}

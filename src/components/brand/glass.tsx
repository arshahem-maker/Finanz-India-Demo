import { cn } from "@/lib/utils";

/** Translucent card for dark screens (§7.3). */
export function Glass({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "rounded-card border border-white/10 bg-white/[0.06] p-5 text-white backdrop-blur-xl",
        className,
      )}
    >
      {children}
    </div>
  );
}

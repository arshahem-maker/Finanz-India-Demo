import { cn } from "@/lib/utils";

/** Small uppercase label on a pale-lime pill, for example "YOU FINISHED THE SIP PATH". */
export function SectionTag({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "rounded-pill text-forest-700 inline-flex items-center bg-lime-100 px-3 py-1 text-xs font-semibold tracking-wider uppercase",
        className,
      )}
    >
      {children}
    </span>
  );
}

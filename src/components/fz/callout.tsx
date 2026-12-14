import { Emoji } from "./emoji";
import type { ReactNode } from "react";

// Tinted panel (§8.12). "fact" adds a header and a source line; "quote" is a plain tinted panel.
export function Callout({
  variant = "default",
  source,
  sourceHref,
  children,
}: {
  variant?: "default" | "fact" | "quote";
  source?: string;
  sourceHref?: string;
  children: ReactNode;
}) {
  return (
    <aside className="rounded-[16px] border border-callout-border bg-callout px-[18px] py-4 text-[16px] font-medium leading-6 text-forest">
      {variant === "fact" ? <p className="mb-1 flex items-center gap-1.5 font-semibold"><Emoji name="magnifying-glass" size={18} />Did you know?</p> : null}
      <div>{children}</div>
      {source ? (
        <p className="mt-2 text-[13px] font-normal text-ink-3">
          Source:{" "}
          {sourceHref ? (
            <a href={sourceHref} className="underline underline-offset-2">
              {source}
            </a>
          ) : (
            source
          )}
        </p>
      ) : null}
    </aside>
  );
}

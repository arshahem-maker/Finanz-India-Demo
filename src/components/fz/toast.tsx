"use client";

import { toast } from "sonner";
import { Emoji } from "./emoji";
import type { EmojiName } from "@/content/emoji-manifest";

// White pill with an emoji (§8.22). Use sparingly.
export function fzToast(icon: EmojiName, message: string) {
  toast.custom(() => (
    <div className="flex items-center gap-2.5 rounded-pill bg-surface px-4 py-2.5 text-[15px] font-semibold text-ink shadow-soft">
      <Emoji name={icon} size={24} />
      {message}
    </div>
  ));
}

"use client";

import { showToast } from "@/lib/toast";
import type { EmojiName } from "@/content/emoji-manifest";

// White pill with an emoji (§8.22). Use sparingly. Raised through the lazy toaster, so the library loads on first use.
export function fzToast(icon: EmojiName, message: string) {
  showToast({ message, icon });
}

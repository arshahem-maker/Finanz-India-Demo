import type { EmojiName } from "@/content/emoji-manifest";

export const TOAST_EVENT = "finanz:toast";

export type ToastRequest = { message: string; icon?: EmojiName };

/**
 * Raises a toast without loading the toast library. The lazy Toaster in the root layout listens for
 * this event and loads sonner the first time a toast is raised, so the library is not part of the first
 * page load (MASTER_PROMPT_V2 §12.2).
 */
export function showToast(request: ToastRequest | string): void {
  if (typeof window === "undefined") return;
  const detail: ToastRequest = typeof request === "string" ? { message: request } : request;
  window.dispatchEvent(new CustomEvent<ToastRequest>(TOAST_EVENT, { detail }));
}

import { useAppStore } from "@/lib/store/app-store";

/**
 * Short vibration for correct answers and success (MASTER_PROMPT_V2 §11). A no-op where the API is missing,
 * under reduced motion, or when the learner has turned haptics off in Profile.
 */
export function haptic(pattern: number | number[] = 8): void {
  if (typeof window === "undefined") return;
  if (useAppStore.getState().hapticsOn === false) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  navigator.vibrate?.(pattern);
}

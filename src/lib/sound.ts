import { useAppStore } from "@/lib/store/app-store";

// Three short effects, shipped as 8-bit WAV in public/sounds (scripts/make-sounds.mjs).
const FILES = {
  ding: "/sounds/ding.wav",
  bonk: "/sounds/bonk.wav",
  fanfare: "/sounds/fanfare.wav",
} as const;

export type SoundName = keyof typeof FILES;

const cache = new Map<SoundName, HTMLAudioElement>();

/**
 * Plays one effect. Only after a learner gesture (the browser blocks earlier audio, and the play promise is
 * swallowed), never while the page is hidden, and not when sound is turned off in Profile.
 */
export function playSound(name: SoundName): void {
  if (typeof window === "undefined" || typeof Audio === "undefined") return;
  if (document.hidden) return;
  if (useAppStore.getState().soundOn === false) return;
  let audio = cache.get(name);
  if (!audio) {
    audio = new Audio(FILES[name]);
    cache.set(name, audio);
  }
  audio.currentTime = 0;
  void audio.play().catch(() => undefined);
}

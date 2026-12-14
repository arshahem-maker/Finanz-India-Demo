"use client";

import { Square, Volume2 } from "lucide-react";

import { useEffect, useState, useSyncExternalStore } from "react";

/**
 * Reads a concept card aloud with the browser's built-in speech (no key, no network call).
 * Prefers an en-IN voice. Hidden where speechSynthesis is missing. Stops when the card unmounts.
 */
export function ListenButton({ text }: { text: string }) {
  const supported = useSyncExternalStore(
    () => () => {},
    () => "speechSynthesis" in window,
    () => false,
  );
  const [speaking, setSpeaking] = useState(false);

  useEffect(
    () => () => {
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    },
    [],
  );

  if (!supported) return null;

  function toggle() {
    const synth = window.speechSynthesis;
    if (speaking) {
      synth.cancel();
      setSpeaking(false);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    const voice = synth.getVoices().find((v) => v.lang.toLowerCase() === "en-in");
    if (voice) utterance.voice = voice;
    utterance.lang = "en-IN";
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    synth.cancel();
    synth.speak(utterance);
    setSpeaking(true);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={speaking}
      aria-label={speaking ? "Stop reading this card" : "Listen to this card"}
      className="border-forest-900 text-forest-900 inline-flex items-center gap-2 self-start rounded-full border-2 bg-white px-4 py-2 text-sm font-semibold"
    >
      <span aria-hidden="true">{speaking ? <Square size={14} fill="currentColor" /> : <Volume2 size={18} />}</span>
      {speaking ? "Stop" : "Listen"}
    </button>
  );
}

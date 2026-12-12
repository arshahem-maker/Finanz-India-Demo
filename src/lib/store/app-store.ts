"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type { Goal, IncomeBand, Stage } from "@/content/personalization";
import { applyWrongAnswer, refillHearts, type HeartState } from "@/lib/gamification";

export type DataMode = "cloud" | "local";

export interface OnboardingAnswers {
  stage?: Stage;
  goal?: Goal;
  incomeBand?: IncomeBand;
  name?: string;
  payday?: number;
}

/** Queued writes. The server is authoritative for kiwis, hearts and lead status (§5.2.1). */
export type SyncAction = {
  type: "onboarding";
  id: string;
  answers: OnboardingAnswers & { isAdult: true; onboardedAt: string };
};

export interface LessonProgress {
  completed: boolean;
  bestScore: number; // 0-100
  attempts: number;
}

export interface AppState {
  hydrated: boolean;
  answers: OnboardingAnswers;
  isAdult: boolean;
  onboardedAt: string | null;
  kiwis: number;
  hearts: number;
  heartsRefillAt: number | null;
  progress: Record<string, LessonProgress>;
  mode: DataMode;
  pending: SyncAction[];

  setHydrated: (value: boolean) => void;
  setAdult: (value: boolean) => void;
  setAnswer: (patch: OnboardingAnswers) => void;
  completeOnboarding: (action: SyncAction) => void;
  setPayday: (payday: number | undefined) => void;
  ackSync: (ids: string[]) => void;
  reconcile: (stats: { kiwis: number; hearts: number }) => void;
  setMode: (mode: DataMode) => void;
  /** A wrong quiz answer: one heart less, refill clock started. */
  loseHeart: (now: number) => void;
  /** Apply the refill rule. Call on mount and before showing hearts. */
  tickHearts: (now: number) => void;
  /** Local record of a finished lesson. The server recomputes the same numbers in cloud mode. */
  recordLesson: (lessonId: string, scorePercent: number, kiwis: number) => void;
  resetAll: () => void;
}

const INITIAL = {
  answers: {} as OnboardingAnswers,
  isAdult: false,
  onboardedAt: null as string | null,
  kiwis: 0,
  hearts: 5,
  heartsRefillAt: null as number | null,
  progress: {} as Record<string, LessonProgress>,
  mode: "cloud" as DataMode,
  pending: [] as SyncAction[],
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      hydrated: false,
      ...INITIAL,

      setHydrated: (value) => set({ hydrated: value }),
      setAdult: (value) => set({ isAdult: value }),
      setAnswer: (patch) => set((s) => ({ answers: { ...s.answers, ...patch } })),
      setPayday: (payday) => set((s) => ({ answers: { ...s.answers, payday } })),

      // Local first: the UI moves on at once. The server reply later reconciles kiwis and hearts.
      completeOnboarding: (action) =>
        set((s) => ({
          onboardedAt: action.answers.onboardedAt,
          isAdult: true,
          pending: [...s.pending, action],
        })),

      ackSync: (ids) => set((s) => ({ pending: s.pending.filter((a) => !ids.includes(a.id)) })),
      reconcile: (stats) => set({ kiwis: stats.kiwis, hearts: stats.hearts }),
      setMode: (mode) => set({ mode }),

      loseHeart: (now) => {
        const s = get();
        const next: HeartState = applyWrongAnswer(
          { hearts: s.hearts, heartsRefillAt: s.heartsRefillAt },
          now,
        );
        set({ hearts: next.hearts, heartsRefillAt: next.heartsRefillAt });
      },

      tickHearts: (now) => {
        const s = get();
        const next = refillHearts({ hearts: s.hearts, heartsRefillAt: s.heartsRefillAt }, now);
        if (next.hearts !== s.hearts || next.heartsRefillAt !== s.heartsRefillAt) {
          set({ hearts: next.hearts, heartsRefillAt: next.heartsRefillAt });
        }
      },

      recordLesson: (lessonId, scorePercent, kiwis) =>
        set((s) => {
          const prev = s.progress[lessonId] ?? { completed: false, bestScore: 0, attempts: 0 };
          return {
            kiwis: s.kiwis + kiwis,
            progress: {
              ...s.progress,
              [lessonId]: {
                completed: true,
                bestScore: Math.max(prev.bestScore, scorePercent),
                attempts: prev.attempts + 1,
              },
            },
          };
        }),

      resetAll: () => set({ ...INITIAL }),
    }),
    {
      name: "finanz-india-v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        answers: s.answers,
        isAdult: s.isAdult,
        onboardedAt: s.onboardedAt,
        kiwis: s.kiwis,
        hearts: s.hearts,
        heartsRefillAt: s.heartsRefillAt,
        progress: s.progress,
        mode: s.mode,
        pending: s.pending,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    },
  ),
);

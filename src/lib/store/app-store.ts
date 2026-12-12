"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type { Goal, IncomeBand, Stage } from "@/content/personalization";
import {
  applyPracticeCorrect,
  applyWrongAnswer,
  refillHearts,
  type HeartState,
  buyStreakFreeze as buyStreakFreezeRule,
} from "@/lib/gamification";
import { canTransition, type LeadStatus } from "@/lib/lead-machine";
import { touchStreak, type StreakState } from "@/lib/gamification";
import { buyShopItem, canUse, type FrameId, type ShopItemId, type ThemeId } from "@/lib/shop";
import { istDayKey } from "@/lib/ist";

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

/** A lead kept on this device in local demo mode. Same state machine as the server (lead-machine.ts). */
export interface LocalLead {
  ref: string;
  offerId: string;
  partnerId: string;
  status: LeadStatus;
  consent: { granted: boolean; fields: string[]; noticeVersion: string };
  events: { from: LeadStatus | null; to: LeadStatus; at: string; source: "app" | "simulator" }[];
  createdAt: string;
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
  leads: Record<string, LocalLead>;
  /** The salary split the learner saved in the splitter tool (whole percentages, sum 100). */
  savedSplit: { needs: number; family: number; invest: number; wants: number } | null;
  streak: StreakState;
  /** Kiwi shop: owned item ids, and what is equipped. Cosmetic only. */
  owned: string[];
  theme: ThemeId;
  frame: FrameId;

  setHydrated: (value: boolean) => void;
  setAdult: (value: boolean) => void;
  setAnswer: (patch: OnboardingAnswers) => void;
  completeOnboarding: (action: SyncAction) => void;
  setPayday: (payday: number | undefined) => void;
  ackSync: (ids: string[]) => void;
  reconcile: (stats: { kiwis: number; hearts: number; streak?: StreakState }) => void;
  setMode: (mode: DataMode) => void;
  /** A wrong quiz answer: one heart less, refill clock started. */
  loseHeart: (now: number) => void;
  /** Local mode only: practice answers earn one heart each. The server does the same in cloud mode. */
  addPracticeHearts: (correct: number) => void;
  /** Local mode and cloud reply: spend 100 kiwis for a streak freeze. Returns false when short. */
  buyStreakFreeze: () => boolean;
  /** Cloud reply for a shop purchase: kiwis and streak only, never hearts. */
  applyShopStats: (stats: { kiwis: number; streak: StreakState }) => void;
  /** Apply the refill rule. Call on mount and before showing hearts. */
  tickHearts: (now: number) => void;
  /** Local record of a finished lesson. The server recomputes the same numbers in cloud mode. */
  recordLesson: (lessonId: string, scorePercent: number, kiwis: number) => void;
  /** Local mode only: store a new lead (status created, then handed off in one step). */
  addLocalLead: (lead: LocalLead) => void;
  /** Local mode only: move a lead forward if the state machine allows it. Returns the new status. */
  advanceLocalLead: (ref: string, to: LeadStatus, now: string) => LeadStatus | null;
  saveSplit: (split: { needs: number; family: number; invest: number; wants: number }) => void;
  /** Local mode, or a cloud reply: kiwis and owned items from the server. Never touches hearts. */
  applyShop: (stats: { kiwis: number; owned: string[] }) => void;
  /** Local mode only: spend kiwis on a shop item. Returns false when it is owned or too expensive. */
  buyShopLocal: (item: ShopItemId) => boolean;
  setTheme: (theme: ThemeId) => void;
  setFrame: (frame: FrameId) => void;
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
  leads: {} as Record<string, LocalLead>,
  savedSplit: null as { needs: number; family: number; invest: number; wants: number } | null,
  streak: { count: 0, best: 0, freezes: 1, lastActiveDay: null } as StreakState,
  owned: [] as string[],
  theme: "lime" as ThemeId,
  frame: "none" as FrameId,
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
      reconcile: (stats) =>
        set({
          kiwis: stats.kiwis,
          hearts: stats.hearts,
          ...(stats.streak ? { streak: stats.streak } : {}),
        }),
      setMode: (mode) => set({ mode }),

      loseHeart: (now) => {
        const s = get();
        const next: HeartState = applyWrongAnswer(
          { hearts: s.hearts, heartsRefillAt: s.heartsRefillAt },
          now,
        );
        set({ hearts: next.hearts, heartsRefillAt: next.heartsRefillAt });
      },

      buyStreakFreeze: () => {
        const s = get();
        const next = buyStreakFreezeRule({ kiwis: s.kiwis, freezes: s.streak.freezes });
        if (!next) return false;
        set({ kiwis: next.kiwis, streak: { ...s.streak, freezes: next.freezes } });
        return true;
      },

      applyShopStats: (stats) => set({ kiwis: stats.kiwis, streak: stats.streak }),

      addPracticeHearts: (correct) => {
        const s = get();
        const next = applyPracticeCorrect(
          { hearts: s.hearts, heartsRefillAt: s.heartsRefillAt },
          correct,
          Date.now(),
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
            streak: touchStreak(s.streak, istDayKey()),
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

      addLocalLead: (lead) => set((s) => ({ leads: { ...s.leads, [lead.ref]: lead } })),

      advanceLocalLead: (ref, to, now) => {
        const lead = get().leads[ref];
        if (!lead) return null;
        if (lead.status === to || !canTransition(lead.status, to)) return lead.status;
        const next: LocalLead = {
          ...lead,
          status: to,
          events: [...lead.events, { from: lead.status, to, at: now, source: "simulator" }],
        };
        set((s) => ({ leads: { ...s.leads, [ref]: next } }));
        return to;
      },

      saveSplit: (split) => set({ savedSplit: split }),

      applyShop: (stats) => set({ kiwis: stats.kiwis, owned: stats.owned }),

      buyShopLocal: (item) => {
        const s = get();
        const next = buyShopItem({ kiwis: s.kiwis, owned: s.owned }, item);
        if (!next) return false;
        set({ kiwis: next.kiwis, owned: next.owned });
        return true;
      },

      setTheme: (theme) => {
        if (canUse(get().owned, "theme", theme)) set({ theme });
      },

      setFrame: (frame) => {
        if (canUse(get().owned, "frame", frame)) set({ frame });
      },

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
        leads: s.leads,
        savedSplit: s.savedSplit,
        streak: s.streak,
        owned: s.owned,
        theme: s.theme,
        frame: s.frame,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    },
  ),
);

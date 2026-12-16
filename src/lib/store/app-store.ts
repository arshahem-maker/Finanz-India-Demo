"use client";

import { isSampleSurface } from "@/lib/lab/surface";
import type { RadarChoice } from "@/lib/radar-unlock";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type { Goal, IncomeBand, PathId, Stage } from "@/content/personalization";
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
  acquisitionSource?: "direct" | "campus" | "community";
}

/** Queued writes. The server is authoritative for kiwis, hearts and lead status (§5.2.1). */
export type SyncAction = {
  type: "onboarding";
  id: string;
  ownerId?: string | null;
  allowInitialBinding?: boolean;
  answers: OnboardingAnswers & { isAdult: true; onboardedAt: string };
  /** Set when the server rejected this action for a reason a retry cannot fix. It stays on the device with its reason. */
  quarantine?: { code: string; at: string };
};

export interface PendingLesson {
  operationId: string;
  lessonId: string;
  userId: string | null;
  attempts: { questionId: string; choiceId: string }[];
  polls?: { id: string; optionId: string }[];
  checklists?: { id: string; version: 1; items: { id: string; status: ChecklistStatus }[] }[];
  /** Set when the server rejected this completion for a reason a retry cannot fix. The item stays on the device. */
  quarantine?: { code: string; at: string };
}

export interface LessonProgress {
  completed: boolean;
  bestScore: number | null; // null when there is no assessment
  attempts: number;
}

export type ChecklistStatus = "reviewed" | "skipped" | "not_applicable";

/** A lead kept on this device in local demo mode. Same state machine as the server (lead-machine.ts). */
export interface LocalLead {
  ref: string;
  requestId?: string;
  offerId: string;
  partnerId: string;
  status: LeadStatus;
  consent: { granted: boolean; fields: string[]; noticeVersion: string };
  events: { from: LeadStatus | null; to: LeadStatus; at: string; source: "app" | "simulator" }[];
  createdAt: string;
}

export interface LessonDraft {
  index: number;
  attempts: { questionId: string; choiceId: string }[];
  polls: Record<string, string>;
}

export const EMPTY_DRAFT: LessonDraft = { index: 0, attempts: [], polls: {} };

export interface AppState {
  hydrated: boolean;
  answers: OnboardingAnswers;
  isAdult: boolean;
  onboardedAt: string | null;
  kiwis: number;
  hearts: number;
  heartsRefillAt: number | null;
  progress: Record<string, LessonProgress>;
  /** Where the learner stopped in an unfinished lesson. Kept on this device until the lesson is finished. */
  lessonDrafts: Record<string, LessonDraft>;
  /** The learner's answer to the Radar unlock offer. Null until they choose. */
  radarChoice: RadarChoice | null;
  activePath: PathId | null;
  checklists: Record<string, Record<string, ChecklistStatus>>;
  activities: { operationId: string; kind: "exercise_completed"; at: string }[];
  mode: DataMode;
  pending: SyncAction[];
  pendingLessons: PendingLesson[];
  /** When the last server-confirmed balance arrived (epoch ms). Shared across tabs through storage. */
  confirmedAt: number;
  leads: Record<string, LocalLead>;
  /** The salary split the learner saved in the splitter tool (whole percentages, sum 100). */
  savedSplit: { needs: number; family: number; invest: number; wants: number } | null;
  /** Sound effects and haptics, on by default (MASTER_PROMPT_V2 §9.13). Undefined in old saves means on. */
  soundOn: boolean;
  hapticsOn: boolean;
  streak: StreakState;
  /** Kiwi shop: owned item ids, and what is equipped. Cosmetic only. */
  owned: string[];
  theme: ThemeId;
  frame: FrameId;

  setHydrated: (value: boolean) => void;
  setAdult: (value: boolean) => void;
  setAnswer: (patch: OnboardingAnswers) => void;
  setActivePath: (path: PathId | null) => void;
  setChecklistItem: (key: string, itemId: string, status: ChecklistStatus) => void;
  recordExercise: (operationId: string) => void;
  completeOnboarding: (action: SyncAction) => void;
  setPayday: (payday: number | undefined) => void;
  setSoundOn: (on: boolean) => void;
  setHapticsOn: (on: boolean) => void;
  ackSync: (ids: string[]) => void;
  quarantineSync: (id: string, code: string) => void;
  /** Remove every action the service rejected. Their work is then gone from this device. */
  discardRejectedWork: () => void;
  bindSyncOwner: (id: string, ownerId: string) => void;
  queueLesson: (lesson: PendingLesson) => void;
  ackLesson: (operationId: string) => void;
  quarantineLesson: (operationId: string, code: string) => void;
  /**
   * Apply a server balance. `sentAt` is when the request that produced it was sent. A reply is ignored if the balance
   * was confirmed after that moment (by another request or another tab), because the reply is then older.
   */
  reconcile: (
    stats: { kiwis: number; hearts: number; streak?: StreakState },
    sentAt?: number,
  ) => void;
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
  saveLessonDraft: (lessonId: string, patch: (prev: LessonDraft) => Partial<LessonDraft>) => void;
  setRadarChoice: (choice: RadarChoice) => void;
  recordLesson: (lessonId: string, scorePercent: number | null, kiwis: number) => void;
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
  lessonDrafts: {} as Record<string, LessonDraft>,
  radarChoice: null as RadarChoice | null,
  activePath: null as PathId | null,
  checklists: {} as Record<string, Record<string, ChecklistStatus>>,
  activities: [] as { operationId: string; kind: "exercise_completed"; at: string }[],
  mode: "cloud" as DataMode,
  pending: [] as SyncAction[],
  pendingLessons: [] as PendingLesson[],
  /** When the last server-confirmed balance arrived (epoch ms). Shared across tabs through storage. */
  confirmedAt: 0,
  leads: {} as Record<string, LocalLead>,
  savedSplit: null as { needs: number; family: number; invest: number; wants: number } | null,
  soundOn: true,
  hapticsOn: true,
  streak: { count: 0, best: 0, freezes: 1, lastActiveDay: null } as StreakState,
  owned: [] as string[],
  theme: "lime" as ThemeId,
  frame: "none" as FrameId,
};

function onLabPage() {
  return typeof window !== "undefined" && isSampleSurface(window.location.pathname);
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      hydrated: false,
      ...INITIAL,

      setHydrated: (value) => set({ hydrated: value }),
      setAdult: (value) => set({ isAdult: value }),
      setAnswer: (patch) => set((s) => ({ answers: { ...s.answers, ...patch } })),
      setActivePath: (activePath) => set({ activePath }),
      setChecklistItem: (key, itemId, status) =>
        set((s) => ({
          checklists: { ...s.checklists, [key]: { ...s.checklists[key], [itemId]: status } },
        })),
      recordExercise: (operationId) =>
        set((s) => ({
          activities: s.activities.some((activity) => activity.operationId === operationId)
            ? s.activities
            : [
                ...s.activities,
                { operationId, kind: "exercise_completed", at: new Date().toISOString() },
              ],
        })),
      setPayday: (payday) => set((s) => ({ answers: { ...s.answers, payday } })),
      setSoundOn: (soundOn) => set({ soundOn }),
      setHapticsOn: (hapticsOn) => set({ hapticsOn }),

      // Local first: the UI moves on at once. The server reply later reconciles kiwis and hearts.
      completeOnboarding: (action) =>
        set((s) => ({
          onboardedAt: action.answers.onboardedAt,
          isAdult: true,
          pending: [...s.pending, action],
        })),

      ackSync: (ids) => set((s) => ({ pending: s.pending.filter((a) => !ids.includes(a.id)) })),
      discardRejectedWork: () =>
        set((s) => ({
          pendingLessons: s.pendingLessons.filter((item) => !item.quarantine),
          pending: s.pending.filter((action) => !action.quarantine),
        })),
      quarantineSync: (id, code) =>
        set((s) => ({
          pending: s.pending.map((a) =>
            a.id === id && !a.quarantine
              ? { ...a, quarantine: { code, at: new Date().toISOString() } }
              : a,
          ),
        })),
      bindSyncOwner: (id, ownerId) =>
        set((s) => ({
          pending: s.pending.map((action) =>
            action.id === id && !action.ownerId && action.allowInitialBinding
              ? { ...action, ownerId, allowInitialBinding: false }
              : action,
          ),
        })),
      queueLesson: (lesson) => set((s) => ({ pendingLessons: [...s.pendingLessons, lesson] })),
      ackLesson: (operationId) =>
        set((s) => ({
          pendingLessons: s.pendingLessons.filter((item) => item.operationId !== operationId),
        })),
      quarantineLesson: (operationId, code) =>
        set((s) => ({
          pendingLessons: s.pendingLessons.map((item) =>
            item.operationId === operationId && !item.quarantine
              ? { ...item, quarantine: { code, at: new Date().toISOString() } }
              : item,
          ),
        })),
      reconcile: (stats, sentAt) => {
        // A balance confirmed after this request was sent is newer than this reply. Keep it.
        if (sentAt !== undefined && get().confirmedAt > sentAt) return;
        set({
          kiwis: stats.kiwis,
          hearts: stats.hearts,
          ...(stats.streak ? { streak: stats.streak } : {}),
          confirmedAt: Date.now(),
        });
      },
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

      applyShopStats: (stats) =>
        set({ kiwis: stats.kiwis, streak: stats.streak, confirmedAt: Date.now() }),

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
          const prev = s.progress[lessonId] ?? { completed: false, bestScore: null, attempts: 0 };
          const lessonDrafts = { ...s.lessonDrafts };
          delete lessonDrafts[lessonId];
          return {
            lessonDrafts,
            kiwis: s.kiwis + kiwis,
            streak: touchStreak(s.streak, istDayKey()),
            progress: {
              ...s.progress,
              [lessonId]: {
                completed: true,
                bestScore:
                  scorePercent === null
                    ? prev.bestScore
                    : Math.max(prev.bestScore ?? 0, scorePercent),
                attempts: prev.attempts + 1,
              },
            },
          };
        }),

      saveLessonDraft: (lessonId, patch) =>
        set((s) => {
          const prev = s.lessonDrafts[lessonId] ?? EMPTY_DRAFT;
          return { lessonDrafts: { ...s.lessonDrafts, [lessonId]: { ...prev, ...patch(prev) } } };
        }),

      setRadarChoice: (radarChoice) => set({ radarChoice }),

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

      applyShop: (stats) =>
        set({ kiwis: stats.kiwis, owned: stats.owned, confirmedAt: Date.now() }),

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
      version: 1,
      // Old records have no checklist evidence. Never infer answers from lesson completion.
      migrate: (state) => ({ ...(state as AppState), checklists: {} }),
      // Even hydration writes defaults back through setHydrated. A fixture must never touch that record.
      skipHydration: onLabPage(),
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        answers: s.answers,
        isAdult: s.isAdult,
        onboardedAt: s.onboardedAt,
        kiwis: s.kiwis,
        hearts: s.hearts,
        heartsRefillAt: s.heartsRefillAt,
        progress: s.progress,
        lessonDrafts: s.lessonDrafts,
        radarChoice: s.radarChoice,
        activePath: s.activePath,
        checklists: s.checklists,
        activities: s.activities,
        mode: s.mode,
        pending: s.pending,
        pendingLessons: s.pendingLessons,
        confirmedAt: s.confirmedAt,
        leads: s.leads,
        savedSplit: s.savedSplit,
        soundOn: s.soundOn,
        hapticsOn: s.hapticsOn,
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

// Two tabs share one localStorage record. Each tab writes its whole state on every change, so a tab holding an older
// copy would overwrite the other tab's newer balance or queued work on its next write. Reloading the stored state
// first, whenever another tab writes, keeps every tab on the newest record.
export const STORE_KEY = "finanz-india-v1";

export function attachCrossTabSync(target: Pick<Window, "addEventListener">): void {
  target.addEventListener("storage", (event: StorageEvent) => {
    if (event.key === STORE_KEY && !onLabPage()) void useAppStore.persist.rehydrate();
  });
}

if (typeof window !== "undefined") attachCrossTabSync(window);

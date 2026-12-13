import { z } from "zod";

// Shared by the client sync queue and the /api/sync route. Every write is validated here and again in Postgres.

const STAGES = ["student", "first_job", "experienced", "self_employed"] as const;
const GOALS = ["first_sip", "emergency_fund", "credit_score", "payday_gap", "salary_slip"] as const;
const INCOME = ["lt_25k", "25k_50k", "50k_1l", "gt_1l", "undisclosed"] as const;

export const onboardingActionSchema = z.object({
  type: z.literal("onboarding"),
  id: z.string().min(1).max(64),
  ownerId: z.uuid(),
  answers: z.object({
    stage: z.enum(STAGES).optional(),
    acquisitionSource: z.enum(["direct", "campus", "community"]).optional(),
    goal: z.enum(GOALS).optional(),
    incomeBand: z.enum(INCOME).optional(),
    name: z.string().trim().min(1).max(40).optional(),
    payday: z.number().int().min(1).max(31).optional(),
    isAdult: z.literal(true),
    onboardedAt: z.iso.datetime(),
  }),
});

export const syncBodySchema = z.object({
  actions: z.array(onboardingActionSchema).min(1).max(50),
});

export type SyncBody = z.infer<typeof syncBodySchema>;

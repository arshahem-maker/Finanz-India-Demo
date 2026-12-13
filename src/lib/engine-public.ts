import { z } from "zod";

/** The only fields that may leave the server for the public Engine. Anything else fails the parse. */
// Only the explicitly allowlisted, suppression-protected learning counts leave the server.
export const safeOverview = z.object({
  window_days: z.literal(30), classification: z.literal("unclassified_demo"),
  learners_active: z.number().int().nonnegative().nullable(),
  meaningful_actions: z.number().int().nonnegative().nullable(),
  repeat_learners: z.number().int().nonnegative().nullable(),
  sources: z.object({ direct: z.number().int().nonnegative(), campus: z.number().int().nonnegative(), community: z.number().int().nonnegative(), unknown: z.number().int().nonnegative() }).strict().nullable(),
  retention: z.object({ d1: z.object({ eligible: z.number().int().positive(), returned: z.number().int().nonnegative() }).strict().nullable(), d7: z.object({ eligible: z.number().int().positive(), returned: z.number().int().nonnegative() }).strict().nullable(), d30: z.object({ eligible: z.number().int().positive(), returned: z.number().int().nonnegative() }).strict().nullable() }).strict(),
}).strict();

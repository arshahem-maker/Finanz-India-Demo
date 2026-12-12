import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import "server-only";

import { adminClient, sessionUserId } from "@/lib/server/session";

const bodySchema = z
  .object({
    name: z.string().trim().min(1).max(40).nullable(),
    stage: z.enum(["student", "first_job", "experienced", "self_employed"]),
    goal: z.enum(["first_sip", "emergency_fund", "credit_score", "payday_gap", "salary_slip"]),
    incomeBand: z.enum(["lt_25k", "25k_50k", "50k_1l", "gt_1l", "undisclosed"]),
  })
  .partial();

/** PATCH /api/profile: the signed-in visitor edits their own profile. The user id comes from the session. */
export async function PATCH(request: NextRequest) {
  const userId = await sessionUserId();
  if (!userId) {
    return NextResponse.json({ error: { code: "unauthorised", message: "Sign in first" } }, { status: 401 });
  }
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: { code: "invalid_request", message: "Check the profile fields" } }, { status: 400 });
  }
  const b = parsed.data;
  const patch = {
    ...(b.name !== undefined ? { display_name: b.name } : {}),
    ...(b.stage !== undefined ? { stage: b.stage } : {}),
    ...(b.goal !== undefined ? { goal: b.goal } : {}),
    ...(b.incomeBand !== undefined ? { income_band: b.incomeBand } : {}),
  };
  const { error } = await adminClient().from("profiles").update(patch).eq("id", userId);
  if (error) {
    console.error("Profile update failed:", error.message);
    return NextResponse.json({ error: { code: "update_failed", message: "Could not save your profile" } }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}

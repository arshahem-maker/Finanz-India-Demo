import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { adminClient, sessionUserId } from "@/lib/server/session";

const bodySchema = z.object({ confirm: z.literal("DELETE") });

/**
 * POST /api/me/delete: erase the signed-in visitor (DPDP). Deleting the auth user cascades to
 * profile, stats, progress, answers, consents, leads, nudges and events. Returns 204.
 */
export async function POST(request: NextRequest) {
  const userId = await sessionUserId();
  if (!userId) {
    return NextResponse.json({ error: { code: "unauthorised", message: "Sign in first" } }, { status: 401 });
  }
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: { code: "confirm_required", message: 'Send {"confirm":"DELETE"}' } }, { status: 400 });
  }

  const { error } = await adminClient().auth.admin.deleteUser(userId);
  if (error) {
    console.error("Delete failed:", error.message);
    return NextResponse.json({ error: { code: "delete_failed", message: "Could not delete your data" } }, { status: 500 });
  }
  return new NextResponse(null, { status: 204 });
}

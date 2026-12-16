import { connection, NextResponse } from "next/server";

import { releaseFromEnv } from "@/lib/release";

/** Public release identity: commit SHA and environment only. Rendered per request, never cached. */
export async function GET() {
  await connection();
  return NextResponse.json(releaseFromEnv(process.env), {
    headers: { "Cache-Control": "no-store" },
  });
}

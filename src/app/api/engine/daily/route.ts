import { connection, NextResponse } from "next/server";

/** Daily counts are withheld until small cells and overlapping breakdowns are protected. */
export async function GET() {
  await connection();
  return NextResponse.json(
    { error: { code: "unavailable", message: "Daily demo data is being updated." } },
    { status: 503, headers: { "cache-control": "no-store" } },
  );
}

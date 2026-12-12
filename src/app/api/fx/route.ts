import { NextResponse } from "next/server";

import { ECB_DAILY_URL, parseEcbInrRate } from "@/lib/fx";

// Cached for a day: the ECB publishes one reference rate per working day.
export async function GET() {
  try {
    const res = await fetch(ECB_DAILY_URL, { next: { revalidate: 86_400 } });
    if (!res.ok) throw new Error(`ECB responded ${res.status}`);
    const rate = parseEcbInrRate(await res.text());
    if (!rate) throw new Error("INR rate not found in ECB file");
    return NextResponse.json(rate, { headers: { "cache-control": "public, max-age=3600" } });
  } catch (error) {
    console.error("fx: live rate unavailable", error instanceof Error ? error.message : error);
    return NextResponse.json(
      { error: { code: "fx_unavailable", message: "Live rate unavailable." } },
      { status: 503 },
    );
  }
}

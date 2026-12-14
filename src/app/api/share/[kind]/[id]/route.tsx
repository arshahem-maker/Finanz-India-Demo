/* eslint-disable @next/next/no-img-element -- ImageResponse renders this JSX to a PNG; next/image does not apply */
import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";

import { getLesson } from "@/content/lessons";
import { SHARE_EMOJI } from "@/content/share-emoji.generated";

// Share images (MASTER_PROMPT_V2 §12.8): 1080×1920 for Instagram and WhatsApp Status.
// kind=results&id=<lesson id>&accuracy=<0-100>&kiwis=<0-1000>, or kind=streak&id=<days 1-365>.
// Inputs are validated; nothing personal is read or drawn.

const cheer = (accuracy: number | null) =>
  accuracy === null || accuracy >= 80 ? "Shabaash! 🎉" : accuracy >= 50 ? "Ek dum sahi direction!" : "Practice makes paisa. Try Review!";

function intParam(value: string | null, min: number, max: number): number | null {
  if (value === null || !/^\d+$/.test(value)) return null;
  const n = Number(value);
  return n >= min && n <= max ? n : null;
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ kind: string; id: string }> }) {
  const { kind, id } = await params;
  const url = new URL(req.url);
  const frame = (children: React.ReactNode) =>
    new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "140px 96px 120px",
            background: "radial-gradient(circle at 50% 18%, #1E7A12 0%, #0E2A07 55%, #081E03 100%)",
            color: "#ffffff",
            fontFamily: "sans-serif",
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: 40, letterSpacing: 8, color: "#88E649", fontWeight: 700 }}>FINANZ INDIA</div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: "100%" }}>{children}</div>
          <div style={{ fontSize: 30, color: "rgba(255,255,255,0.6)" }}>finanz-india-demo.vercel.app · Education only</div>
        </div>
      ),
      { width: 1080, height: 1920 },
    );

  if (kind === "results") {
    const lesson = getLesson(id);
    if (!lesson) return new Response("Not found", { status: 404 });
    const accuracy = intParam(url.searchParams.get("accuracy"), 0, 100);
    const kiwis = intParam(url.searchParams.get("kiwis"), 0, 1000) ?? 0;
    return frame(
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 40 }}>
        <img src={SHARE_EMOJI["direct-hit"]} width={260} height={260} alt="" />
        <div style={{ fontSize: 84, fontWeight: 800, lineHeight: 1.05 }}>Your results</div>
        <div style={{ fontSize: 40, color: "rgba(255,255,255,0.85)" }}>{lesson.title}</div>
        <div style={{ display: "flex", gap: 48 }}>
          <div style={{ fontSize: 120, fontWeight: 800, color: "#88E649" }}>{accuracy === null ? "Done" : `${accuracy}%`}</div>
          <div style={{ fontSize: 120, fontWeight: 800, color: "#88E649" }}>{`+${kiwis}`}</div>
        </div>
        <div style={{ fontSize: 44, fontWeight: 700 }}>{cheer(accuracy)}</div>
      </div>,
    );
  }

  if (kind === "streak") {
    const days = intParam(id, 1, 365);
    if (days === null) return new Response("Not found", { status: 404 });
    return frame(
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 40 }}>
        <img src={SHARE_EMOJI.fire} width={280} height={280} alt="" />
        <div style={{ fontSize: 132, fontWeight: 800, lineHeight: 1.02, color: "#88E649" }}>{`${days}-day streak!`}</div>
        <div style={{ fontSize: 40, color: "rgba(255,255,255,0.85)" }}>Come back tomorrow to keep it going.</div>
      </div>,
    );
  }

  return new Response("Not found", { status: 404 });
}

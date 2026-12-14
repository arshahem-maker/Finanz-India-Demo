import { BRAND } from "@/lib/brand-colors";
import { ImageResponse } from "next/og";

export const alt = "Finanz India (demo): from first salary to first SIP";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Social card (MASTER_PROMPT §8.14): dark aurora, the wordmark, the tagline and a phone silhouette. */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "72px 88px",
          background: `radial-gradient(circle at 85% 15%, ${BRAND.forestMid} 0%, ${BRAND.forestDeep} 55%, ${BRAND.forestBlack} 100%)`,
          color: BRAND.white,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 24, maxWidth: 680 }}>
          <div style={{ fontSize: 30, letterSpacing: 6, color: BRAND.lime, fontWeight: 700 }}>FINANZ INDIA</div>
          <div style={{ fontSize: 76, fontWeight: 800, lineHeight: 1.02 }}>From first salary to first SIP</div>
          <div style={{ fontSize: 26, color: "rgba(255,255,255,0.75)" }}>Learn to invest in short lessons. Education only.</div>
          <div style={{ fontSize: 20, color: "rgba(255,255,255,0.55)" }}>Prototype, not an official Finanz release.</div>
        </div>
        <div
          style={{
            width: 260,
            height: 520,
            borderRadius: 40,
            border: "10px solid rgba(255,255,255,0.18)",
            background: `linear-gradient(180deg, ${BRAND.forest} 0%, ${BRAND.forestDeep} 100%)`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 18,
          }}
        >
          <div style={{ width: 120, height: 120, borderRadius: 60, background: BRAND.lime }} />
          <div style={{ width: 180, height: 14, borderRadius: 7, background: "rgba(255,255,255,0.35)" }} />
          <div style={{ width: 140, height: 14, borderRadius: 7, background: "rgba(255,255,255,0.2)" }} />
        </div>
      </div>
    ),
    size,
  );
}

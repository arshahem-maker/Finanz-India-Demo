import { BRAND } from "@/lib/brand-colors";
import type { MetadataRoute } from "next";

/** PWA manifest (MASTER_PROMPT §8.14). Installable, no service worker. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Finanz India (demo)",
    short_name: "Finanz",
    description: "Learn to invest in India, one short lesson at a time. Education only.",
    start_url: "/home",
    display: "standalone",
    background_color: BRAND.white,
    theme_color: BRAND.forest,
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-512-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}

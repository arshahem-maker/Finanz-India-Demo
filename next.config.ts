import { fileURLToPath } from "node:url";

import type { NextConfig } from "next";

// Security headers (MASTER_PROMPT §8.14). The CSP allows Supabase only; the Gemini endpoint is called from
// the server, so it does not need to be listed here.
const SUPABASE_ORIGIN = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const csp = [
  "default-src 'self'",
  "worker-src 'self' blob:",
  // 'unsafe-eval' is only needed by the development server's hot reload, never in production builds.
  `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === "production" ? "" : " 'unsafe-eval'"}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  `connect-src 'self' ${SUPABASE_ORIGIN} ${SUPABASE_ORIGIN.replace(/^https:/, "wss:")}`.trim(),
  "frame-ancestors 'self'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Content-Security-Policy", value: csp },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  // Route renames from MASTER_PROMPT_V2 §9.0. Permanent (308) so old links and bookmarks keep working.
  // Query strings pass through (for example /practice?from=... keeps its return link).
  async redirects() {
    return [
      { source: "/learn", destination: "/academy", permanent: true },
      { source: "/tools", destination: "/academy?tab=practice", permanent: true },
      { source: "/tools/:tool", destination: "/academy/practice/:tool", permanent: true },
      { source: "/ask", destination: "/ai", permanent: true },
      { source: "/practice", destination: "/review", permanent: true },
    ];
  },
  partialPrefetching: true,
  turbopack: {
    // Pin the root to this project so a stray lockfile higher up cannot change the build.
    root: fileURLToPath(new URL(".", import.meta.url)),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

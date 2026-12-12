#!/usr/bin/env node
// WCAG 2.x contrast check for every foreground/background pair the UI uses (MASTER_PROMPT §7.7, §14).
// Body text needs 4.5:1. Large or decorative text (display type, icons, big numerals) needs 3:1.
// Exits 1 on any failure.

const C = {
  lime500: "#88E649",
  lime300: "#BFF29C",
  lime100: "#EAF9DD",
  lime50: "#F4FCEE",
  forest900: "#0B2106",
  forest700: "#17380E",
  grass600: "#0A8A00",
  ink900: "#10200B",
  ink500: "#4B5B45",
  surface: "#FFFFFF",
  surface2: "#F6F8F4",
  danger: "#E5484D",
  white: "#FFFFFF",
};

// [label, foreground, background, minimum ratio, note]
const PAIRS = [
  ["button label on lime", C.forest700, C.lime500, 4.5, "primary LimeButton"],
  ["lime on forest (dark screens)", C.lime500, C.forest700, 4.5, "NOT-FOUND headings, results"],
  ["pale lime on forest", C.lime300, C.forest700, 4.5, "section copy on dark"],
  ["white on forest", C.white, C.forest700, 4.5, "dark body copy"],
  ["white on forest-900", C.white, C.forest900, 4.5, "aurora base"],
  ["forest on lime-100 (tags)", C.forest700, C.lime100, 4.5, "SectionTag"],
  ["ink on white", C.ink900, C.surface, 4.5, "body copy"],
  ["ink-500 on white", C.ink500, C.surface, 4.5, "secondary copy"],
  ["ink-500 on surface-2", C.ink500, C.surface2, 4.5, "app background copy"],
  ["forest on surface-2", C.forest700, C.surface2, 4.5, "app headings"],
  ["lime-500 on forest-900 (large)", C.lime500, C.forest900, 3, "decorative display type"],
  ["white on grass-600 (large)", C.white, C.grass600, 3, "big green cards, display type"],
  ["danger on white (large)", C.danger, C.surface, 3, "error icons only, never body text"],
];

function luminance(hex) {
  const n = hex.replace("#", "");
  const channels = [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16) / 255);
  const [r, g, b] = channels.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

let failed = 0;
for (const [label, fg, bg, min, note] of PAIRS) {
  const r = ratio(fg, bg);
  const pass = r >= min;
  if (!pass) failed += 1;
  console.log(
    `${pass ? "PASS" : "FAIL"}  ${r.toFixed(2).padStart(5)}:1  need ${min}:1  ${label}  (${note})`,
  );
}

if (failed > 0) {
  console.error(`contrast:check FAILED: ${failed} pair(s) below the required ratio.`);
  process.exit(1);
}
console.log(`contrast:check OK (${PAIRS.length} pairs)`);

/**
 * Literal brand colours for the few places where Tailwind tokens cannot reach: the web-app manifest,
 * theme-colour metadata, Open Graph images (satori), the presenter QR code and canvas confetti.
 * Everything else uses the tokens in src/app/globals.css. Keep these values in step with those tokens.
 */
export const BRAND = {
  forest: "#17380e", // --color-forest
  forestMid: "#1e7a12", // --color-forest-500
  forestDeep: "#0e2a07", // --color-forest-800
  forestBlack: "#0b2106", // --color-forest-900
  lime: "#88e649", // --color-lime-500
  limeSoft: "#bff29c", // --color-lime-300
  saffron: "#ff9933", // --color-saffron
  white: "#ffffff", // --color-surface
} as const;

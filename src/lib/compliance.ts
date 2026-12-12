// Compliance checker (MASTER_PROMPT §2 rule 6, §8.10, §9.1). Used by content tests and by the Ask answer filter.
// It blocks advice, guarantees, return predictions, and named funds, banks, brokers and cards.

const BANNED_PATTERNS: { label: string; re: RegExp }[] = [
  { label: "guarantee", re: /\bguarant(ee|eed|ees|y)\b/i },
  { label: "risk-free", re: /\brisk[- ]free\b/i },
  { label: "best-ranking", re: /\bbest (fund|stock|share|broker|card|bank|scheme)s?\b/i },
  { label: "buy/sell imperative", re: /\byou should (buy|sell)\b|\b(buy|sell) (now|this|it)\b/i },
  {
    label: "return prediction",
    re: /\b(will|would) (grow|double|return)\b|\breturns? of \d+(\.\d+)?%/i,
  },
  { label: "live price", re: /\b(live|today'?s) (price|quote|nav)\b/i },
  {
    label: "named institution",
    re: /\b(zerodha|groww|upstox|angel one|paytm money|hdfc|icici|sbi|axis bank|kotak|motilal|nifty|sensex|amfi scheme)\b/i,
  },
];

/** Returns the labels of every rule the text breaks. An empty list means the text passes. */
export function complianceViolations(text: string): string[] {
  return BANNED_PATTERNS.filter((rule) => rule.re.test(text)).map((rule) => rule.label);
}

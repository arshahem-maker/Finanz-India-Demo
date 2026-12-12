// The tools catalogue. Plain data, so server pages can check slugs without importing client code.
export const TOOL_LIST = [
  { slug: "sip", title: "SIP calculator", blurb: "See how a monthly habit grows, with an assumed rate." },
  { slug: "splitter", title: "Salary-day splitter", blurb: "Split take-home pay into four buckets." },
  { slug: "emergency", title: "Emergency fund target", blurb: "Three to six months of essentials, in rupees." },
  { slug: "credit", title: "Credit readiness check", blurb: "Five questions about habits. No credit score." },
] as const;

export type ToolSlug = (typeof TOOL_LIST)[number]["slug"];

export function isToolSlug(value: string): value is ToolSlug {
  return TOOL_LIST.some((tool) => tool.slug === value);
}

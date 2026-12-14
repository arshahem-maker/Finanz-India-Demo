import type { EmojiName } from "./emoji-manifest";

// Money news, explained (MASTER_PROMPT_V2 §9.11). Each article is built only from facts already in the register,
// so it adds no numbers of its own. "As of" is the date on the cited source. More articles need sourced facts first.
export interface NewsArticle {
  id: string;
  title: string;
  dek: string;
  icon: EmojiName;
  tint: "mint" | "peach" | "lilac" | "sky";
  asOf: string;
  paragraphs: string[];
  factId: string;
  meaning: { icon: EmojiName; text: string }[];
}

export const NEWS: readonly NewsArticle[] = [
  {
    id: "news-who-can-advise",
    title: "Who can give you investing advice?",
    dek: "Regulated firms are not allowed to work with people who give advice without registering.",
    icon: "bell",
    tint: "sky",
    asOf: "SEBI circulars, Oct 2024 and Jan 2025",
    paragraphs: [
      "Plenty of people online talk about money. Some are qualified, and some are not.",
      "SEBI's rules bar regulated entities from working with unregistered people who give advice or make return claims. If a person has no registration, the firms you deal with should not be working with them.",
      "A registration check takes a minute, and it tells you more than a confident video does.",
    ],
    factId: "F-09",
    meaning: [
      { icon: "check-mark-button", text: "Check the registration of anyone who offers advice" },
      { icon: "prohibited", text: "Be wary of anyone who promises returns" },
      { icon: "magnifying-glass", text: "Ask who is paid, and how, before you act" },
    ],
  },
  {
    id: "news-data-rights",
    title: "Your data rights, from 2027",
    dek: "The DPDP Rules set how companies handle your personal data. Most duties start in May 2027.",
    icon: "warning",
    tint: "lilac",
    asOf: "MeitY / PIB, Nov 2025",
    paragraphs: [
      "India's data protection rules were notified in November 2025. The core obligations for companies apply from 13 May 2027.",
      "The rules are about personal data: what a company collects, why, and how it keeps it safe.",
      "Until then, read what a company says it does with your data before you share anything, and share only what a step needs.",
    ],
    factId: "F-11",
    meaning: [
      { icon: "magnifying-glass", text: "Read what a company says it does with your data" },
      { icon: "prohibited", text: "Share only what a step needs" },
      { icon: "wrench", text: "Use the Privacy centre to download or erase your data here" },
    ],
  },
  {
    id: "news-small-starts",
    title: "Why small starts are real starts",
    dek: "Some fund houses accept small monthly SIPs from first-time investors. Conditions vary.",
    icon: "seedling",
    tint: "mint",
    asOf: "AMFI, Apr 2025 to Mar 2026",
    paragraphs: [
      "A SIP is a fixed amount put in every month. Under the small-ticket framework, some fund houses accept small amounts from first-time investors.",
      "Millions of people start this way: in the year to March 2026, about 7.2 crore new SIPs were registered.",
      "Minimum amounts and conditions differ by fund house, so check the terms before you start.",
    ],
    factId: "F-05",
    meaning: [
      { icon: "calendar", text: "Pick a date that suits your salary, and keep it" },
      { icon: "check-mark-button", text: "Check the minimum amount and the terms first" },
      { icon: "hourglass", text: "A small habit is still a habit" },
    ],
  },
];

export function getNews(id: string): NewsArticle | undefined {
  return NEWS.find((n) => n.id === id);
}

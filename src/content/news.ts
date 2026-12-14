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
  {
    id: "news-inflation-target",
    title: "What the 4% inflation target means for you",
    dek: "The RBI aims to keep inflation near 4%, within a band from 2% to 6%.",
    icon: "chart-increasing",
    tint: "peach",
    asOf: "RBI, Monetary Policy overview; Government notification, Mar 2026",
    paragraphs: [
      "Inflation is how fast prices rise. The RBI aims to keep it near 4%, with a tolerance band from 2% to 6%.",
      "In March 2026 the Government renewed that target for five more years, to March 2031.",
      "If your savings grow more slowly than prices, they buy less each year. That is why the first lesson starts with inflation.",
    ],
    factId: "F-14",
    meaning: [
      { icon: "money-bag", text: "Ask whether your money grows faster than prices" },
      { icon: "open-book", text: "Read the first lesson for the rupee maths" },
      { icon: "hourglass", text: "Inflation works slowly, so the sooner you start, the better" },
    ],
  },
  {
    id: "news-upi-ten-years",
    title: "UPI turns ten: the habit worth keeping",
    dek: "Payments on UPI now run to over 2,400 crore a month. Checking who you pay is the habit that matters.",
    icon: "mobile-phone",
    tint: "sky",
    asOf: "NPCI, UPI product statistics, Nov 2026",
    paragraphs: [
      "UPI processed about 2,472 crore transactions in November 2026, according to NPCI's published statistics.",
      "Speed is the point, and scams are the risk. The RBI's Financial Literacy Week 2026 theme was 'KYC: your first step to safe banking'.",
      "Before you pay or approve a request, check the name and the reason on the screen.",
    ],
    factId: "F-16",
    meaning: [
      { icon: "check-mark-button", text: "Check the name on the screen before you pay" },
      { icon: "prohibited", text: "Never share an OTP or PIN with anyone" },
      { icon: "bank", text: "Know your bank's official helpline" },
    ],
  },
  {
    id: "news-provident-fund-rate",
    title: "A steady 8.25% for 2025-26",
    dek: "The rate on employees' provident fund accounts stayed at 8.25% for the year, after a recommendation and a ratification.",
    icon: "seedling",
    tint: "lilac",
    asOf: "PIB, 2 Mar 2026; The Hindu, 18 Jun 2026",
    paragraphs: [
      "The interest rate on employees' provident fund (EPF) accounts is 8.25% for 2025-26.",
      "The Central Board of Trustees recommended it in March 2026, and the Finance Ministry ratified it in June 2026.",
      "The rate is set each year and can change. Your own balance and interest are shown in the official EPFO portal.",
    ],
    factId: "F-15",
    meaning: [
      { icon: "calendar", text: "The rate is set each year, so check it each year" },
      { icon: "magnifying-glass", text: "Look up your own balance on the official portal" },
      { icon: "seedling", text: "Retirement saving starts with knowing your balance" },
    ],
  },
];

export function getNews(id: string): NewsArticle | undefined {
  return NEWS.find((n) => n.id === id);
}

import { cardSchema, type LessonCard } from "./schema";

// Stories (MASTER_PROMPT §9.2): five cards each, shown as bubbles on Home. Same card types as lessons.
export interface Story {
  id: string;
  title: string;
  cards: LessonCard[];
}

export const STORIES: readonly Story[] = [
  {
    id: "story-myth-of-the-day",
    title: "Myth of the day",
    cards: [
      { type: "intro", title: "MYTH OF THE DAY", body: "Money myths spread fast. Let's test one today." },
      { type: "mythfact", title: "YOU NEED LAKHS TO START", myth: "You need lakhs to start investing.", fact: "Some fund houses accept small monthly SIPs from first-time investors. Conditions apply.", sourceId: "F-06" },
      { type: "mythfact", title: "BEATING THE MARKET IS EASY", myth: "Skilled traders reliably beat the market.", fact: "SEBI's study found most individual F&O traders lost money in FY26.", sourceId: "F-01" },
      { type: "concept", title: "WHY MYTHS STICK", body: "Stories of big wins get shared. Losses stay quiet. Ask what the full record shows before you believe a single example." },
      { type: "summary", title: "CHECK BEFORE YOU BELIEVE", takeaways: ["Ask for the full record, not one win.", "Small starts are real starts.", "Check claims against official data."], nextUp: "Back to Home" },
    ],
  },
  {
    id: "story-scam-shield",
    title: "Scam shield",
    cards: [
      { type: "intro", title: "SCAM SHIELD", body: "Scammers copy real brands and real urgency. Here is how to spot them in under a minute." },
      { type: "concept", title: "THE SIGNS", body: "Sure-profit promises, pressure to act now, requests for OTPs or UPI PINs, and links that ask you to log in." },
      { type: "concept", title: "THE CHECK", body: "Before you act, check registration with SEBI, and use only official bank channels for KYC." , sourceId: "F-10"},
      { type: "mythfact", title: "IT CAME FROM MY BANK", myth: "A message that names my bank must be genuine.", fact: "Names and logos can be copied. Call the number on your bank's official website instead.", sourceId: "F-10" },
      { type: "summary", title: "PAUSE, CHECK, THEN ACT", takeaways: ["Never share an OTP or UPI PIN.", "Verify through official channels.", "Report suspicious messages to your bank."], nextUp: "Open the shield lessons" },
    ],
  },
  {
    id: "story-market-explained",
    title: "What is an index?",
    cards: [
      { type: "intro", title: "MARKETS, SIMPLY", body: "You will hear 'the market went up' every day. Let's explain the words behind it. No live prices here." },
      { type: "concept", title: "WHAT AN INDEX IS", body: "An index is a basket of shares chosen by a rule, used to show how a group of companies is doing as a whole.", glossary: "Index fund" },
      { type: "concept", title: "WHY LAGGED DATA", body: "Educators may use only market data that is at least three months old. That keeps learning about ideas, not about today's prices.", sourceId: "F-09" },
      { type: "concept", title: "READ A HEADLINE", body: "A headline about one day's move is a snapshot. Look for the period it covers and the context before you draw a conclusion." },
      { type: "summary", title: "UNDERSTAND THE WORDS", takeaways: ["An index is a basket, not a prediction.", "Headlines cover short windows.", "Learn the terms before you act on them."], nextUp: "Read the SIP lessons" },
    ],
  },
  {
    id: "story-global",
    title: "Global",
    cards: [
      { type: "intro", title: "Money around the world", body: "Every country has its own money habits. Here are three ideas that travel well, explained for India." },
      { type: "concept", title: "Prices rise almost everywhere", body: "In most countries, prices tend to rise over time. The pace changes from place to place and year to year, so compare it with your own salary increase." },
      { type: "concept", title: "Currencies move too", body: "When the rupee buys less of another currency, things you import can cost more, such as travel or gadgets. It helps to know this even if you never travel." },
      { type: "mythfact", title: "Foreign markets always do better", myth: "Markets abroad always do better than the market in India.", fact: "No market does best every year. Results differ by place and period, and past results do not show what comes next." },
      { type: "summary", title: "Think widely, check locally", takeaways: ["Prices change everywhere, at different speeds.", "A weaker rupee can make imports dearer.", "No single place wins every year."], nextUp: "Back to Home" },
    ],
  },
];

export function getStory(id: string): Story | undefined {
  return STORIES.find((s) => s.id === id);
}

export const STORY_IDS = STORIES.map((s) => s.id);

// Parsed once at import, so a malformed story fails the build and the tests.
for (const story of STORIES) {
  for (const card of story.cards) cardSchema.parse(card);
}

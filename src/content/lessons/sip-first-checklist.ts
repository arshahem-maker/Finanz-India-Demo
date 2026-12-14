import type { Lesson } from "../schema";

// KYC checklist lesson (MASTER_PROMPT §9.2, path item 5). Ends with a checklist and a summary that leads to the offer.
export const sipFirstChecklist: Lesson = {
  id: "sip-first-checklist",
  title: "✅ Your first SIP checklist",
  pathId: "sip-path",
  minutes: 3,
  cards: [
    {
      type: "intro",
      title: "Your first SIP checklist",
      body: "Before you start a SIP, a few things are worth having ready. This list walks you through them one at a time.",
    },
    {
      type: "emojiList",
      title: "What you'll learn",
      items: [
        { icon: "check-mark-button", text: "What you need before a first SIP" },
        { icon: "seedling", text: "Why starting small is a real start" },
        { icon: "calendar", text: "What to review before you apply" },
      ],
    },
    {
      type: "concept",
      title: "What you need to start",
      body: "A provider will explain its current identity verification and payment requirements. You may need a PAN and a bank account. Nomination choices and payment methods depend on the applicable rules and provider.",
      glossary: "KYC",
      sourceId: "F-10",
    },
    {
      type: "mythfact",
      title: "The small start",
      myth: "The minimum is always big.",
      fact: "Under the small-ticket SIP framework, some fund houses accept small monthly SIPs from first-time investors. Conditions apply and vary by fund house.",
      sourceId: "F-06",
    },
    {
      type: "checklist",
      id: "first-sip-checklist",
      title: "Review before you apply",
      items: [
        { id: "pan", label: "PAN card" },
        { id: "aadhaar-mobile", label: "Check the provider's identity verification options" },
        { id: "bank", label: "Bank account in your name" },
        { id: "nominee", label: "Understand nomination and available choices" },
        { id: "upi-autopay", label: "Review the available payment methods" },
      ],
    },
    {
      type: "summary",
      title: "You're ready to look",
      takeaways: [
        "Check the provider's current requirements before applying.",
        "A small monthly amount can be a starting point, if it fits your budget.",
        "Education stays free. The partner does the investing.",
      ],
      nextUp: "Look at a partner offer",
    },
  ],
};

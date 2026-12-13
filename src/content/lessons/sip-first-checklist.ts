import type { Lesson } from "../schema";

// KYC checklist lesson (MASTER_PROMPT §9.2, path item 5). Ends with a checklist and a summary that leads to the offer.
export const sipFirstChecklist: Lesson = {
  id: "sip-first-checklist",
  title: "Your first SIP checklist",
  pathId: "sip-path",
  minutes: 3,
  cards: [
    {
      type: "concept",
      title: "WHAT YOU NEED TO START",
      body: "A provider will explain its current identity verification and payment requirements. You may need a PAN and a bank account. Nomination choices and payment methods depend on the applicable rules and provider.",
      glossary: "KYC",
      sourceId: "F-10",
    },
    {
      type: "mythfact",
      title: "THE SMALL START",
      myth: "The minimum is always big.",
      fact: "Under the small-ticket SIP framework, some fund houses accept small monthly SIPs from first-time investors. Conditions apply and vary by fund house.",
      sourceId: "F-06",
    },
    {
      type: "checklist",
      id: "first-sip-checklist",
      title: "REVIEW BEFORE YOU APPLY",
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
      title: "YOU'RE READY TO LOOK",
      takeaways: [
        "Check the provider's current requirements before applying.",
        "A small monthly amount can be a starting point, if it fits your budget.",
        "Education stays free. The partner does the investing.",
      ],
      nextUp: "Look at a partner offer",
    },
  ],
};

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
      body: "To open an investing account in India you usually need a PAN, a mobile number linked to your Aadhaar, a bank account, and a nominee. A UPI AutoPay mandate then handles the monthly amount.",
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
      title: "TICK WHAT YOU HAVE",
      items: [
        { id: "pan", label: "PAN card" },
        { id: "aadhaar-mobile", label: "Mobile number linked to Aadhaar" },
        { id: "bank", label: "Bank account in your name" },
        { id: "nominee", label: "Nominee decided" },
        { id: "upi-autopay", label: "UPI AutoPay set up for the monthly amount" },
      ],
    },
    {
      type: "summary",
      title: "YOU'RE READY TO LOOK",
      takeaways: [
        "Gather the five items before you open an account.",
        "Start small. A small monthly amount is a real start.",
        "Education stays free. The partner does the investing.",
      ],
      nextUp: "Look at a partner offer",
    },
  ],
};

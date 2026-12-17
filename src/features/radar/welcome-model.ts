import { z } from "zod";
export const nickname = z
  .string()
  .trim()
  .min(1)
  .max(32)
  .regex(/^[\p{L}\p{M}\p{N} .’'!?-]+$/u)
  .regex(/[\p{L}\p{N}]/u);
export const profile = z
  .object({
    name: nickname,
    topic: z.number().int().min(0).max(3).nullable(),
    step: z.enum(["name", "choose", "exercise", "done"]),
  })
  .strict()
  .refine((p) => p.step !== "exercise" || p.topic !== null);
export type Profile = z.infer<typeof profile>;
export const initial = (it: boolean): Profile => ({
  name: "Kiwi",
  topic: null,
  step: it ? "name" : "choose",
});
export function restore(raw: string | null): Profile | null {
  try {
    return profile.safeParse(JSON.parse(raw ?? "null")).data ?? null;
  } catch {
    return null;
  }
}
type Problem = {
  title: string;
  question: string;
  options: [string, string];
  correct: 0 | 1;
  why: string;
};
export const problems: Record<"it" | "in", Problem[]> = {
  in: [
    {
      title: "Make my salary last",
      question:
        "Your first pay is ₹35,000. Rent takes ₹11,000, bills ₹2,500 and groceries ₹6,500. How much is left before other costs?",
      options: ["₹15,000", "₹24,000"],
      correct: 0,
      why: "Rent, bills and groceries add up to ₹20,000. That leaves ₹15,000 for everything else, including travel and unexpected expenses.",
    },
    {
      title: "Understand my first SIP",
      question:
        "You set aside ₹500 a month for a sample SIP (systematic investment plan). After six payments, what do you know?",
      options: ["The final value is ₹3,000", "I paid in ₹3,000"],
      correct: 1,
      why: "Six payments of ₹500 total ₹3,000. The value of the investment can rise or fall. A schedule does not guarantee a return.",
    },
    {
      title: "Check a suspicious message",
      question:
        "A message promises a refund if you share a payment PIN. What is the safer response?",
      options: ["Stop and check independently", "Reply to the sender with my PIN"],
      correct: 0,
      why: "Keep the PIN private. Open the official app yourself to check payment activity. Ignore links and numbers in the message.",
    },
    {
      title: "Get a handle on repayments",
      question:
        "Two monthly instalments are ₹3,000 and ₹4,500. How much of a ₹30,000 salary do they take together?",
      options: ["15%", "25%"],
      correct: 1,
      why: "Together they cost ₹7,500. Divide by ₹30,000 to get one quarter. This describes the example and says nothing about loan eligibility.",
    },
  ],
  it: [
    {
      title: "Arrivare a fine mese",
      question:
        "Ricevi 1.800 €. Tra affitto e bollette spendi 885 €. Quanto resta prima della spesa?",
      options: ["915 €", "1.080 €"],
      correct: 0,
      why: "Sottrai 885 € da 1.800 €. Restano 915 € per la spesa e le altre uscite.",
    },
    {
      title: "Capire gli investimenti",
      question: "Versi 50 € al mese per sei mesi in un investimento. Che cosa sai con certezza?",
      options: ["Il valore finale è 300 €", "Ho versato 300 €"],
      correct: 1,
      why: "Sei versamenti da 50 € fanno 300 €. Il valore dell’investimento può salire o scendere.",
    },
    {
      title: "Riconoscere una truffa",
      question: "Un messaggio ti chiede il PIN per ricevere un rimborso. Cosa fai?",
      options: ["Verifico dall’app ufficiale", "Invio il PIN"],
      correct: 0,
      why: "Tieni il PIN per te. Apri direttamente l’app ufficiale senza seguire link nel messaggio.",
    },
    {
      title: "Gestire le rate",
      question: "Paghi due rate mensili da 150 € e 300 €. Quanto pesano su 1.800 €?",
      options: ["15%", "25%"],
      correct: 1,
      why: "450 € su 1.800 € sono un quarto del reddito. È un esempio, non una valutazione del credito.",
    },
  ],
};

# Demo script (two minutes)

Open https://finanz-india-demo.vercel.app on a laptop, then on a phone (or a 390×844 window). No sign-in is needed.
Written for: the case reviewer, watching the screen.

## 0:00 — The idea (15 seconds)

"Finanz teaches first-salary Indians to invest in five minutes a day. It never charges learners. It earns when a
partner activates an account. This prototype shows the whole loop."

Show `/about` for the sourced problem facts: 19% of demat accounts active, more SIPs stopped than started.

## 0:15 — Learn (30 seconds)

1. `/start`: three questions, auto-advance. Note the 18+ gate.
2. `/home`: one next step (the journey card), the payday countdown, the readiness meter.
3. Follow the journey card to the first lesson. Show a slider card: move the monthly amount, watch the illustrative
   value. Point out "Illustration — not a prediction".
4. Answer the quiz. A wrong answer costs a heart. Hearts refill through practice, never payment.
   If the hearts run out (answer quiz questions wrong until they reach 0; five wrong answers from full), the
   out-of-hearts screen shows the countdown to the next heart. **Practice to refill** opens three questions from
   lessons already finished; each right answer gives one heart back. Say: "Hearts never come back for money."


## 0:45 — Tools and Ask (15 seconds)

1. `/tools/sip`, or the splitter: the India starter split always adds to 100%.
2. `/ask`: tap **What's a SIP?**. The answer links to the lesson, and ends with "Education only — not investment advice."

## 1:00 — The partner journey (40 seconds)

1. The offer: "Sponsored offer", the fee disclosure, and two equal buttons, **Compare offer** and **Not now**.
2. Consent: granular, unticked by default. The "Never shared" list is always visible.
3. The partner screen: a different brand, OTP `123456`, penny drop, e-sign and SIP funding. Each step is a signed
   postback. Say so.
4. The done screen: the timeline built from the real events, the calendar file, and the bonus lesson.

## 1:40 — The B2B view (20 seconds)

Open `/engine`. Point at the funnel, the audience, the est. partner revenue in ₹ and €, and the leads table: reference
codes only, no names. Open **Assumptions** and show the CPA reasoning and the note on how Finanz would operate.

Say: "The synthetic cohort is labelled. Live numbers come only from journeys that people complete."

## 2:00 — Privacy (optional, 10 seconds)

`/profile/privacy`: download my data, then erase it (type DELETE). Say: "This is the DPDP obligation, built in."

## If something goes wrong

- A partner step is slow: the serverless functions cold-start. Wait a few seconds, or say so.
- Anonymous sign-up is rate-limited: the app retries with a short backoff. If it still fails, use demo mode
  (`NEXT_PUBLIC_FORCE_LOCAL_MODE=true`), which runs the same journey on the device.
- Lighthouse scores on `/home` and `/start` are in `docs/PROGRESS.md`.

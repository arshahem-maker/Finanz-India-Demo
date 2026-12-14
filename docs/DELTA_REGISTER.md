# Delta register

Every intentional difference from the Finanz app, with its India-only reason (MASTER_PROMPT_V2 §4). Anything not listed must match Finanz.

| # | Area | Finanz does | India edition does | Why (India-only reason) | Reference |
|---|---|---|---|---|---|
| D1 | Currency and numbers | € with European formats | ₹ with en-IN grouping (₹1,00,000); lakh and crore words in copy | Indian users read lakh and crore | store-05, engine-lesson |
| D2 | Examples and content | Italian and European money life | First salary, CTC vs in-hand, PF, UPI AutoPay, SIPs, EMIs, credit score 300–900, scam shield, rent in Bengaluru and Pune, chai, Diwali bonus | Relevance (case brief) | engine-lesson |
| D3 | Onboarding goals | Investing · Saving · Mortgage · Crypto · Trading · Just curious | 🎩 Investing (first SIP) · 🌳 Saving · 💰 Managing first salary · 💳 Credit score · 📈 Share market · 🤪 Just curious | No mortgage stage at 21–27; crypto and trading risky for first-salary users | store-02 |
| D4 | Age gate | Not visible | "I'm 18 or older" onboarding card | Partners need adults; DPDP needs parental consent under 18 | — |
| D5 | Monetisation | Finanz PRO paid tier | No paid tier. Hearts refill through Review. Partner offers only after a path, labelled "Sponsored · Demo partner" | Users do not pay in India; partners fund the case | — |
| D6 | Partner journey | Not in consumer app | Offer → consent → partner KYC simulator → done, built from Finanz components | Case business model | — |
| D7 | Story bubbles | Your news · Curiosity · Top & Flop · Global | Same four, India content, no prices or security names | Education-only compliance | hero-mockup |
| D8 | Kiwi rewards | Kiwis become gifts | Kiwis buy streak freezes and profile frames; gifts are "Demo reward" | No real-value rewards in a prototype | store-07 |
| D9 | Emoji rendering | Apple emoji on iOS | Self-hosted Fluent 3D emoji (MIT) | 93% of Indian phones run Android | store-01 |
| D10 | Language | English, Italian and more | English, with Hinglish celebration words on results and streak only | Warmth for Indian users | — |
| D11 | Compliance labels | "Educational only" in store text | Visible "Education only · Not investment advice" on Academy, AI, News, offers | Indian regulation | — |
| D12 | Profile access | Avatar top-right | Same, plus a Privacy centre (download, erase) | DPDP Act | — |

Inferred screens with no public reference (I1–I5): Academy path, News, Shop, Profile, partner screens. Marked in the build plan when implemented.
| D13 | Splash claim | "Join 500,000+ new investors" (Finanz's own user count) | "5-minute lessons · Made for India". The spec's count is Finanz's, not this prototype's, so it is not shown | A demo must not claim users it does not have | store-01 |
| D14 | Onboarding steps 3 and 4 | Not in Finanz's flow | Knowledge level and daily time are shown but not saved yet: the store has no fields for them. Planned with Profile's daily goal | Keeps the sync payload unchanged for this phase | — |
| D15 | Story bubbles | Four bubbles, including Global | Three bubbles. Global is added with the News content | Global has no story yet | hero-mockup |
| D16 | Home journey art | Flat open-book illustration with spotlight | Emoji open book on the same dark card, until Phase 5 redraws the art | Art redraw is in the build plan | hero-mockup |
| D17 | Lesson 1 emoji | 🥰 🙂 ☁️ 😱 🪙 glyphs | Closest shipped Fluent 3D emoji: hugging face, thinking face, scream, coin | Only the 62 manifest emoji are self-hosted (D9) | — |
| D18 | Lesson 1 photo panel | Cat-with-newspaper photo | Not drawn. The welcome card uses its icon only | §7.5 says to log this; the photo is Finanz's own and is not copied | — |
| D19 | News articles | Dated Finanz news, six or more explainers | Six explainers, each built only from facts in the register, with its source and date (F-14 to F-16 were added with official sources in December 2026) | Each article's numbers are sourced from an official page; the articles add no numbers of their own | — |
| D20 | Kiwi Party challenge | A 10-question challenge quiz | "Join the party" opens Review (practice), with the same kiwi reward. The 10-question run is not built yet | Keeps this phase to existing practice code | — |
| D21 | Profile income | Not asked in the Finanz app | The income band field is removed from Profile, because the spec says income is never asked. Existing stored values are not deleted | MASTER_PROMPT_V2 §9.2 and §13 | — |
| D22 | Shop themes | Finanz has no themes | The Diwali saffron and Monsoon teal theme options are removed, because they change the app's look | MASTER_PROMPT_V2 §9.12 | — |
| D23 | Partner consent sheet | Granular toggles (name, mobile, learning summary), unticked, with income locked | No toggles. The screen says plainly that nothing is shared. The server refuses profile sharing in this demo, so a toggle would promise a choice it cannot honour | Keeps the consent screen truthful until a field-level sharing design exists (ADR-050) | — |
| D24 | Partner simulator skin | Finanz components for the partner journey | The simulator uses a neutral grey skin, so it reads as another company (§9.14) | Visibly separate partner | — |
| D25 | Sound format | OGG and M4A, each ≤ 8 KB | 8-bit mono WAV, 2–7 KB each (scripts/make-sounds.mjs). No encoder is installed here, and every browser plays WAV | Keeps the three effects small with no third-party audio | — |
| D26 | Partner brand colour | Each partner shows its own brand colour on its pages | The partner heading uses the neutral ink colour, and the brand colour field is removed from the data (D24 neutral skin) | Nothing displays a fictional partner's colour, so the partner stays visibly separate from Finanz | — |

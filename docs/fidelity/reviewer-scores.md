# Independent fidelity review (spec §1.2.1)

Two runs by a fresh reviewer that saw only the side-by-side images and spec Parts 5 to 9 (no code, no Delta Register).

## Run 2, after the first round of fixes (14 December 2026)

# Design review: scores-2

Scale: 1 to 10, how much the LEFT app screen reads as the same app as the RIGHT Finanz reference. Pairs marked "rules only" have no public reference, so the left screen is scored against spec parts 5 to 9.

| Pair | Name | Score | Top mismatches |
|---|---|---|---|
| 01 | splash (ref store-01) | 4 | 1) The headline is set in Inter bold, not Passion One uppercase, and "DUOLINGO" has a thin grey line instead of a lime hand-drawn scribble.<br>2) The laurel pill reading "Join 500,000+ new investors" is missing; a dark pill reading "5-minute lessons · Made for India" appears instead.<br>3) The LEARN, SAVE and INVEST labels sit under the curve, not on it.<br>4) A lime eyebrow "FINANZ INDIA · CASE PROTOTYPE" sits above the headline, which the reference does not have. |
| 02 | home (ref hero-mockup) | 6 | 1) The story bubbles use the wrong emoji: "Your news" shows a newspaper (spec: crystal ball) and "Curiosity" shows a crystal ball (spec: magnifying glass).<br>2) The Your news badge is a plus sign, not a white sparkle on a grass-dark circle.<br>3) The Review tile uses a brain emoji; the spec uses a dumbbell.<br>4) The journey card illustration is a single glossy book with no sparkles and no spotlight cone, unlike the reference. |
| 03 | onboarding-goals (ref store-02) | 6 | 1) The Saving card shows an evergreen pine tree; the spec uses the deciduous tree.<br>2) The progress bar has no fill on step 1 of 7; the spec calls for a 1/7 forest fill. |
| 04 | feature-tiles (ref store-03) | 5 | 1) "ZERO" and "INVESTMENT" in the headline are plain white; the spec sets the key words in lime.<br>2) The world-with-road-and-FZ-flag illustration below the tile grid is missing, leaving an empty band above Continue.<br>3) The sparkle tile icon is not inside a dark-green circle (spec 9.2 step 6). |
| 05 | build-a-habit (ref store-04) | 5 | 1) The trophy sits below the grid; the spec puts it in day 14's cell, which is an empty dot here.<br>2) Payday is a raw "Day 1–31" text input; the spec calls for an optional row that opens the SalaryDay sheet. |
| 06 | lesson-summary (ref store-05) | 3 | 1) The card is a question with an emoji header and four options, not the "In short" summary card (spec 9.6: a 🎓 "In short" header with 3–4 NumberedCards).<br>2) No coloured numbered keycap cards (blue, yellow, green, lilac) appear, as in the reference.<br>3) The LessonHeader shows only the X; the Flag and Share 36px chips are missing.<br>4) Continue is a button in the middle of the screen, not the sticky bottom button. |
| 07 | quiz (ref store-06) | 5 | 1) The LessonHeader shows only the X; the Flag and Share chips are missing.<br>2) There is no sticky bottom "Check" button, so the lower third of the screen is empty. |
| 08 | finanz-ai (ref store-07) | 6 | 1) Three of the five suggestion chips use different copy from the spec ("What's a SIP?", "Direct vs regular plan?", "How do credit scores work?" against "Where do I start for my first SIP?", "I have ₹2,000 a month spare…", "How does a credit score work?").<br>2) The chips sit above the first AI message, not above the input bar (spec 9.10).<br>3) The first AI message reads "Hi, I'm Finanz AI. Ask me about SIPs, salary, credit or scams…", not the spec's "Hi, I'm Finanz AI. I'm here to help you answer your questions :)". |
| 09 | savings-vs-inflation (ref store-08) | 4 | 1) Only two number tiles appear; the red inflation tile (`--color-bad`, "Real value") is missing.<br>2) The "You save" line is solid green; the spec and the reference use a dashed line.<br>3) The chart has no axis and no k or lakh tick labels, and the plot fills only the lower third of the card.<br>4) The Finanz AI floating button overlaps the right end of the Continue button. |
| 10 | academy (rules only) | 6 | 1) "Academy" sits on its own row under the TopBar, not on the same baseline as the hearts and kiwis pills (spec 8.4).<br>2) Locked lessons show empty radio circles; the spec lists lock, play and check state icons.<br>3) The first lesson row has a play triangle where its emoji should be.<br>4) The unit card caption reads "0 of 6 lessons"; the spec format is "N lessons · N min". |
| 11 | lesson-card-with-emoji-list (ref store-05) | 3 | 1) The screen is pixel-identical to pair 06, so no separate emoji-list card is shown.<br>2) Against the store-05 reference the left card is a title, emoji list and callout, while the reference is the numbered "In short" summary; the pair compares different card types.<br>3) The LessonHeader shows only the X and Continue is not sticky (same as pair 06). |
| 12 | quiz (ref store-06), second copy | 5 | 1) The screen is pixel-identical to pair 07 (duplicate); its scores are the same.<br>2) The LessonHeader shows only the X; the Flag and Share chips are missing.<br>3) There is no sticky bottom "Check" button. |
| 13 | ready-to-begin-dark-intro (ref engine-lesson-02) | 4 | 1) The reference is a desktop website crop of a lesson card, not a "Ready to begin?" intro, so it cannot confirm this screen.<br>2) The rocket sits without the soft lime circle and has no star trail (spec 9.3). |
| 14 | news-feed-inferred-i2 (rules only) | 5 | 1) The story bubble row that repeats the four bubbles at the top of News is missing (spec 9.11).<br>2) The "News" title sits on its own row, not on the TopBar baseline.<br>3) The date chip shows source text ("SEBI circulars, Oct 2024 and Jan 2025"), not a date such as "12 Dec 2026". |
| 15 | shop-inferred-i3 (rules only) | 5 | 1) The balance "18,000" is set in a bold sans, not Passion One in lime (spec 9.12).<br>2) The section labels "POWER-UPS" and "PROFILE FRAMES" are uppercase Inter, which is outside the uppercase allowlist in spec 6.2.<br>3) Price pills read "Buy · 100 kiwis" and Heart refill shows "Free"; the spec gives "100 🥝" and "50 🥝".<br>4) Streak freeze uses an hourglass; the spec uses 🧊. |
| 16 | profile-inferred-i4 (rules only) | 4 | 1) The title is "HI, ASHA" in all caps; the spec title is "Profile" with a back chevron.<br>2) There is no 72px avatar header card with "Learning since Dec 2026".<br>3) The settings list has only Sound effects and Haptics; Daily goal, Payday reminder, Notifications and Language are missing.<br>4) The toggle knobs sit outside the right end of the lime tracks. |
| 17 | kiwi-party (rules only) | 7 | 1) The header is about 220 px tall; spec 9.9 sets the mini header at 260 px.<br>2) No other mismatch is visible in the header, the challenge card or the leaderboard rows shown. |

## Mean

- Pairs with a reference (01 to 09, 11, 12, 13): 12 pairs, total 56, **mean 4.7**.
- If the two duplicate pairs (11 and 12 repeat 06 and 07) are left out, the mean of the 10 distinct reference pairs is **4.8**.
- Rules-only pairs (10, 14, 15, 16, 17) are excluded from the mean: scores 6, 5, 5, 4, 7.

## Notes

- Pair 11 is pixel-identical to pair 06, and pair 12 to pair 07. The review set has only 10 distinct reference screens.
- Pair 13's reference is a desktop website crop, not a store or app screen of this intro, so its score is a weak signal.
- No pair reached 9 or above. The biggest recurring gaps are the missing LessonHeader Flag and Share chips, the missing sticky Check and Continue buttons, Passion One used in the wrong places (or not at all), and the missing emoji-set details (wrong emoji on story bubbles, Review tile, Saving card, Shop items).

## Run 1, before any fixes

| Pair | Name | Score (run 1) |
|---|---|---|
| 01 | splash | 5 |
| 02 | home | 6 |
| 03 | onboarding goals | 8 |
| 04 | feature tiles | 5 |
| 05 | build a habit | 6 |
| 06 | lesson summary | 4 |
| 07 | quiz | 5 |
| 08 | finanz AI | 6 |
| 09 | savings vs inflation | 4 |
| 10 | academy (rules only) | 6 |
| 11 | lesson card with emoji list | 4 |
| 12 | quiz (copy) | 5 |
| 13 | ready to begin (dark intro) | 5 |
| 14 | news feed (rules only) | 6 |
| 15 | shop (rules only) | 5 |
| 16 | profile (rules only) | 3 |
| 17 | kiwi party (rules only) | 6 |

The run 1 file itself was not kept; these scores and its top mismatches are from the reviewer report. The scores are as reported.

## Reading the scores

- No pair reached 9. The spec's bar is 9 for every pair.
- Several top mismatches are logged deltas, which the reviewer cannot see: the splash user-count claim (D13), journey art (D16), emoji substitutions (D17), photo panel (D18).
- Pairs 11 and 12 repeat the images of pairs 06 and 07, so their scores duplicate those.
- Pairs 10, 14, 15, 16 and 17 have no public reference; they were judged against the design rules only.

# Fidelity scores

These are self-review scores from the build author, not the reviewer pass from MASTER_PROMPT_V2 §1.2.1. The reviewer pass needs a fresh subagent that never saw the build process, which has not been run. Pairs under 9 are not passing.

| Pair | Ours | Finanz reference | Self score | Main mismatches |
|---|---|---|---|---|
| Splash | splash.png | store-01 | 6 | Finanz's laurel pill and hand-drawn scribble are not drawn; the curve is a stand-in |
| Onboarding goals | onboarding-1.png | store-02 | 7 | Card grid and title match; progress track and button states differ slightly |
| Home | home.png | hero-mockup | 6 | Journey art is an emoji, not the flat illustration; no "Keep going" cards; three stories, not four |
| Lesson list card | lesson-list.png | store-05 | 7 | Numbered pastel summary cards are not used on this card; emoji are 24 px, Finanz's are larger |
| Quiz | lesson-quiz.png | store-06 | 8 | Layout, pill, emoji and option states match; selected and correct states not captured |
| Lesson 1 intro | lesson-intro.png | engine-lesson-02 | 6 | Rocket and star trail are not drawn; the emoji rocket is a stand-in |

| Academy (Path) | academy.png | none (inferred, I1) | 7 | Curve, path card, lesson rows and Change path match the Finanz pattern; the curve is simpler than the splash art |
| Finanz AI | ai.png | store-07 | 7 | Orb, white sheet, chips and input bar match; the orb is a sparkle, not the glass ball; the bubble avatars are the sparkle glyph |

Pairs not yet captured: onboarding feature tiles, habit, plan, news, shop, profile, kiwi party (news, shop, profile and kiwi party are not built yet).

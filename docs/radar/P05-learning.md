# P05 · Academy, home path, streaks and unlock (first slice)

## Delivered
- **Resume.** An unfinished lesson keeps its card, quiz answers and poll answers on the device. Leaving or reloading returns to the same place. Finishing clears it. Because answers are kept, reopening no longer gives a second first try.
- **Radar unlock rule.** Ten distinct real lessons, from any path. Replays add nothing. The Home card shows the count, then Activate or Later. Behind `NEXT_PUBLIC_RADAR_UNLOCK`, off by default, because the Radar screen is P06.
- **Fraud education.** The shield path is never interrupted by the out-of-hearts screen.

## Evidence
- Unit: `src/lib/radar-unlock.test.ts` (9, 10, 11, unfinished and non-lesson ids).
- Browser: `e2e/lesson-resume.spec.ts` (mobile and desktop); `e2e-cloud/radar-unlock.spec.ts` (9 lessons, then 10, Later, Activate, reloads). The cloud run is the only build with the flag on, and its lesson progress is seeded.

## Not done
- Winding path map, mystery rewards, locked states, the numbered Italian map and placeholder content.
- A browser journey that completes ten lessons through the UI.
- A test for the shield path at zero hearts.
- Midnight, offline replay, underage and unknown-status checks.
- Resume and the Radar choice are device-only and do not follow the learner to another device.

## Flag
`NEXT_PUBLIC_RADAR_UNLOCK` is inlined at build time. Turning it on needs a redeploy.

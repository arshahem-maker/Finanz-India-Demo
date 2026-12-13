# Full journey QA script

Written for: a tester repeating the release checks by hand. Run each step on the local build (`npm run build && npm run start`, with `NEXT_PUBLIC_FORCE_LOCAL_MODE=true`) and record the result.

## Automated gates

1. `npm run check`: lint, typecheck, unit tests and contrast.
2. `npm run content:check`: content and facts.
3. `npm run db:test`: database tests on PGlite.
4. `npm run build` in local demo mode.
5. `CI=1 npm run e2e`: the end-to-end suite. Note the pass, fail and skip counts.

## Manual journey, mobile 390 by 844

- Start: goal and stage on one view; the adult confirmation is required; name and income are optional.
- Home: one primary action; resume after reload keeps progress.
- Lesson: an interactive card; a wrong answer gives feedback and another try, even at zero hearts.
- Summary: waiting is a valid outcome; no "ready to invest" wording.
- Offer: "Explore a fictional platform" and "Keep learning" are equally easy.
- Decline: no lead is created; the next lesson is offered.
- Handoff: the simulation is labelled; no PAN, mobile, OTP, bank or identity field exists.
- Receipt: permitted and sent fields are stated separately; "none" when nothing was shared.

## Widths and zoom

Check each of these: 320, 360, 390, 430 and 1440 pixels wide, and 200 percent text zoom at 390. At each width, confirm there is no horizontal overflow, every control reaches 44 pixels, focus is visible, and no error relies on colour alone.

## Reduced motion and slow connection

Enable reduced motion and confirm animations stop. Throttle the network to slow 3G and confirm the start and home screens show content before the personal data loads.

## Reload and offline

Complete one lesson, reload, and confirm progress is kept. Go offline, complete a second lesson, and confirm it shows as awaiting confirmation with a Retry control. Go back online and retry.

## Erasure

On the privacy page, erase your data. Confirm the device is cleared, the reset goes back to start, and a failed erase leaves the queued work in place.

## Recording

Write the date, commit hash, widths tested, the e2e counts and any defect in docs/PROGRESS.md. Attach screenshots only if they contain no personal data.

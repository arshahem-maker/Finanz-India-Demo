import { AbsoluteFill, Img, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";

// About 39 seconds at 30 fps. Every line on screen is taken from the product or the facts register.
export const PROMO_FPS = 30;
const HOOK_SECONDS = 4;
const BEAT_SECONDS = 5;
const ENGINE_SECONDS = 5;
const END_SECONDS = 5;
const BEATS_COUNT = 5;
export const PROMO_FRAMES =
  (HOOK_SECONDS + BEATS_COUNT * BEAT_SECONDS + ENGINE_SECONDS + END_SECONDS) * PROMO_FPS;

const FOREST = "#17380e";
const LIME = "#88e649";
const WHITE = "#ffffff";
const SANS = "Inter, Helvetica, Arial, sans-serif";
const DISPLAY = "'Arial Black', Impact, sans-serif";

/** Fades a scene in and out over its own length. */
function useFade(length: number) {
  const frame = useCurrentFrame();
  const fadeIn = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: "clamp" });
  const fadeOut = interpolate(frame, [length - 12, length], [1, 0], { extrapolateLeft: "clamp" });
  return Math.min(fadeIn, fadeOut);
}

function Hook() {
  const opacity = useFade(HOOK_SECONDS * PROMO_FPS);
  return (
    <AbsoluteFill style={{ background: FOREST, flexDirection: "row", justifyContent: "center", alignItems: "center", opacity }}>
      <div style={{ fontFamily: DISPLAY, color: LIME, fontSize: 72, textTransform: "uppercase", textAlign: "center" }}>
        India&apos;s first salary,
        <br />
        first SIP
      </div>
      <div style={{ fontFamily: SANS, color: WHITE, fontSize: 26, marginTop: 24 }}>
        Five-minute lessons. Learners are never charged.
      </div>
    </AbsoluteFill>
  );
}

function Beat({ image, caption, length }: { image: string; caption: string; length: number }) {
  const opacity = useFade(length);
  return (
    <AbsoluteFill style={{ background: FOREST, flexDirection: "row", justifyContent: "center", alignItems: "center", opacity }}>
      <Img src={staticFile(`deck/${image}`)} style={{ height: 560, borderRadius: 24 }} />
      <div style={{ fontFamily: SANS, color: WHITE, fontSize: 26, marginLeft: 48, maxWidth: 380, lineHeight: 1.35 }}>
        {caption}
      </div>
    </AbsoluteFill>
  );
}

const BEAT = BEAT_SECONDS * PROMO_FPS;
const BEATS = [
  { image: "01-onboarding.png", caption: "Three questions, then a plan for your first salary." },
  { image: "03-lesson.png", caption: "A quiz costs a heart. Hearts refill with time or practice, never payment." },
  { image: "04-offer.png", caption: "Offers are labelled sponsored and partners are fictional. Not now is always equal." },
  { image: "06-partner-kyc.png", caption: "The partner steps are simulated here, and each one is a signed postback." },
  { image: "07-back-in-finanz.png", caption: "The done screen builds the timeline from real events, and says what is simulated." },
];

function Engine() {
  const length = ENGINE_SECONDS * PROMO_FPS;
  const opacity = useFade(length);
  return (
    <AbsoluteFill style={{ background: FOREST, flexDirection: "row", justifyContent: "center", alignItems: "center", opacity }}>
      <Img src={staticFile("deck/08-engine.png")} style={{ height: 560, borderRadius: 12 }} />
      <div style={{ fontFamily: SANS, color: WHITE, fontSize: 26, marginLeft: 48, maxWidth: 380, lineHeight: 1.35 }}>
        Partners pay on activated accounts. The console shows counts only, with no names.
      </div>
    </AbsoluteFill>
  );
}

function EndCard() {
  const length = END_SECONDS * PROMO_FPS;
  const opacity = useFade(length);
  return (
    <AbsoluteFill style={{ background: FOREST, flexDirection: "row", justifyContent: "center", alignItems: "center", opacity }}>
      <Img src={staticFile("deck/qr-prod.png")} style={{ width: 260, height: 260, background: WHITE, padding: 12, borderRadius: 16 }} />
      <div style={{ marginLeft: 56 }}>
        <div style={{ fontFamily: DISPLAY, color: LIME, fontSize: 54, textTransform: "uppercase" }}>Finanz India</div>
        <div style={{ fontFamily: SANS, color: WHITE, fontSize: 28, marginTop: 12 }}>finanz-india-demo.vercel.app</div>
        <div style={{ fontFamily: SANS, color: WHITE, fontSize: 20, marginTop: 20, opacity: 0.8 }}>
          Education only. Demo partners are fictional.
        </div>
      </div>
    </AbsoluteFill>
  );
}

export const Promo = () => {
  let at = 0;
  const hookAt = at;
  at += HOOK_SECONDS * PROMO_FPS;
  const beatStarts = BEATS.map((_, i) => at + i * BEAT);
  at += BEATS.length * BEAT;
  const engineAt = at;
  at += ENGINE_SECONDS * PROMO_FPS;
  const endAt = at;
  return (
    <AbsoluteFill style={{ background: FOREST }}>
      <Sequence from={hookAt} durationInFrames={HOOK_SECONDS * PROMO_FPS}>
        <Hook />
      </Sequence>
      {BEATS.map((b, i) => (
        <Sequence key={b.image} from={beatStarts[i]} durationInFrames={BEAT}>
          <Beat image={b.image} caption={b.caption} length={BEAT} />
        </Sequence>
      ))}
      <Sequence from={engineAt} durationInFrames={ENGINE_SECONDS * PROMO_FPS}>
        <Engine />
      </Sequence>
      <Sequence from={endAt} durationInFrames={END_SECONDS * PROMO_FPS}>
        <EndCard />
      </Sequence>
    </AbsoluteFill>
  );
};

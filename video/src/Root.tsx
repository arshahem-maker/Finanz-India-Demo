import { Composition } from "remotion";

import { Promo, PROMO_FPS, PROMO_FRAMES } from "./Promo";

export const Root = () => (
  <Composition
    id="Promo"
    component={Promo}
    durationInFrames={PROMO_FRAMES}
    fps={PROMO_FPS}
    width={1280}
    height={720}
  />
);

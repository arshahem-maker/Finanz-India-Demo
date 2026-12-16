import { Suspense } from "react";
import { RadarPhone } from "@/features/radar/phone";

export const metadata = { title: "Finanz · Italia", robots: { index: false, follow: false } };

export default function SamplePage() {
  return (
    <main>
      <Suspense>
        <RadarPhone market="it" />
      </Suspense>
    </main>
  );
}

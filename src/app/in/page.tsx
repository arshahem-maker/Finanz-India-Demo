import { Suspense } from "react";
import { RadarPhone } from "@/features/radar/phone";

export const metadata = { title: "Finanz · India", robots: { index: false, follow: false } };

export default function SamplePage() {
  return (
    <main>
      <Suspense>
        <RadarPhone market="in" />
      </Suspense>
    </main>
  );
}

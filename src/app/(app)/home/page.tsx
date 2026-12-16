import { HomeScreen } from "@/components/home/home-screen";

export default function HomePage() {
  return (
    <>
      {/* This illustration is the same for every path. Discover it before the device record hydrates. */}
      <link rel="preload" as="image" href="/emoji/open-book.webp" fetchPriority="high" />
      <HomeScreen />
    </>
  );
}

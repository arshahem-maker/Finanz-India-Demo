import { LearnScreen } from "@/components/learn/learn-screen";
import { ToolsIndex } from "@/components/tools/tools-screens";

/** /academy — the learning path (default) and Practice (?tab=practice). Replaces /learn and /tools. */
export default async function AcademyPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab } = await searchParams;
  return tab === "practice" ? <ToolsIndex /> : <LearnScreen />;
}

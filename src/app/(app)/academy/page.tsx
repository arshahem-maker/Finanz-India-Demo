import { LearnScreen, SegmentedTabs } from "@/components/learn/learn-screen";
import { ToolsIndex } from "@/components/tools/tools-screens";

/** /academy: the header, Path and Practice tabs. Practice is ?tab=practice (MASTER_PROMPT_V2 §9.5). */
export default async function AcademyPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab } = await searchParams;
  const practice = tab === "practice";
  return (
    <div className="flex flex-col gap-5 px-5 pt-2">
      <h1 className="text-[28px] font-bold leading-[34px] tracking-[-0.01em] text-ink">Academy</h1>
      <SegmentedTabs active={practice ? "practice" : "path"} />
      {practice ? <ToolsIndex /> : <LearnScreen />}
    </div>
  );
}

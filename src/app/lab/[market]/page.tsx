import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { LabWorkbench } from "@/components/lab/workbench";
import { LAB_MARKETS, PRESETS, parseScenario, type LabMarket } from "@/lib/lab/scenario";

// The lab is for presenters and reviewers. It is not for search engines.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function LabPage({
  params,
  searchParams,
}: {
  params: Promise<{ market: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await connection();
  // Unknown markets never reach this page: proxy.ts answers them with a real 404.
  const { market } = await params;
  if (!(LAB_MARKETS as readonly string[]).includes(market)) notFound();

  const query = await searchParams;
  const flat = Object.fromEntries(
    Object.entries(query).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value]),
  );
  const parsed = parseScenario(flat);
  const local = market === "it" ? "it-complete" : "in-first-salary";
  const issues = parsed.issues;
  if (
    flat.preset &&
    PRESETS[parsed.scenario.preset].market !== market &&
    !issues.some((i) => i.kind === "unknown_preset")
  )
    issues.push({ kind: "unknown_preset", value: "other market" });
  const scenario =
    parsed.scenario.market === market
      ? parsed.scenario
      : parseScenario({ ...flat, preset: local }).scenario;
  return <LabWorkbench market={market as LabMarket} scenario={scenario} issues={issues} />;
}

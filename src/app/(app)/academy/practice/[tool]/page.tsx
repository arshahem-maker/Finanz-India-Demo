import { notFound } from "next/navigation";

import { ToolRouter } from "@/components/tools/tools-screens";
import { isToolSlug } from "@/lib/tools-catalog";

/** /academy/practice/[tool] — one tool. Unknown slugs are a 404. */
export default async function ToolPage({ params }: { params: Promise<{ tool: string }> }) {
  const { tool } = await params;
  if (!isToolSlug(tool)) notFound();
  return <ToolRouter slug={tool} />;
}

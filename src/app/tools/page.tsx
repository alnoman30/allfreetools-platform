import type { Metadata } from "next";
import { Suspense } from "react";

import { toolCount } from "@/lib/tools";

import { ToolsExplorer, ToolsExplorerFallback } from "./tools-explorer";

export const metadata: Metadata = {
  title: "All tools",
  description: `Browse ${toolCount} online tools: unit converters, calculators, generators, image tools, games and more. Filter by task, category or file.`,
  alternates: { canonical: "/tools/" },
};

export default function ToolsPage() {
  return (
    <div className="shell pt-10 pb-(--layout-section) lg:pt-16">
      <Suspense fallback={<ToolsExplorerFallback />}>
        <ToolsExplorer />
      </Suspense>
    </div>
  );
}

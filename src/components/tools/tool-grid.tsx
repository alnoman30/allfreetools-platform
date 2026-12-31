import { ToolCard } from "@/components/tools/tool-card";
import type { Tool } from "@/data/types";
import { toolId } from "@/lib/tools";
import { cn } from "@/lib/utils";

/** Tools as cards: one below the other on phones, up to `columns` next to each other. */
export function ToolGrid({ tools, columns = 4, className }: { tools: readonly Tool[]; columns?: 3 | 4; className?: string }) {
  return (
    <ul className={cn("gutter grid grid-cols-[minmax(0,1fr)] md:grid-cols-2 lg:grid-cols-3", columns === 4 && "xl:grid-cols-4", className)}>
      {tools.map((tool) => (
        <li key={toolId(tool)}>
          <ToolCard tool={tool} />
        </li>
      ))}
    </ul>
  );
}

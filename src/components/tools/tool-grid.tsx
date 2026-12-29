import { ToolCard } from "@/components/tools/tool-card";
import { ToolRow } from "@/components/tools/tool-row";
import type { Tool } from "@/data/types";
import { toolId } from "@/lib/tools";
import { cn } from "@/lib/utils";

/** Cards on wide screens, one compact list on phones. */
export function ToolGrid({ tools, columns }: { tools: readonly Tool[]; columns: 4 | 5 }) {
  return (
    <>
      <ul className={cn("gutter hidden md:grid md:grid-cols-2 lg:grid-cols-3", columns === 5 ? "xl:grid-cols-5" : "lg:grid-cols-4")}>
        {tools.map((tool) => (
          <li key={toolId(tool)}>
            <ToolCard tool={tool} />
          </li>
        ))}
      </ul>
      <ul className="@container rounded-panel border bg-card px-3 py-1 md:hidden">
        {tools.map((tool) => (
          <li key={toolId(tool)} className="group/item">
            <ToolRow tool={tool} className="group-last/item:border-b-0" />
          </li>
        ))}
      </ul>
    </>
  );
}

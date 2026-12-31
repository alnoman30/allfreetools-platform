import { ChevronRight } from "lucide-react";

import { IconTile } from "@/components/tools/icon-tile";
import { PlanBadge } from "@/components/tools/plan-badge";
import { ToolLink } from "@/components/tools/tool-link";
import type { Tool } from "@/data/types";
import { toneOf, toolIcon } from "@/lib/tools";

/** Free is the rule, so only the exceptions wear a badge. */
export function ToolCard({ tool }: { tool: Tool }) {
  return (
    <ToolLink tool={tool} style={toneOf(tool.category)} className="tone lift group flex h-full gap-3.5 rounded-panel border bg-subtle p-4 md:gap-4 md:p-5">
      <IconTile src={toolIcon(tool)} />
      <span className="min-w-0 flex-1">
        <span className="flex items-start gap-2">
          <span className="min-w-0 flex-1 text-h4 leading-5.5 font-bold transition-colors duration-120 group-hover:text-brand-text">{tool.name}</span>
          {tool.status !== "live" || tool.plan === "pro" ? (
            <PlanBadge tool={tool} />
          ) : (
            <ChevronRight
              aria-hidden
              className="mt-px size-5 shrink-0 text-muted-foreground transition-[color,translate] duration-350 ease-lift group-hover:translate-x-1 group-hover:text-brand-text"
            />
          )}
        </span>
        <span className="mt-1 block text-[0.9375rem] leading-5.5 text-pretty text-muted-foreground">{tool.description}</span>
      </span>
    </ToolLink>
  );
}

import { ArrowRight } from "lucide-react";

import { IconTile } from "@/components/tools/icon-tile";
import { familyInk, IOPair } from "@/components/tools/io-pair";
import { PlanBadge } from "@/components/tools/plan-badge";
import { ToolLink } from "@/components/tools/tool-link";
import type { Tool } from "@/data/types";
import { toolIcon } from "@/lib/tools";
import { cn } from "@/lib/utils";

/** Free is the rule, so only the exceptions wear a badge. */
export function ToolCard({ tool }: { tool: Tool }) {
  const live = tool.status === "live";
  return (
    <ToolLink
      tool={tool}
      className="lift group flex h-full min-h-46 flex-col rounded-panel border bg-card p-5"
    >
      <span className="flex items-start justify-between">
        <IconTile src={toolIcon(tool)} />
        {(!live || tool.plan === "pro") && <PlanBadge tool={tool} />}
      </span>
      <span className="mt-4 text-h4 font-semibold">{tool.name}</span>
      <span className="mt-1 text-sm leading-5 text-pretty text-muted-foreground">{tool.description}</span>
      <span className="mt-auto flex items-center justify-between gap-1 pt-4">
        <IOPair input={tool.input} output={tool.output} className="min-w-0" />
        <ArrowRight
          aria-hidden
          className={cn(
            "-mr-1 size-5 shrink-0 -translate-x-2 opacity-0 transition-[opacity,translate] duration-350 ease-lift group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 [@media(hover:none)]:hidden",
            familyInk[tool.output.family],
          )}
        />
      </span>
    </ToolLink>
  );
}

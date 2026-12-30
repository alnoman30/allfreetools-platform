import { IconTile } from "@/components/tools/icon-tile";
import { IOPair } from "@/components/tools/io-pair";
import { PlanBadge } from "@/components/tools/plan-badge";
import { ToolLink } from "@/components/tools/tool-link";
import type { Tool } from "@/data/types";
import { toolIcon } from "@/lib/tools";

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
      <span className="mt-4 text-h4 font-semibold group-hover:text-brand-text">{tool.name}</span>
      <span className="mt-1 text-sm leading-5 text-pretty text-muted-foreground">{tool.description}</span>
      <span className="mt-auto pt-4">
        <IOPair input={tool.input} output={tool.output} />
      </span>
    </ToolLink>
  );
}

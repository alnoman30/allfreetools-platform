import { ChevronRight } from "lucide-react";

import { IconTile } from "@/components/tools/icon-tile";
import { IOPair } from "@/components/tools/io-pair";
import { PlanBadge } from "@/components/tools/plan-badge";
import { ToolLink } from "@/components/tools/tool-link";
import type { Tool } from "@/data/types";
import { getCategory, toolIcon } from "@/lib/tools";
import { cn } from "@/lib/utils";

/**
 * One line of the tool index. It adapts to the width of its container, not the
 * screen, so the same row works in the explorer, on phones and in side panels.
 * The parent needs the `@container` class.
 */
export function ToolRow({ tool, showCategory = true, className }: { tool: Tool; showCategory?: boolean; className?: string }) {
  return (
    <ToolLink
      tool={tool}
      className={cn(
        "group flex min-h-19 items-center gap-4 border-b px-1 py-2 transition-colors duration-120 hover:bg-accent @lg:min-h-15 @lg:px-3",
        className,
      )}
    >
      <IconTile src={toolIcon(tool)} size="sm" />
      <span className="flex min-w-0 flex-1 flex-col items-start gap-1 @lg:gap-0">
        <span className="leading-5 font-medium group-hover:text-brand-text">{tool.name}</span>
        <span className="hidden w-full truncate text-sm text-muted-foreground @lg:block">{tool.description}</span>
        <IOPair input={tool.input} output={tool.output} className="@lg:hidden" />
      </span>
      {showCategory && <span className="hidden w-42 shrink-0 text-sm text-tertiary @3xl:block">{getCategory(tool.category)?.name}</span>}
      <span className="hidden w-49 shrink-0 @lg:block">
        <IOPair input={tool.input} output={tool.output} />
      </span>
      <span className="flex w-11 shrink-0 justify-end">
        <PlanBadge tool={tool} />
      </span>
      <ChevronRight aria-hidden className="size-4.5 shrink-0 text-tertiary transition-[color,translate] duration-350 ease-lift group-hover:translate-x-1 group-hover:text-brand-text" strokeWidth={1.75} />
    </ToolLink>
  );
}

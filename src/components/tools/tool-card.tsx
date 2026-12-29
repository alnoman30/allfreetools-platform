import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { Icon } from "@/components/tools/icon";
import { IOPair } from "@/components/tools/io-pair";
import { PlanBadge } from "@/components/tools/plan-badge";
import type { Tool } from "@/data/types";
import { toolHref } from "@/lib/tools";

export function ToolCard({ tool }: { tool: Tool }) {
  return (
    <Link
      href={toolHref(tool)}
      className="group flex h-full min-h-46 flex-col rounded-panel border bg-card p-5 transition-colors duration-120 hover:border-brand-line hover:bg-accent xl:min-h-54"
    >
      <span className="flex items-start justify-between">
        <Icon name={tool.icon} className="size-6.5 text-brand-text" />
        <PlanBadge plan={tool.plan} />
      </span>
      <span className="mt-5 text-h4 font-semibold group-hover:text-brand-text">{tool.name}</span>
      <span className="mt-1 text-sm text-muted-foreground">{tool.description}</span>
      <span className="mt-auto flex items-center justify-between pt-4">
        <IOPair input={tool.input} output={tool.output} />
        <ChevronRight aria-hidden className="size-4.5 text-tertiary group-hover:text-brand-text" strokeWidth={1.75} />
      </span>
    </Link>
  );
}

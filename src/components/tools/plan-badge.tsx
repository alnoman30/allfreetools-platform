import { Badge } from "@/components/ui/badge";
import type { Tool } from "@/data/types";

const labels = { soon: "Soon", pro: "Pro", free: "Free" };

/** Says first whether a tool works yet, then which plan it belongs to. */
export function PlanBadge({ tool, className }: { tool: Tool; className?: string }) {
  const kind = tool.status === "live" ? tool.plan : "soon";
  return (
    <Badge variant={kind} className={className}>
      {labels[kind]}
    </Badge>
  );
}

import { Badge } from "@/components/ui/badge";
import type { Tool } from "@/data/types";

const labels = { soon: "Soon", pro: "Pro", free: "Free" };

/** Says first whether a tool works yet, then which plan it belongs to. */
export function PlanBadge({ tool, className }: { tool: Tool; className?: string }) {
  const kind = tool.status === "live" ? tool.plan : "soon";
  return (
    <Badge variant={kind} className={className}>
      {kind === "pro" && (
        // eslint-disable-next-line @next/next/no-img-element -- a small SVG has nothing to optimize
        <img src="/assets/crown.svg" alt="" width={24} height={20} loading="lazy" decoding="async" draggable={false} className="mr-1 h-2.75 w-auto select-none" />
      )}
      {labels[kind]}
    </Badge>
  );
}

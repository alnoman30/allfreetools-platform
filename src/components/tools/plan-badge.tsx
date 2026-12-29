import { Badge } from "@/components/ui/badge";
import type { Plan } from "@/data/types";

export function PlanBadge({ plan, className }: { plan: Plan; className?: string }) {
  return (
    <Badge variant={plan} className={className}>
      {plan === "pro" ? "Pro" : "Free"}
    </Badge>
  );
}

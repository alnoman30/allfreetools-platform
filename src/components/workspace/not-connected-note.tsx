import { Info } from "lucide-react";

import { cn } from "@/lib/utils";

/** Shown until a tool really works. We never pretend that something was processed. */
export function NotConnectedNote({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={cn("flex items-start gap-3 rounded-control bg-warning-soft px-4 py-3 text-sm text-warning", className)}>
      <Info aria-hidden className="mt-px size-4.5 shrink-0" strokeWidth={1.75} />
      <span>{children}</span>
    </p>
  );
}

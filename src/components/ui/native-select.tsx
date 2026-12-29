import * as React from "react";
import { ChevronDown } from "lucide-react";

import { cn } from "@/lib/utils";

/** The device's own picker: the easiest select to use on a phone. */
function NativeSelect({ className, children, ...props }: React.ComponentProps<"select">) {
  return (
    <span className={cn("relative block", className)}>
      <select
        data-slot="native-select"
        className="h-11 w-full appearance-none truncate rounded-control border border-input bg-background pr-10 pl-4 text-sm font-medium transition-colors duration-120 hover:border-brand-line"
        {...props}
      >
        {children}
      </select>
      <ChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-3 size-4.5 -translate-y-1/2 text-muted-foreground" />
    </span>
  );
}

export { NativeSelect };

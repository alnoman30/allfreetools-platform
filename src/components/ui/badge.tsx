import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex h-5.5 shrink-0 items-center rounded-chip px-2 font-narrow text-xs leading-4 font-semibold tracking-[0.01em] whitespace-nowrap",
  {
    variants: {
      variant: {
        free: "border border-input text-muted-foreground",
        pro: "bg-[#fff1cc] px-1.75 text-[#4a3200]",
        soon: "bg-muted text-tertiary",
        success: "bg-success-soft text-success",
        error: "bg-error-soft text-error",
        warning: "bg-warning-soft text-warning",
      },
    },
    defaultVariants: { variant: "free" },
  },
);

function Badge({ className, variant, ...props }: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return <span data-slot="badge" className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };

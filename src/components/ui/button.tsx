import * as React from "react";
import { Slot } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-control font-medium whitespace-nowrap transition-colors duration-120 disabled:pointer-events-none disabled:bg-muted disabled:text-tertiary aria-disabled:pointer-events-none aria-disabled:bg-muted aria-disabled:text-tertiary [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-brand-hover",
        outline: "border border-input bg-background text-foreground hover:border-brand-line hover:bg-accent disabled:border-border",
        ghost: "text-brand-text hover:bg-accent disabled:bg-transparent",
        amber: "bg-amber text-on-amber hover:bg-amber/85",
      },
      size: {
        default: "h-11 px-5 text-base leading-5 [&_svg]:size-4.5",
        sm: "h-9 px-3 text-sm leading-[1.125rem] [&_svg]:size-4.5",
        icon: "size-11 [&_svg]:size-6",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "button";
  return <Comp data-slot="button" className={cn(buttonVariants({ variant, size, className }))} {...props} />;
}

export { Button, buttonVariants };

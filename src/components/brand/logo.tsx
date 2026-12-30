import Image from "next/image";

import { site } from "@/config/site";
import { cn } from "@/lib/utils";

import mark from "./logo-mark.png";

/** The logo picture. Its white lines are part of it, so it works on light and dark. */
export function LogoMark({ className }: { className?: string }) {
  return <Image src={mark} alt="" unoptimized priority className={cn("size-9 shrink-0 md:size-10", className)} />;
}

export function Logo({ onBrand = false, className }: { onBrand?: boolean; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 align-top", className)}>
      <LogoMark />
      <span className={cn("text-h3 font-semibold", onBrand ? "text-primary-foreground" : "text-foreground over-hero:text-primary-foreground")}>{site.name}</span>
    </span>
  );
}

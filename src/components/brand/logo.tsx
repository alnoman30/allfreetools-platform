import { site } from "@/config/site";
import { cn } from "@/lib/utils";

/** Two pieces that fit: what goes in, and what comes out. */
export function LogoMark({ onBrand = false, className }: { onBrand?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 30 22" aria-hidden className={cn("h-5.5 w-7.5 shrink-0", className)}>
      <path d="M0 0h12l8 11-8 11H0z" className={onBrand ? "fill-on-brand-muted" : "fill-brand"} />
      <path d="M14 0h16v22H14l8-11z" className="fill-amber" />
    </svg>
  );
}

export function Logo({ onBrand = false, className }: { onBrand?: boolean; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <LogoMark onBrand={onBrand} />
      <span className={cn("text-h3 font-semibold", onBrand ? "text-primary-foreground" : "text-foreground")}>{site.name}</span>
    </span>
  );
}

import { cn } from "@/lib/utils";

const sizes = {
  xs: "size-6",
  sm: "size-9",
  md: "size-12",
  lg: "size-13 md:size-16 lg:size-20",
};

/**
 * The icon of a tool, a category or a step, see `toolIcon` and `categoryIcon`.
 * Always decorative: the name sits next to it. Lazy even at the top of a page: React
 * would otherwise load the icons of every page that is only prefetched.
 */
export function IconTile({ src, size = "md", className }: { src: string; size?: keyof typeof sizes; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- a small SVG has nothing to optimize
    <img src={src} alt="" width={48} height={48} loading="lazy" decoding="async" draggable={false} className={cn("shrink-0 select-none", sizes[size], className)} />
  );
}

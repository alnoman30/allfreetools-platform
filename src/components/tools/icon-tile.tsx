import { cn } from "@/lib/utils";

const sizes = {
  xs: "size-6",
  sm: "size-8",
  md: "size-10",
  lg: "size-12 md:size-14",
};

/**
 * The icon of a tool, a category or a step, see `toolIcon` and `categoryIcon`.
 * Always decorative: the name sits next to it. Lazy even at the top of a page: React
 * would otherwise load the icons of every page that is only prefetched.
 */
export function IconTile({ src, size = "md", className, style }: { src: string; size?: keyof typeof sizes; className?: string; style?: React.CSSProperties }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- a small SVG has nothing to optimize
    <img src={src} alt="" width={48} height={48} loading="lazy" decoding="async" draggable={false} className={cn("shrink-0 select-none", sizes[size], className)} style={style} />
  );
}

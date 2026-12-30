import { cn } from "@/lib/utils";

/** From the petrol of the page to the amber behind everything. */
const stripes = ["fill-brand", "fill-brand-text", "fill-brand-line", "fill-stripe-teal", "fill-stripe-aqua", "fill-stripe-mint", "fill-stripe-cream"];

/** Each stripe reaches a little further than the one before it, so the last is drawn first. */
const layers = stripes.map((fill, step) => ({ fill, step })).reverse();

/**
 * The logo joint, repeated from dark to light. The stripes point down below the text on
 * small screens and to the right behind it on wide ones. Decoration only, so screen
 * readers skip it.
 */
export function HeroShapes({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("pointer-events-none overflow-hidden bg-amber", className)}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full lg:hidden">
        {layers.map(({ fill, step }) => {
          const edge = 1 + step * 16;
          return <path key={fill} className={fill} d={`M0 -1H100V${edge}L50 ${edge + 10}L0 ${edge}Z`} />;
        })}
      </svg>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full max-lg:hidden">
        {layers.map(({ fill, step }) => {
          const edge = 50 + step * 7.2;
          return <path key={fill} className={fill} d={`M0 0H${edge}L${edge + 17} 54L${edge} 100H0Z`} />;
        })}
      </svg>
    </div>
  );
}

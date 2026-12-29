/**
 * Background shapes for the petrol hero, cut from the logo joint. Decoration
 * only, so screen readers skip it. Tones stay close to the field to keep the
 * contrast of the text above.
 */
export function HeroShapes() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Phone: the seam points down */}
      <div className="md:hidden">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-x-0 top-46 h-33 w-full fill-none stroke-brand-text">
          {[0, 1, 2, 3, 4].map((i) => (
            <path key={i} d={`M0 ${i * 15.2}L50 ${39 + i * 15.2}L100 ${i * 15.2}`} strokeWidth={0.7 + i * 0.3} vectorEffect="non-scaling-stroke" />
          ))}
        </svg>
        <div className="absolute inset-x-0 top-71 bottom-0 bg-brand-hover [clip-path:polygon(0_0,50%_52px,100%_0,100%_100%,0_100%)]" />
        <Rings className="-top-15 -right-12 size-33" />
      </div>

      {/* Tablet and up: the seam points right */}
      <div className="relative mx-auto hidden h-full max-w-360 md:block">
        <div className="absolute inset-y-0 -right-[100vw] left-[76.8%] bg-brand-hover [clip-path:polygon(0_0,100%_0,100%_100%,0_100%,96px_50%)] lg:left-[60.2%] lg:[clip-path:polygon(0_0,100%_0,100%_100%,0_100%,126px_50%)] 2xl:left-[59%] 2xl:[clip-path:polygon(0_0,100%_0,100%_100%,0_100%,140px_50%)]" />
        <svg
          viewBox="0 0 276 100"
          preserveAspectRatio="none"
          className="absolute inset-y-0 left-[60.2%] h-full w-[182px] fill-none stroke-brand-text lg:left-[50.4%] lg:w-[248px] 2xl:left-[49.6%] 2xl:w-[276px]"
        >
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M${i * 34} 0L${140 + i * 34} 50L${i * 34} 100`} strokeWidth={0.8 + i * 0.3} vectorEffect="non-scaling-stroke" />
          ))}
        </svg>
      </div>
      <Rings className="top-auto -right-17.5 -bottom-1 hidden size-35 md:block lg:-right-32.5 lg:-bottom-8 lg:size-65 2xl:-right-37.5 2xl:-bottom-9 2xl:size-75" />
    </div>
  );
}

function Rings({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 300 300" className={`absolute ${className}`}>
      <circle cx="150" cy="150" r="149" className="fill-none stroke-brand-text" strokeWidth="2" />
      <circle cx="150" cy="150" r="96" className="fill-brand-text" />
    </svg>
  );
}

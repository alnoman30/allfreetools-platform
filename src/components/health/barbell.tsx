import type { Weight } from "@/lib/health/strength";
import { cn } from "@/lib/utils";

/** Height, width and color of each plate, the heavy ones first. */
const looks: Record<Weight, Record<number, readonly [height: number, width: number, color: string]>> = {
  lb: { 45: [150, 17, "var(--tone)"], 35: [128, 15, "#ffc247"], 25: [108, 13, "#454b57"], 10: [78, 11, "#a3abb9"], 5: [60, 9, "color-mix(in oklab, var(--tone) 45%, white)"], 2.5: [46, 8, "#cbcfd8"] },
  kg: { 25: [150, 18, "var(--tone)"], 20: [150, 16, "#454b57"], 15: [130, 14, "#ffc247"], 10: [110, 13, "#a3abb9"], 5: [80, 10, "color-mix(in oklab, var(--tone) 45%, white)"], 2.5: [62, 9, "#cbcfd8"], 1.25: [48, 7, "#8791a3"] },
};

/** The bar from the front, with the same plates on both sides. */
export function Barbell({ side, unit, className }: { side: readonly number[]; unit: Weight; className?: string }) {
  const widths = side.map((plate) => looks[unit][plate][1] + 2);
  // Very heavy bars need thinner plates, or they would not fit on the drawing.
  const thin = Math.min(1, 138 / Math.max(1, widths.reduce((sum, width) => sum + width, 0)));
  const plates = side.map((plate, index) => {
    const [height, width, color] = looks[unit][plate];
    return { height, width: width * thin, color, at: widths.slice(0, index).reduce((sum, own) => sum + own, 0) * thin };
  });
  const half = (right: boolean) => (
    <g transform={right ? "translate(430 0)" : "translate(170 0) scale(-1 1)"}>
      <rect x={-8} y={70} width={10} height={20} rx={2} fill="#8791a3" />
      <rect x={0} y={73} width={150} height={14} rx={4} fill="#cbcfd8" />
      {plates.map((plate, index) => (
        <rect key={index} x={6 + plate.at} y={80 - plate.height / 2} width={plate.width} height={plate.height} rx={4} fill={plate.color} stroke="#fff" strokeWidth={1} className="plate-in" style={{ animationDelay: `${index * 45}ms` }} />
      ))}
    </g>
  );
  return (
    <svg aria-hidden viewBox="10 0 580 160" className={cn("block w-full", className)}>
      <rect x={160} y={76} width={280} height={8} fill="#a3abb9" />
      {/* The rough parts where the hands go. */}
      <rect x={200} y={76} width={60} height={8} fill="#8791a3" />
      <rect x={340} y={76} width={60} height={8} fill="#8791a3" />
      {half(false)}
      {half(true)}
    </svg>
  );
}

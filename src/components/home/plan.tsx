import { useId } from "react";

import { HEIGHT, Scene, WIDTH, type Mark } from "@/components/home/scene";
import { number, writeFeet, type System } from "@/lib/home/measure";
import { cornersOf, squareSide, type Shape } from "@/lib/home/shapes";
import { path, type Flat } from "@/lib/home/space";

const PAD = 58;
const METER = 1 / 0.3048;

/** A shape from above, to scale, on squares that can be counted. */
export function Plan({ shape, sizes, system, faint, label, className }: { shape: Shape; /** In feet */ sizes: readonly number[]; system: System; faint?: boolean; label: string; className?: string }) {
  const id = useId();
  const corners = cornersOf(shape, shape === "circle" ? [sizes[0], sizes[0]] : sizes);
  const wide = Math.max(...corners.map(([x]) => x));
  const high = Math.max(...corners.map(([, y]) => y));
  const scale = Math.min((WIDTH - 2 * PAD - 40) / wide, (HEIGHT - 2 * PAD) / high);
  const left = (WIDTH - wide * scale) / 2 + 14;
  const top = (HEIGHT - high * scale) / 2 - 6;
  const at = (x: number, y: number): Flat => [left + x * scale, top + y * scale];

  // The squares are in feet, or in meters for those who measure that way.
  const unit = system === "metric" ? METER : 1;
  const side = squareSide(scale * unit);
  const step = side * unit;
  const columns = Array.from({ length: Math.ceil(wide / step - 1e-6) - 1 }, (_, index) => (index + 1) * step);
  const rows = Array.from({ length: Math.ceil(high / step - 1e-6) - 1 }, (_, index) => (index + 1) * step);
  const outline = shape === "circle" ? undefined : path(corners.map(([x, y]) => at(x, y)));
  const [middleX, middleY] = at(wide / 2, high / 2);
  const round = { cx: middleX, cy: middleY, r: (wide * scale) / 2 };

  const say = (feet: number) => writeFeet(feet, system);
  const [a, b, c, d] = sizes;
  const below = top + high * scale + 24;
  const marks: Mark[] =
    shape === "circle"
      ? [{ x: middleX, y: middleY, text: say(a) }]
      : shape === "triangle"
        ? [
            { x: middleX, y: below, text: say(a) },
            { x: at(a * 0.38, 0)[0], y: middleY, text: say(b) },
          ]
        : shape === "trapezoid"
          ? [
              { x: middleX, y: below, text: say(a) },
              { x: middleX, y: top - 20, text: say(b) },
              { x: middleX, y: middleY, text: say(c) },
            ]
          : [
              { x: middleX, y: below, text: say(a) },
              { x: Math.max(42, left - 40), y: middleY, text: say(b) },
              ...(shape === "l-shape"
                ? [
                    { x: at(a - c / 2, 0)[0], y: at(0, d)[1] - 18, text: say(c) },
                    { x: Math.min(WIDTH - 42, at(a - c, 0)[0] + 42), y: at(0, d / 2)[1] - 14, text: say(d) },
                  ]
                : []),
            ];

  const unitName = system === "metric" ? "m²" : "sq ft";
  return (
    <Scene faint={faint} label={label} marks={marks} className={className} note={side === 1 ? `Each square is 1 ${unitName}.` : `Each square is ${number(side)} × ${number(side)} ${system === "metric" ? "m" : "ft"}, or ${number(side * side)} ${unitName}.`}>
      <defs>
        <clipPath id={id}>{outline ? <path d={outline} /> : <circle {...round} />}</clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        <rect width={WIDTH} height={HEIGHT} fill="color-mix(in oklab, var(--bg-brand) 24%, white)" />
        <path d={[...columns.map((x) => `M${at(x, 0)[0].toFixed(1)} 0V${HEIGHT}`), ...rows.map((y) => `M0 ${at(0, y)[1].toFixed(1)}H${WIDTH}`)].join("")} stroke="white" strokeWidth="1.5" fill="none" />
      </g>
      {/* The height, where it is not one of the sides */}
      {shape === "triangle" && <path d={`M${at(a * 0.38, 0).join(" ")}V${at(0, b)[1]}`} stroke="var(--bg-brand)" strokeWidth="2" strokeDasharray="6 6" />}
      {shape === "trapezoid" && <path d={`M${middleX} ${top}V${at(0, c)[1]}`} stroke="var(--bg-brand)" strokeWidth="2" strokeDasharray="6 6" />}
      {shape === "circle" && <path d={`M${left} ${middleY}H${left + wide * scale}`} stroke="var(--bg-brand)" strokeWidth="2" strokeDasharray="6 6" />}
      {outline ? <path d={outline} fill="none" stroke="var(--bg-brand)" strokeWidth="3.5" strokeLinejoin="round" /> : <circle {...round} fill="none" stroke="var(--bg-brand)" strokeWidth="3.5" />}
    </Scene>
  );
}

/** The outline alone, for the buttons. */
export function ShapeIcon({ shape }: { shape: Shape }) {
  const drawn: Record<Shape, React.ReactNode> = {
    rectangle: <rect x="3" y="6" width="18" height="12" rx="1" />,
    "l-shape": <path d="M3 5H12V11H21V19H3Z" />,
    circle: <circle cx="12" cy="12" r="8" />,
    triangle: <path d="M10 5L21 19H3Z" />,
    trapezoid: <path d="M8 6H16L21 18H3Z" />,
  };
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" className="size-5">
      {drawn[shape]}
    </svg>
  );
}

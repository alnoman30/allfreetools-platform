import type { Side } from "@/lib/coin/game";

/** Colors of the tail: long feathers, short feathers, the ring of the eye and the eye. */
const looks = [
  { long: "#e8a834", short: "#ffc247", ring: "#fff6e0", eye: "#004b49", spark: "#de9c2c" },
  { long: "#0b7a73", short: "#2b9a90", ring: "#ffc247", eye: "#003331", spark: "#0b7a73" },
] as const;

const long = Array.from({ length: 13 }, (_, index) => (index - 6) * 18);
const short = Array.from({ length: 12 }, (_, index) => (index - 5.5) * 18);

/** One feather that points up from the middle of the coin. */
function feather(length: number, width: number) {
  const y = width - length;
  return `M0 0C${-width * 0.3} ${-length * 0.4} ${-width} ${y + width * 0.9} ${-width} ${y}A${width} ${width} 0 0 1 ${width} ${y}C${width} ${y + width * 0.9} ${width * 0.3} ${-length * 0.4} 0 0Z`;
}

/** Bits of feather that fly off. Worked out from their number, so every win looks the same. */
const sparks = Array.from({ length: 26 }, (_, index) => {
  const angle = ((index * 137.5) % 360) * (Math.PI / 180);
  const reach = 150 + ((index * 53) % 90);
  return {
    x: Math.round(Math.cos(angle) * reach * 1.25),
    y: Math.round(Math.sin(angle) * reach * 0.8 - 40),
    turn: (index * 97) % 540,
    delay: (index % 5) * 30,
    round: index % 3 === 0,
  };
});

/** The peacock opens its tail behind the coin that won the match. */
export function WinningTail({ side }: { side: Side }) {
  const look = looks[side];
  return (
    <span aria-hidden className="pointer-events-none absolute inset-0">
      <svg viewBox="-170 -170 340 340" className="absolute top-1/2 left-1/2 size-[165%] -translate-1/2 md:size-[170%] overflow-visible">
        {[
          { angles: long, length: 164, width: 21, eye: 10, color: look.long },
          { angles: short, length: 134, width: 17, eye: 7.5, color: look.short },
        ].map((row) =>
          row.angles.map((angle) => (
            <g key={`${row.length} ${angle}`} className="tail-feather" style={{ "--angle": `${angle}deg`, animationDelay: `${Math.abs(angle) * 1.6}ms` } as React.CSSProperties}>
              <path d={feather(row.length, row.width)} fill={row.color} />
              <circle cy={row.width - row.length} r={row.eye} fill={look.ring} />
              <circle cy={row.width - row.length + row.eye * 0.14} r={row.eye * 0.66} fill={look.eye} />
              <circle cy={row.width - row.length + row.eye * 0.34} r={row.eye * 0.32} fill={row.color} />
            </g>
          )),
        )}
      </svg>
      {sparks.map((spark, index) => (
        <span
          key={index}
          className="tail-spark absolute top-1/2 left-1/2"
          style={
            {
              "--x": `${spark.x}px`,
              "--y": `${spark.y}px`,
              "--turn": `${spark.turn}deg`,
              animationDelay: `${180 + spark.delay}ms`,
              width: spark.round ? 9 : 8,
              height: spark.round ? 9 : 18,
              borderRadius: spark.round ? "50%" : "50% 50% 50% 50% / 65% 65% 35% 35%",
              background: index % 2 ? look.spark : look.short,
            } as React.CSSProperties
          }
        />
      ))}
    </span>
  );
}

import type { Night } from "@/lib/health/sleep";

const W = 900;
const TOP = 74;
/** How deep each cycle goes. Most of the deep sleep is in the first ones. */
const depths = [1, 0.92, 0.66, 0.5, 0.42, 0.38, 0.36, 0.36];
const stars = [[90, 34, 2], [180, 60, 1.4], [262, 26, 1.8], [350, 48, 1.3], [430, 22, 2], [520, 52, 1.5], [600, 30, 1.8], [690, 58, 1.3]] as const;

/** A night as a line that goes down into deep sleep and comes up again, once in each cycle. */
export function NightLine({ night, falling, bed, wake }: { night: Night; falling: number; bed: string; wake: string }) {
  const all = night.asleep + falling;
  const from = 40;
  const wide = W - 120;
  const x = (minutes: number) => from + (minutes / all) * wide;
  const each = night.asleep / night.cycles;
  const waves = Array.from({ length: night.cycles }, (_, index) => {
    const start = x(falling + index * each);
    const end = x(falling + (index + 1) * each);
    const low = TOP + 26 + 118 * (depths[index] ?? 0.36);
    const middle = start + (end - start) * 0.42;
    return `C${(start + (middle - start) * 0.45).toFixed(1)} ${TOP + 26} ${(start + (middle - start) * 0.5).toFixed(1)} ${low.toFixed(1)} ${middle.toFixed(1)} ${low.toFixed(1)}S${(end - (end - middle) * 0.4).toFixed(1)} ${TOP + 26} ${end.toFixed(1)} ${TOP + 26}`;
  });
  const line = `M${from} ${TOP}L${x(falling).toFixed(1)} ${TOP + 26}${waves.join("")}`;
  const end = x(all);
  return (
    <div className="overflow-hidden rounded-panel bg-[#1c1f4a] text-white">
      <svg role="img" aria-label={`${night.cycles} sleep cycles from ${bed} to ${wake}`} viewBox={`0 0 ${W} 250`} className="block w-full">
        <defs>
          <linearGradient id="night-depth" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#8f97f5" stopOpacity={0.55} />
            <stop offset="1" stopColor="#8f97f5" stopOpacity={0.06} />
          </linearGradient>
        </defs>
        {stars.map(([cx, cy, r]) => (
          <circle key={cx} cx={cx} cy={cy} r={r} fill="#fff" opacity={0.75} />
        ))}
        <path d="M62 18a19 19 0 1 0 17 27A16 16 0 0 1 62 18Z" fill="#ffdf8f" />
        <path d={`${line}V250H${from}Z`} fill="url(#night-depth)" />
        {Array.from({ length: night.cycles - 1 }, (_, index) => {
          const at = x(falling + (index + 1) * each);
          return <line key={index} x1={at} x2={at} y1={TOP + 32} y2={250} stroke="#fff" strokeOpacity={0.16} strokeDasharray="3 6" />;
        })}
        <path key={`${night.cycles}`} d={line} fill="none" stroke="#c3c8ff" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" pathLength={1} className="draw-line" />
        <circle cx={from} cy={TOP} r={6} fill="#ffdf8f" />
        <g fill="#ffc247">
          <circle cx={end} cy={TOP + 26} r={13} />
          {Array.from({ length: 8 }, (_, index) => (
            <rect key={index} x={end - 1.75} y={TOP + 26 - 26} width={3.5} height={8} rx={1.75} transform={`rotate(${index * 45} ${end} ${TOP + 26})`} />
          ))}
        </g>
      </svg>
      <div className="flex justify-between gap-4 px-4 pt-3 pb-4 text-sm sm:px-6 sm:pb-5">
        <p>
          <span className="block text-white/75">In bed</span>
          <span className="text-h4 font-semibold whitespace-nowrap tabular-nums">{bed}</span>
        </p>
        <p className="text-center text-balance text-white/75">Deep sleep comes first, dreams later</p>
        <p className="text-right">
          <span className="block text-white/75">Awake</span>
          <span className="text-h4 font-semibold whitespace-nowrap tabular-nums">{wake}</span>
        </p>
      </div>
    </div>
  );
}

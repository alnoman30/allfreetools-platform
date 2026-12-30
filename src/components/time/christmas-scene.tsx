import { cn } from "@/lib/utils";

/** Drawn once and always the same, so the server and the browser agree. */
const scatter = (index: number, by: number) => ((index * by) % 97) / 97;
const flakes = Array.from({ length: 34 }, (_, index) => ({
  left: scatter(index + 1, 37) * 100,
  size: 2 + Math.round(scatter(index + 3, 53) * 4),
  fall: 11 + scatter(index + 5, 29) * 12,
  start: -scatter(index + 7, 61) * 23,
  sway: 2.4 + scatter(index + 2, 43) * 2,
}));

/** Snow in front of the numbers' background. It stays away when a device asks for less motion. */
export function Snow() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden motion-reduce:hidden">
      {flakes.map((flake, index) => (
        <span key={index} className="snowfall absolute inset-y-0" style={{ left: `${flake.left}%`, animationDuration: `${flake.fall}s`, animationDelay: `${flake.start}s` }}>
          <span className="snow-sway block rounded-full bg-white/75" style={{ width: flake.size, height: flake.size, animationDuration: `${flake.sway}s` }} />
        </span>
      ))}
    </div>
  );
}

const bulbs = [
  { x: 20, y: 17.5, color: "#ffc247" },
  { x: 60, y: 27, color: "#ff8a73" },
  { x: 100, y: 30.5, color: "#dceeec" },
  { x: 140, y: 30.5, color: "#ffc247" },
  { x: 180, y: 27, color: "#ff8a73" },
  { x: 220, y: 17.5, color: "#dceeec" },
];

/** A string of lights along the top. The same piece repeats, so it fits every width. */
export function Lights({ twinkling }: { twinkling: boolean }) {
  const glow = (group: number) => (
    <pattern id={`glow-${group}`} width="240" height="60" patternUnits="userSpaceOnUse">
      {bulbs.map((bulb, index) => index % 2 === group && <circle key={bulb.x} cx={bulb.x} cy={bulb.y + 9} r="11" fill={bulb.color} opacity="0.3" />)}
    </pattern>
  );
  return (
    <svg aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-15 w-full">
      <defs>
        <pattern id="lights" width="240" height="60" patternUnits="userSpaceOnUse">
          <path d="M0 6Q120 50 240 6" fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="1.5" />
          {bulbs.map((bulb) => (
            <g key={bulb.x}>
              <rect x={bulb.x - 2} y={bulb.y - 1} width="4" height="4" rx="1" fill="#fff" fillOpacity="0.55" />
              <path d={`M${bulb.x - 3.5} ${bulb.y + 7}c0-3 1.5-4.5 3.5-4.5s3.5 1.5 3.5 4.5c0 3.5-2 6-3.5 8-1.5-2-3.5-4.5-3.5-8Z`} fill={bulb.color} />
            </g>
          ))}
        </pattern>
        {glow(0)}
        {glow(1)}
      </defs>
      <rect width="100%" height="60" fill="url(#lights)" />
      <rect width="100%" height="60" fill="url(#glow-0)" className={cn(twinkling && "twinkle")} />
      <rect width="100%" height="60" fill="url(#glow-1)" className={cn(twinkling && "twinkle")} style={{ animationDelay: "-2600ms" }} />
    </svg>
  );
}

function Fir({ x, y, size, color }: { x: number; y: number; size: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path d="M-3-8h6V2h-6z" fill="#6b4a33" />
      <path d="M0-74 15-46H8l14 22H12L26-4h-52l14-20h-10l14-22h-7z" fill={color} />
      <path d="M0-74 15-46c-5 3-9-2-15 0s-10 3-15 0zM-19-28l3.5-5.5c5 4 10 1 16 1s11 3 16-1L20-28l2 4H12c-4 3-8 0-12 0s-8 3-12 0h-10z" fill="#fff" fillOpacity="0.85" />
    </g>
  );
}

/** Snowy hills with firs and a cabin. It keeps its size, and wide screens show more of it. */
export function Hills({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 1600 190" preserveAspectRatio="xMidYMax slice" className={cn("pointer-events-none absolute inset-x-0 bottom-0 h-34 w-full md:h-44", className)}>
      <path d="M0 96C190 40 330 66 500 92S830 40 1010 62s330 66 590 10v118H0Z" fill="#0c5b58" />
      <Fir x={560} y={98} size={0.55} color="#1c7f79" />
      <Fir x={598} y={96} size={0.72} color="#1c7f79" />
      <Fir x={1012} y={74} size={0.6} color="#1c7f79" />
      <Fir x={1052} y={78} size={0.8} color="#1c7f79" />
      <Fir x={300} y={72} size={0.7} color="#1c7f79" />
      <Fir x={1330} y={98} size={0.75} color="#1c7f79" />
      <path d="M0 140c210-52 420-46 640-12s430 26 610-6 250-14 350 2v66H0Z" fill="#b4d9d5" />
      <Fir x={655} y={138} size={1.05} color="#007a74" />
      <Fir x={612} y={142} size={0.75} color="#00605c" />
      <Fir x={180} y={126} size={1.1} color="#007a74" />
      <Fir x={1400} y={126} size={1.1} color="#007a74" />
      <Fir x={1452} y={132} size={0.8} color="#00605c" />
      {/* The cabin, with a light on. */}
      <g transform="translate(905 88)">
        <path d="M66-20h11v26H66z" fill="#6b4a33" />
        <path d="M64-24h15v6H64z" fill="#fff" />
        <path d="M8 22h84v36H8z" fill="#8a5a3c" />
        <path d="M8 34h84M8 46h84" stroke="#6b4a33" strokeWidth="2" />
        <path d="M-2 26 50-16l52 42z" fill="#fff" />
        <path d="M20 32h18v15H20zM62 32h18v15H62z" fill="#ffc247" />
        <path d="M29 32v15M20 39.5h18M71 32v15M62 39.5h18" stroke="#6b4a33" strokeWidth="1.5" />
        <path d="M44 36h12v22H44z" fill="#a8321a" />
      </g>
      <path d="M0 172c260-26 520-24 800-8s560 8 800-4v30H0Z" fill="#dceeec" />
    </svg>
  );
}

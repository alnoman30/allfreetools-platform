import type { Cycle } from "@/lib/health/cycle";
import { fromSerial } from "@/lib/time/calendar";

const SIZE = 360;
const RADIUS = 152;

/** One cycle as a ring. Each dot is a day, and it says which day of the month. */
export function CycleRing({ cycle, today, title, children }: { cycle: Cycle; today?: number; title: string; children: React.ReactNode }) {
  const first = cycle.period.first;
  const days = Math.max(18, Math.round((cycle.next.first + cycle.next.last) / 2) - first);
  const step = (2 * Math.PI) / days;
  const room = (RADIUS * step) / 2;
  const size = Math.min(14.5, room - 1.75);
  const numbers = size >= 11;
  const exact = cycle.ovulation.first === cycle.ovulation.last;
  return (
    <div className="relative mx-auto w-full max-w-112">
      <svg role="img" aria-label={title} viewBox={`0 0 ${SIZE} ${SIZE}`} className="block w-full">
        {Array.from({ length: days }, (_, index) => {
          const day = first + index;
          const angle = index * step - Math.PI / 2;
          const x = SIZE / 2 + Math.cos(angle) * RADIUS;
          const y = SIZE / 2 + Math.sin(angle) * RADIUS;
          const bleeding = day <= cycle.period.last;
          const egg = exact && day === cycle.ovulation.first;
          const fertile = day >= cycle.fertile.first && day <= cycle.fertile.last;
          const fill = egg ? "#ffc247" : fertile ? "#ffe3a8" : bleeding ? "var(--tone)" : "#fff";
          return (
            <g key={day} className="pop-in" style={{ animationDelay: `${index * 14}ms`, transformOrigin: `${x}px ${y}px` }}>
              <circle cx={x} cy={y} r={egg ? size + 3 : size} fill={fill} stroke={egg ? "#b97c06" : fertile ? "#e0a63a" : bleeding ? "var(--tone)" : "color-mix(in oklab, var(--tone) 30%, white)"} strokeWidth={egg ? 2 : 1.25} />
              {numbers && (
                <text x={x} y={y + 4.25} textAnchor="middle" fontSize={12} fontWeight={fertile || bleeding ? 600 : 400} fill={bleeding && !fertile ? "#fff" : fertile ? "#3d2a00" : "#5b6270"} className="tabular-nums">
                  {fromSerial(day).day}
                </text>
              )}
              {day === today && <circle cx={SIZE / 2 + Math.cos(angle) * (RADIUS - size - 9)} cy={SIZE / 2 + Math.sin(angle) * (RADIUS - size - 9)} r={3.5} fill="#16181d" />}
            </g>
          );
        })}
      </svg>
      <div className="absolute inset-[21%] grid place-content-center text-center">{children}</div>
    </div>
  );
}

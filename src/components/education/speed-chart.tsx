"use client";

import { useEffect, useRef, useState } from "react";

const H = 220;
const LEFT = 36;
const RIGHT = 8;
const BOTTOM = 26;
const TOP = 10;

/** The speed from the first second to the last, with a dot where a letter was wrong. */
export function SpeedChart({ points, pace }: { points: readonly { second: number; speed: number; wrong: number }[]; /** The speed of the one who ran along. */ pace?: { speed: number; name: string } }) {
  const [near, setNear] = useState<number>();
  const [W, setWidth] = useState(640);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const watch = new ResizeObserver(([entry]) => setWidth(Math.max(200, Math.round(entry.contentRect.width))));
    if (box.current) watch.observe(box.current);
    return () => watch.disconnect();
  }, []);
  const speeds = points.map((point) => point.speed);
  const most = Math.max(40, Math.ceil((Math.max(...speeds, pace?.speed ?? 0) * 1.08) / 20) * 20);
  const wide = W - LEFT - RIGHT;
  const x = (index: number) => LEFT + (index / Math.max(1, points.length - 1)) * wide;
  const y = (value: number) => TOP + (1 - value / most) * (H - TOP - BOTTOM);
  // A soft curve through all points, without going above or below them.
  const line = points
    .map((point, index) => {
      if (!index) return `M${x(0).toFixed(1)} ${y(point.speed).toFixed(1)}`;
      const middle = (x(index - 1) + x(index)) / 2;
      return `C${middle.toFixed(1)} ${y(points[index - 1].speed).toFixed(1)} ${middle.toFixed(1)} ${y(point.speed).toFixed(1)} ${x(index).toFixed(1)} ${y(point.speed).toFixed(1)}`;
    })
    .join("");
  const last = points.at(-1)!.second;
  const step = [5, 10, 15, 30, 60].find((size) => last / size <= (W < 480 ? 4 : 8)) ?? 60;
  const shown = near === undefined ? undefined : points[near];
  return (
    <div ref={box} className="relative min-w-0">
      <svg
        role="img"
        aria-label={`Speed over time, between ${Math.min(...speeds)} and ${Math.max(...speeds)} words a minute`}
        width={W}
        height={H}
        viewBox={`0 0 ${W} ${H}`}
        className="block max-w-full touch-pan-y"
        onPointerMove={(event) => {
          const part = (event.clientX - event.currentTarget.getBoundingClientRect().left - LEFT) / wide;
          setNear(Math.min(points.length - 1, Math.max(0, Math.round(part * (points.length - 1)))));
        }}
        onPointerLeave={() => setNear(undefined)}
      >
        <g fontSize={13} fill="#5b6270">
          {[0, most / 2, most].map((value) => (
            <g key={value}>
              <line x1={LEFT} x2={W - RIGHT} y1={y(value)} y2={y(value)} stroke="#e3e6ec" />
              <text x={LEFT - 10} y={y(value) + 4.5} textAnchor="end">
                {value}
              </text>
            </g>
          ))}
          {points.map(
            (point, index) =>
              point.second % step === 0 && (
                <text key={point.second} x={x(index)} y={H - 5} textAnchor={index === points.length - 1 ? "end" : "middle"}>
                  {point.second}s
                </text>
              ),
          )}
        </g>
        {pace && <line x1={LEFT} x2={W - RIGHT} y1={y(pace.speed)} y2={y(pace.speed)} stroke="color-mix(in oklab, var(--tone) 55%, white)" strokeWidth={1.5} strokeDasharray="4 5" />}
        <path d={`${line}L${x(points.length - 1).toFixed(1)} ${y(0)}L${LEFT} ${y(0)}Z`} fill="var(--tone)" fillOpacity={0.07} />
        <path d={line} fill="none" stroke="var(--tone)" strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" pathLength={1} className="draw-line" />
        {points.map((point, index) => point.wrong > 0 && <circle key={point.second} cx={x(index)} cy={y(point.speed)} r={4} fill="#c2261a" stroke="#fff" strokeWidth={2} />)}
        {shown && near !== undefined && (
          <>
            <line x1={x(near)} x2={x(near)} y1={TOP} y2={y(0)} stroke="#16181d" strokeOpacity={0.25} />
            <circle cx={x(near)} cy={y(shown.speed)} r={5} fill="var(--tone)" stroke="#fff" strokeWidth={2} />
          </>
        )}
      </svg>
      {shown && near !== undefined && (
        <p aria-hidden className="pointer-events-none absolute -top-5 -translate-x-1/2 rounded-chip bg-foreground px-2.5 py-1 text-sm whitespace-nowrap text-background tabular-nums" style={{ left: Math.min(W - 80, Math.max(80, x(near))) }}>
          {shown.second}s: {shown.speed} a minute{shown.wrong > 0 && `, ${shown.wrong} wrong`}
        </p>
      )}
      <p className="mt-2 flex flex-wrap gap-x-5 gap-y-1 pl-9 text-sm text-muted-foreground">
        <span className="flex items-center gap-2">
          <span aria-hidden className="h-0.5 w-4 rounded-full bg-brand" />
          You
        </span>
        {pace && (
          <span className="flex items-center gap-2">
            <span aria-hidden className="w-4 border-t-2 border-dashed border-[color-mix(in_oklab,var(--tone)_55%,white)]" />
            {pace.name[0].toUpperCase() + pace.name.slice(1)}, {pace.speed}
          </span>
        )}
        {points.some((point) => point.wrong) && (
          <span className="flex items-center gap-2">
            <span aria-hidden className="size-2 rounded-full bg-[#c2261a]" />
            Wrong letters
          </span>
        )}
      </p>
    </div>
  );
}

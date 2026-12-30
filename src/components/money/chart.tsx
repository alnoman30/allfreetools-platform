"use client";

import { useId, useState } from "react";

import { usdShort, usdWhole } from "@/lib/money/format";
import { cn } from "@/lib/utils";

export interface Point {
  /** Under the chart, such as "2031". Points that never get a name there have none. */
  name?: string;
  /** In the box that follows the pointer. */
  title: string;
  /** One for every series, in the same order. */
  values: readonly number[];
  /** More lines for the box, such as what is left to pay. */
  extra?: readonly (readonly [string, string])[];
}

export interface ChartProps {
  /** Says what the chart shows, for people who cannot see it. */
  label: string;
  /** Up to three. */
  series: readonly string[];
  points: readonly Point[];
  /** "columns" and "areas" lie on top of each other, "lines" do not. */
  kind: "columns" | "areas" | "lines";
  /** Adds all series up in the box. */
  total?: string;
}

const fills = ["fill-chart-1/18", "fill-chart-2/22", "fill-chart-3/18"] as const;
const strokes = ["stroke-chart-1", "stroke-chart-2", "stroke-chart-3"] as const;
const solids = ["bg-chart-1", "bg-chart-2", "bg-chart-3"] as const;

/** A round number at or above the highest value, and the lines up to it. */
function scale(highest: number) {
  const rough = (highest || 1) / 4;
  const size = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].map((factor) => factor * size).find((value) => value >= rough * (1 - 1e-9))!;
  const count = Math.max(1, Math.ceil(highest / step - 1e-9));
  return { top: step * count, ticks: Array.from({ length: count + 1 }, (_, index) => index * step) };
}

/** Which names fit under the chart: the first, the last and some at even distances. */
function spread(places: readonly number[], wanted: number) {
  const count = places.length;
  if (count <= wanted) return places;
  const step = [2, 5, 10, 20, 50, 60, 120].find((size) => (count - 1) / size <= wanted - 1) ?? Math.ceil(count / wanted);
  const list = Array.from({ length: Math.ceil(count / step) }, (_, index) => index * step);
  return list
    .filter((index) => index === 0 || count - 1 - index >= step * 0.6)
    .concat(list.includes(count - 1) ? [] : count - 1)
    .map((index) => places[index]);
}

/** Money over time. The box follows the pointer, a finger or the arrow keys. */
export function MoneyChart({ label, series, points, kind, total }: ChartProps) {
  const [at, setAt] = useState<number>();
  const id = useId();
  const stacked = kind !== "lines";
  const { top, ticks } = scale(Math.max(...points.map((point) => (stacked ? point.values.reduce((sum, value) => sum + value, 0) : Math.max(...point.values)))));
  const last = points.length - 1;
  const columns = kind === "columns";
  const shown = at === undefined ? undefined : points[Math.min(at, last)];
  /** Where a point is, from 0 to 100. Columns stand in the middle of their place. */
  const x = (index: number) => (columns ? ((index + 0.5) / points.length) * 100 : last ? (index / last) * 100 : 50);
  const y = (value: number) => 100 - (value / top) * 100;
  const height = (point: Point, upTo: number) => (stacked ? point.values.slice(0, upTo + 1).reduce((sum, value) => sum + value, 0) : point.values[upTo]);
  const line = (index: number) => points.map((point, place) => `${place ? "L" : "M"}${x(place).toFixed(3)} ${y(height(point, index)).toFixed(3)}`).join("");
  const area = (index: number) =>
    `${line(index)}${index && stacked ? points.map((_, place) => `L${x(last - place).toFixed(3)} ${y(height(points[last - place], index - 1)).toFixed(3)}`).join("") : `L${x(last)} 100L${x(0)} 100`}Z`;

  function find(event: React.PointerEvent<HTMLElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const share = (event.clientX - box.left) / box.width;
    setAt(Math.max(0, Math.min(last, columns ? Math.floor(share * points.length) : Math.round(share * last))));
  }

  return (
    <figure aria-label={label} className="mt-4">
      <ul className="flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-muted-foreground">
        {series.length > 1 &&
          series.map((name, index) => (
            <li key={name} className="flex items-center gap-2">
              <span aria-hidden className={cn("shrink-0", kind === "lines" ? "h-0.5 w-4 rounded-full" : "size-2.5 rounded-[3px]", solids[index])} />
              {name}
            </li>
          ))}
      </ul>
      <div className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] gap-x-2.5 sm:gap-x-3">
        <div aria-hidden className="relative w-11 text-right text-[0.8125rem] leading-none text-tertiary tabular-nums sm:w-12">
          {ticks.map((tick) => (
            <span key={tick} className="absolute right-0 translate-y-1/2" style={{ bottom: `${(tick / top) * 100}%` }}>
              {usdShort(tick, top)}
            </span>
          ))}
        </div>
        <div
          tabIndex={0}
          role="group"
          aria-roledescription="chart"
          aria-label={`${label} Use the arrow keys to read it.`}
          aria-describedby={`${id}-box`}
          className="relative h-56 touch-pan-y rounded-[0.25rem] outline-offset-4 sm:h-72 xl:h-80"
          onPointerMove={find}
          onPointerDown={find}
          onPointerLeave={(event) => event.pointerType === "mouse" && setAt(undefined)}
          onBlur={() => setAt(undefined)}
          onKeyDown={(event) => {
            const now = at ?? -1;
            const next = { ArrowRight: now + 1, ArrowLeft: at === undefined ? last : now - 1, Home: 0, End: last }[event.key];
            if (event.key === "Escape") setAt(undefined);
            if (next === undefined) return;
            event.preventDefault();
            setAt(Math.max(0, Math.min(last, next)));
          }}
        >
          {ticks.map((tick) => (
            <span key={tick} aria-hidden className={cn("absolute inset-x-0 border-t", tick ? "border-border/70" : "border-input")} style={{ bottom: `${(tick / top) * 100}%` }} />
          ))}
          {columns ? (
            <div aria-hidden className="absolute inset-0 flex">
              {points.map((point, place) => {
                const sum = height(point, series.length - 1);
                const end = point.values.findLastIndex((value) => value > 0);
                return (
                  <span
                    key={place}
                    className={cn("flex h-full min-w-0 flex-1 items-end justify-center transition-opacity duration-120", at !== undefined && at !== place && "opacity-55")}
                  >
                    <span className="flex w-[72%] max-w-6 flex-col-reverse gap-0.5" style={{ height: `${(sum / top) * 100}%` }}>
                      {point.values.map(
                        (value, index) =>
                          value > 0 && (
                            <span
                              key={index}
                              className={cn("min-h-px w-full", solids[index], index === end && "rounded-t-[min(0.25rem,30%)]")}
                              style={{ flex: `${value / sum} 1 0%` }}
                            />
                          ),
                      )}
                    </span>
                  </span>
                );
              })}
            </div>
          ) : (
            <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
              {series.map((name, index) => (stacked || !index) && <path key={name} d={area(index)} className={fills[index]} />)}
              {series.map((name, index) => (
                <path
                  key={name}
                  d={line(index)}
                  fill="none"
                  strokeWidth={2}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                  className={strokes[index]}
                />
              ))}
            </svg>
          )}
          {shown && at !== undefined && (
            <>
              {!columns && <span aria-hidden className="absolute inset-y-0 w-px bg-tertiary/60" style={{ left: `${x(at)}%` }} />}
              {!columns &&
                series.map((name, index) => (
                  <span
                    key={name}
                    aria-hidden
                    className={cn("absolute size-2.5 -translate-x-1/2 translate-y-1/2 rounded-full ring-2 ring-background", solids[index])}
                    style={{ left: `${x(at)}%`, bottom: `${100 - y(height(shown, index))}%` }}
                  />
                ))}
              <div
                aria-hidden
                // Next to the pointer. On phones there is no room for that, so it goes to the other side.
                className={cn(
                  "pointer-events-none absolute top-0 z-10 w-max max-w-64 rounded-control border border-input bg-background px-3.5 py-2.5 text-sm shadow-overlay",
                  x(at) > 50 ? "max-sm:right-auto! max-sm:-left-13!" : "max-sm:right-0! max-sm:left-auto!",
                )}
                style={x(at) > 50 ? { right: `calc(${100 - x(at)}% + 0.875rem)` } : { left: `calc(${x(at)}% + 0.875rem)` }}
              >
                <p className="font-semibold">{shown.title}</p>
                <dl className="mt-1.5 grid grid-cols-[auto_auto] gap-x-4 gap-y-1 tabular-nums">
                  {series.map((name, index) => (
                    <div key={name} className="contents">
                      <dt className="flex items-center gap-2 text-muted-foreground">
                        <span className={cn("h-0.75 w-3 shrink-0 rounded-full", solids[index])} />
                        {name}
                      </dt>
                      <dd className="text-right font-semibold">{usdWhole(shown.values[index])}</dd>
                    </div>
                  ))}
                  {[...(total ? [[total, usdWhole(shown.values.reduce((sum, value) => sum + value, 0))] as const] : []), ...(shown.extra ?? [])].map(([name, value]) => (
                    <div key={name} className="contents">
                      <dt className="text-muted-foreground">{name}</dt>
                      <dd className="text-right font-semibold">{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </>
          )}
          <p id={`${id}-box`} aria-live="polite" className="sr-only">
            {shown &&
              [shown.title, ...series.map((name, index) => `${name} ${usdWhole(shown.values[index])}`), ...(shown.extra ?? []).map(([name, value]) => `${name} ${value}`)].join(
                ", ",
              )}
          </p>
        </div>
        <span />
        <Names points={points} x={x} columns={columns} />
      </div>
    </figure>
  );
}

function Names({ points, x, columns }: { points: readonly Point[]; x: (index: number) => number; columns: boolean }) {
  const last = points.length - 1;
  const named = points.flatMap((point, index) => (point.name ? index : []));
  return (
    <div aria-hidden className="relative mt-2.5 h-5 text-[0.8125rem] text-tertiary tabular-nums">
      {(
        [
          [5, "sm:hidden"],
          [9, "max-sm:hidden"],
        ] as const
      ).map(([wanted, when]) =>
        spread(named, wanted).map((index) => (
          <span
            key={`${wanted}-${index}`}
            className={cn("absolute whitespace-nowrap", when, columns || (index && index < last) ? "-translate-x-1/2" : index && "-translate-x-full")}
            style={{ left: `${x(index)}%` }}
          >
            {points[index].name}
          </span>
        )),
      )}
    </div>
  );
}

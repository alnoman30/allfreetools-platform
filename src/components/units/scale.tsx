"use client";

import { useRef, useState } from "react";
import { MoveHorizontal } from "lucide-react";

import { cn } from "@/lib/utils";

/** Between the unit of an axis and the unit that the scale counts in. */
export interface Measure {
  toBase: (value: number) => number;
  fromBase: (base: number) => number;
}

export interface Axis {
  /** The longest marks have the size 0. */
  ticks: { at: number; size: number }[];
  /** The first one also names the unit. */
  labels: { at: number; text: string; unit?: string }[];
}

export interface ScaleRange {
  min: number;
  max: number;
  /** One press of an arrow key, in the unit of the page. */
  step: number;
  top: Axis;
  bottom: Axis;
  /** Names of places on the scale, such as "Freezing". */
  marks?: readonly { at: number; text: string; /** Too close to another one on a phone. */ wide?: boolean }[];
}

/** Marks and numbers between two ends. `steps` go from the marks with a number to the smallest ones. */
export function makeAxis({ min, max, steps, write, unit, toBase, fromBase }: Measure & { min: number; max: number; steps: readonly number[]; write: (value: number) => string; unit: string }): Axis {
  const smallest = steps[steps.length - 1];
  const first = Math.ceil(fromBase(min) / smallest - 1e-6);
  const last = Math.floor(fromBase(max) / smallest + 1e-6);
  const isMultiple = (value: number, step: number) => Math.abs(value / step - Math.round(value / step)) < 1e-6;
  const ticks = Array.from({ length: last - first + 1 }, (_, index) => {
    const value = (first + index) * smallest;
    return { value, at: toBase(value), size: steps.findIndex((step) => isMultiple(value, step)) };
  });
  const labels = ticks.filter(({ size }) => size === 0).map(({ value, at }, index) => ({ at, text: write(value), unit: index ? undefined : unit }));
  return { ticks, labels };
}

const HEIGHT = 104;
const LENGTHS = [18, 13, 9, 6, 4];

/**
 * A ruler or a thermometer with one unit above and one below. People can read a value
 * there, or drag to set one. While they drag, the scale keeps its ends.
 */
export function Scale({
  label,
  hint,
  rangeFor,
  measure,
  value,
  spoken,
  onChange,
  className,
  fill,
}: {
  label: string;
  /** Shown until there is a value. */
  hint: string;
  rangeFor: (value?: number) => ScaleRange;
  /** The unit that dragging counts in. */
  measure: Measure;
  value?: number;
  /** For screen readers. */
  spoken: string;
  onChange: (value: number) => void;
  className?: string;
  /** Color of the part up to the value. */
  fill: string;
}) {
  const track = useRef<HTMLDivElement>(null);
  /** The ends that were there when someone started to drag, and the value that came out of it. */
  const [kept, setKept] = useState<{ range: ScaleRange; value: number }>();
  const [grabbing, setGrabbing] = useState(false);
  const same = kept && value !== undefined && Math.abs(kept.value - value) < 1e-6 * Math.max(1, Math.abs(value));
  const range = kept && (grabbing || same) ? kept.range : rangeFor(value);
  const { min, max, step } = range;
  const share = (at: number) => (at - min) / (max - min);
  const place = value === undefined ? undefined : Math.min(1, Math.max(0, share(value)));

  function set(next: number) {
    const snapped = measure.toBase(Number((Math.round(measure.fromBase(next) / step) * step).toFixed(6)));
    const inside = Math.min(max, Math.max(min, snapped));
    setKept({ range, value: inside });
    onChange(inside);
    return inside;
  }

  function drag(event: React.PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return;
    const target = event.currentTarget;
    const box = track.current!.getBoundingClientRect();
    const at = (x: number) => set(min + Math.min(1, Math.max(0, (x - box.left) / box.width)) * (max - min));
    let last = at(event.clientX);
    const move = (now: PointerEvent) => (last = at(now.clientX));
    const stop = () => {
      setGrabbing(false);
      // At an end the scale gets longer or shorter, so people can go on from there.
      if (share(last) > 0.97 || (share(last) < 0.04 && last !== min)) setKept(undefined);
      target.removeEventListener("pointermove", move);
      target.removeEventListener("pointerup", stop);
      target.removeEventListener("pointercancel", stop);
    };
    setGrabbing(true);
    target.setPointerCapture(event.pointerId);
    target.addEventListener("pointermove", move);
    target.addEventListener("pointerup", stop);
    target.addEventListener("pointercancel", stop);
  }

  const path = (axis: Axis, up: boolean) => axis.ticks.map(({ at, size }) => `M${(share(at) * 1000).toFixed(2)} ${up ? HEIGHT : 0}v${(up ? -1 : 1) * LENGTHS[Math.min(size, LENGTHS.length - 1)]}`).join("");

  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={Number(measure.fromBase(min).toFixed(2))}
      aria-valuemax={Number(measure.fromBase(max).toFixed(2))}
      aria-valuenow={Number(measure.fromBase(value ?? min).toFixed(4))}
      aria-valuetext={spoken}
      onPointerDown={drag}
      onKeyDown={(event) => {
        const by = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -10, PageUp: 10 }[event.key];
        if (!by) return;
        event.preventDefault();
        const next = measure.toBase(measure.fromBase(value ?? min) + by * step);
        if (next > max || (next < min && min !== 0)) {
          setKept(undefined);
          onChange(next);
        } else set(next);
      }}
      className={cn("relative mt-5 cursor-ew-resize touch-pan-y overflow-hidden rounded-control border border-input px-5 select-none", className)}
      style={{ height: HEIGHT }}
    >
      {place !== undefined && <div aria-hidden className={cn("absolute inset-y-0 left-0", fill)} style={{ width: `calc(1.25rem + (100% - 2.5rem) * ${place})` }} />}
      <div ref={track} aria-hidden className="relative h-full">
        <svg viewBox={`0 0 1000 ${HEIGHT}`} preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible text-foreground/60">
          <path d={path(range.top, false) + path(range.bottom, true)} fill="none" stroke="currentColor" vectorEffect="non-scaling-stroke" />
        </svg>
        {[range.top, range.bottom].map((axis, index) =>
          axis.labels.map(({ at, text, unit }, order) => (
            <span
              key={`${index}-${text}`}
              className={cn("absolute text-xs leading-4 font-medium whitespace-nowrap tabular-nums", index ? "bottom-5" : "top-5",
                // A phone has room for every second number of a long row.
                order % 2 && axis.labels.length > 8 && "max-sm:hidden",
                order ? "-translate-x-1/2" : share(at) < 0.04 ? "-translate-x-1" : "-translate-x-1/2")}
              style={{ left: `${share(at) * 100}%` }}
            >
              {text}
              {unit && <span className="max-[22rem]:hidden"> {unit}</span>}
            </span>
          )),
        )}
        {place === undefined && !range.marks && <p className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center text-sm text-muted-foreground">{hint}</p>}
        {range.marks
          ?.filter(({ at }) => place === undefined || Math.abs(share(at) - place) > 0.09)
          .map(({ at, text, wide }) => (
            <span key={text} className={cn("absolute top-1/2 -translate-1/2 rounded-chip bg-card/80 px-1.5 text-xs leading-5 text-muted-foreground max-sm:px-1", wide && "max-sm:hidden")} style={{ left: `${share(at) * 100}%` }}>
              {text}
            </span>
          ))}
        {place !== undefined && (
          <div className="absolute inset-y-0" style={{ left: `${place * 100}%` }}>
            <span className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-brand" />
            <span className="absolute top-1/2 grid size-8 -translate-1/2 place-items-center rounded-full border-2 border-card bg-brand text-primary-foreground shadow-[0_1px_4px_rgb(16_24_40/0.35)]">
              <MoveHorizontal className="size-4" strokeWidth={2} />
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

"use client";

import { useEffect, useEffectEvent, useMemo, useRef } from "react";

import { play } from "@/lib/games/sounds";
import { sliceAt, wayTo } from "@/lib/generators/wheel";
import { randomBelow } from "@/lib/random";
import { cn } from "@/lib/utils";

export interface Slice {
  label: string;
  fill: string;
  ink: string;
}

/** A spin that is under way. Where it ends is known before the wheel moves. */
export interface Spin {
  id: number;
  at: number;
  direction: 1 | -1;
}

/** The words in the middle grow with the wheel. */
export const answerText = "text-[calc(var(--r)*0.15)] leading-[1.1] font-bold tracking-[-0.03em]";

const point = (degrees: number, radius: number) => {
  const angle = ((degrees - 90) * Math.PI) / 180;
  return `${(Math.cos(angle) * radius).toFixed(3)} ${(Math.sin(angle) * radius).toFixed(3)}`;
};

function piece(at: number, count: number) {
  if (count === 1) return "M0-100A100 100 0 1 1-.01-100Z";
  const size = 360 / count;
  return `M0 0L${point(at * size, 100)}A100 100 0 ${size > 180 ? 1 : 0} 1 ${point((at + 1) * size, 100)}Z`;
}

/** The size of the labels, and if they stand along the edge or point to the middle. */
function lettering(slices: readonly Slice[]) {
  const count = slices.length;
  const longest = Math.max(...slices.map(({ label }) => label.length));
  const arc = (2 * Math.PI * 82) / count;
  if (count > 160) return undefined;
  if (count <= 40) return { size: Math.min(15, (arc * 0.82) / (longest * 0.62)), along: true };
  return { size: Math.min(8, arc * 0.86), along: false };
}

/**
 * A wheel that is so large that only its upper half fits. The pointer is at the top, and the
 * answer appears in the middle. It can be spun with the button, a click, a flick or the space bar.
 */
export function Wheel({
  board,
  slices,
  spin,
  won,
  quick,
  onPass,
  onSpin,
  onEnd,
  middle,
  children,
}: {
  board: React.RefObject<HTMLDivElement | null>;
  slices: readonly Slice[];
  spin?: Spin;
  /** The slice that won. It moves out, and the others fade. */
  won?: number;
  quick: boolean;
  /** Called with each label that passes the pointer, up to 60 times a second. */
  onPass: (label: string) => void;
  onSpin: (direction: 1 | -1) => void;
  onEnd: () => void;
  middle: React.ReactNode;
  /** What stands in the corners, on wide screens. */
  children?: React.ReactNode;
}) {
  const disc = useRef<HTMLDivElement>(null);
  const pointer = useRef<SVGSVGElement>(null);
  const angle = useRef<number>(undefined);
  const count = slices.length;

  const turnTo = (degrees: number) => {
    angle.current = degrees;
    if (disc.current) disc.current.style.transform = `rotate(${degrees}deg)`;
  };
  const show = useEffectEvent((at: number) => {
    onPass(slices[at].label);
  });
  const end = useEffectEvent(onEnd);

  // At first the pointer is in the middle of a slice, not on a line.
  useEffect(() => {
    if (angle.current === undefined) turnTo(-180 / count);
  }, [count]);

  useEffect(() => {
    if (!spin) return;
    const begin = angle.current ?? 0;
    const way = wayTo(begin, spin.at, 0.14 + randomBelow(73) / 100, count, quick ? 2 : 6, spin.direction);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      turnTo(begin + way);
      const timer = setTimeout(end, 250);
      return () => clearTimeout(timer);
    }
    const back = quick ? 90 : 240;
    const long = quick ? 1500 : 5200;
    const start = performance.now();
    let last = start;
    let at = sliceAt(begin, count);
    let bend = 0;
    let ticked = 0;
    let frame = 0;
    show(at);
    const step = (now: number) => {
      const time = now - start;
      // First a little back, as a hand would do, and then off.
      const drawn = -9 * spin.direction * Math.sin((Math.min(1, time / back) * Math.PI) / 2);
      const part = Math.min(1, Math.max(0, (time - back) / long));
      const eased = 1 - (1 - part) ** 3.5;
      turnTo(begin + drawn * (1 - eased) + way * eased);
      const under = sliceAt(angle.current ?? 0, count);
      if (under !== at) {
        at = under;
        bend = 1;
        show(at);
        // Faster than this, and the ticks would run into each other.
        if (now - ticked > 55) {
          ticked = now;
          play("tick", { volume: 0.55, speed: 0.92 + (1 - part) * 0.25 });
        }
      }
      bend *= Math.exp((last - now) / 70);
      last = now;
      if (pointer.current) pointer.current.style.transform = `rotate(${(-20 * bend * spin.direction).toFixed(2)}deg)`;
      if (part < 1) frame = requestAnimationFrame(step);
      else {
        if (pointer.current) pointer.current.style.transform = "";
        end();
      }
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
    // The wheel does not start again when a setting changes halfway.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spin]);

  const held = useRef<{ id: number; from: number; began: number; at: number; time: number; speed: number; moved: number }>(undefined);
  const place = (event: React.PointerEvent) => {
    const box = event.currentTarget.getBoundingClientRect();
    return (Math.atan2(event.clientY - box.top - box.height / 2, event.clientX - box.left - box.width / 2) * 180) / Math.PI;
  };

  return (
    <div ref={board} data-board className="relative h-(--h) overflow-hidden rounded-panel bg-brand-tint select-none [--h:min(var(--side),105cqw)] [--hub:calc(var(--r)*0.42)] [--low:calc(var(--r)*0.18)] [--r:calc((var(--h)-1.75rem)/1.18)]">
      <div
        ref={disc}
        className={cn("absolute bottom-[calc(var(--low)-var(--r))] left-1/2 ml-[calc(var(--r)*-1)] size-[calc(var(--r)*2)] touch-pan-y rounded-full will-change-transform", spin ? "cursor-default" : "cursor-grab active:cursor-grabbing")}
        onPointerDown={(event) => {
          if (spin || !event.isPrimary || event.button) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          held.current = { id: event.pointerId, from: place(event), began: angle.current ?? 0, at: angle.current ?? 0, time: event.timeStamp, speed: 0, moved: 0 };
        }}
        onPointerMove={(event) => {
          const hand = held.current;
          if (!hand || hand.id !== event.pointerId || spin) return;
          const change = ((place(event) - hand.from + 540) % 360) - 180;
          const next = hand.began + change;
          const time = Math.max(1, event.timeStamp - hand.time);
          held.current = { ...hand, at: next, time: event.timeStamp, speed: hand.speed * 0.6 + ((next - hand.at) / time) * 400, moved: Math.max(hand.moved, Math.abs(change)) };
          if (Math.abs(change) > 0.6) turnTo(next);
        }}
        onPointerUp={(event) => {
          const hand = held.current;
          held.current = undefined;
          if (!hand || spin) return;
          const still = event.timeStamp - hand.time > 90;
          if (hand.moved < 1.5) onSpin(1);
          else if (!still && Math.abs(hand.speed) > 45) onSpin(hand.speed > 0 ? 1 : -1);
        }}
        onPointerCancel={() => (held.current = undefined)}
      >
        <Disc slices={slices} won={won} />
      </div>
      <div className="pointer-events-none absolute bottom-[calc(var(--low)-var(--hub))] left-1/2 ml-[calc(var(--hub)*-1)] size-[calc(var(--hub)*2)] rounded-full bg-card" />
      <div className="absolute bottom-0 left-1/2 grid w-[calc(var(--hub)*1.75)] -translate-x-1/2 justify-items-center gap-[calc(var(--r)*0.035)] pb-[calc(var(--r)*0.075)] text-center">{middle}</div>
      <svg ref={pointer} aria-hidden viewBox="-14 -6 28 40" className="absolute top-1.5 left-1/2 ml-[-0.95rem] w-[1.9rem] origin-[50%_15%] sm:ml-[-1.15rem] sm:w-[2.3rem]">
        <path d="M-9.5 0H9.5L0 27Z" className="fill-foreground stroke-foreground" strokeWidth="7" strokeLinejoin="round" />
      </svg>
      {children}
    </div>
  );
}

function Disc({ slices, won }: { slices: readonly Slice[]; won?: number }) {
  const count = slices.length;
  const size = 360 / count;
  const text = useMemo(() => lettering(slices), [slices]);
  const line = count > 200 ? 0 : count > 60 ? 0.25 : 0.7;
  return (
    <svg aria-hidden viewBox="-104 -104 208 208" className="block size-full">
      <circle r="103" className="fill-card" />
      {slices.map(({ label, fill, ink }, at) => {
        const middle = (at + 0.5) * size;
        const out = won === at && count > 1 ? point(middle, 3.4) : undefined;
        return (
          <g
            key={at}
            className="transition-[opacity,translate] duration-300 ease-lift"
            style={{ opacity: won === undefined || won === at ? 1 : 0.32, translate: out && out.split(" ").map((value) => `${value}px`).join(" ") }}
          >
            <path d={piece(at, count)} fill={fill} className="stroke-card" strokeWidth={line} />
            {text && (
              <text
                transform={`rotate(${middle}) translate(0 ${text.along ? -80 : -88}) ${text.along ? "" : "rotate(90)"}`}
                fill={ink}
                fontSize={text.size}
                fontWeight="700"
                textAnchor={text.along ? "middle" : "start"}
                dominantBaseline="central"
              >
                {label}
              </text>
            )}
          </g>
        );
      })}
      {/* The pins that the pointer ticks against */}
      {count > 1 && count <= 60 && slices.map((_, at) => <circle key={at} r={count > 30 ? 0.7 : 1.2} transform={`rotate(${at * size}) translate(0 -96.8)`} className="fill-card" />)}
    </svg>
  );
}

interface Count {
  name: string;
  value: number;
  dot?: string;
}

/** What was counted so far. It stands in a corner of a wide stage (`inside`), or in a row below it. */
export function Counts({ rows, inside }: { rows: readonly Count[]; inside?: boolean }) {
  return (
    <dl className={inside ? "absolute top-5 left-5 grid w-44 gap-2 @max-[64rem]:hidden" : "mt-3 grid auto-cols-fr grid-flow-col gap-2 @min-[64rem]:hidden"}>
      {rows.map(({ name, value, dot }) => (
        <div key={name} className={cn("flex h-11 min-w-0 items-center justify-between gap-1.5 rounded-control px-3.5", inside ? "bg-card" : "bg-brand-tint max-sm:px-2")}>
          <dt className="flex min-w-0 items-center gap-1.5 text-sm text-muted-foreground">
            {dot && <span aria-hidden className="size-2.5 shrink-0 rounded-full @max-[18rem]:hidden" style={{ background: dot }} />}
            <span className="truncate">{name}</span>
          </dt>
          <dd key={value} className="bump text-h4 font-semibold tabular-nums">
            {value.toLocaleString("en-US")}
          </dd>
        </div>
      ))}
    </dl>
  );
}

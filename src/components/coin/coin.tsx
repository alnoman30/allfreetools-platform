"use client";

import { useImperativeHandle, useRef } from "react";

import type { Side } from "@/lib/coin/game";
import { cn } from "@/lib/utils";

import heads from "./heads.svg";
import tails from "./tails.svg";

export const faces = [heads, tails] as const;

/** Milliseconds from the flip until the coin touches the table. */
export const FLIGHT = 1000;
const SETTLE = 400;
const TOTAL = FLIGHT + SETTLE;
const at = (ms: number) => ms / TOTAL;

const RISE = "cubic-bezier(0.33, 0.66, 0.66, 1)";
const FALL = "cubic-bezier(0.33, 0, 0.66, 0.33)";

export interface CoinHandle {
  /** Tosses the coin so that it lands with this side up. */
  flip: (side: Side, delay?: number) => void;
  /** Lifts the coin and shows this side, turning it over when needed. */
  present: (side: Side) => void;
}

interface CoinProps {
  ref: React.Ref<CoinHandle>;
  /** How high it flies, in percent of its own size. */
  height?: number;
  /** Half the thickness of the coin in pixels. */
  depth?: number;
  shadow?: boolean;
  className?: string;
}

/** The small picture of one side, for labels and lists. */
export function Face({ side, className }: { side: Side; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- a small vector file, nothing to resize
  return <img src={faces[side].src} width={240} height={240} alt="" draggable={false} className={cn("select-none", className)} />;
}

/** A coin with two faces and an edge that flips in space. The result is decided outside. */
export function Coin({ ref, height = 42, depth = 5, shadow, className }: CoinProps) {
  const body = useRef<HTMLSpanElement>(null);
  const lift = useRef<HTMLSpanElement>(null);
  const ground = useRef<HTMLSpanElement>(null);
  const up = useRef<Side>(0);

  useImperativeHandle(ref, () => ({
    flip(side, delay = 0) {
      const from = up.current * 180;
      const to = side * 180;
      up.current = side;
      if (!body.current || !lift.current) return;
      body.current.style.transform = `rotateX(${to}deg)`;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const timing = { duration: TOTAL, delay, fill: "backwards" } as const;
      const end = 5 * 360 + to;
      body.current.animate(
        [
          { transform: `rotateX(${from}deg)`, easing: "linear" },
          { transform: `rotateX(${end}deg)`, offset: at(FLIGHT), easing: "ease-out" },
          { transform: `rotateX(${end + 16}deg)`, offset: at(1120), easing: "ease-in-out" },
          { transform: `rotateX(${end - 8}deg)`, offset: at(1260), easing: "ease-in-out" },
          { transform: `rotateX(${end}deg)` },
        ],
        timing,
      );
      lift.current.animate(
        [
          { transform: "translateY(0) scale(1)", easing: RISE },
          { transform: `translateY(-${height}%) scale(1.12)`, offset: at(480), easing: FALL },
          { transform: "translateY(0) scale(1)", offset: at(FLIGHT), easing: RISE },
          { transform: `translateY(-${height * 0.16}%) scale(1.015)`, offset: at(1120), easing: FALL },
          { transform: "translateY(0) scale(1)", offset: at(1240), easing: RISE },
          { transform: `translateY(-${height * 0.04}%) scale(1)`, offset: at(1310), easing: FALL },
          { transform: "translateY(0) scale(1)" },
        ],
        timing,
      );
      ground.current?.animate(
        [
          { transform: "scaleX(1)", opacity: 1, easing: RISE },
          { transform: "scaleX(0.5)", opacity: 0.35, offset: at(480), easing: FALL },
          { transform: "scaleX(1)", opacity: 1, offset: at(FLIGHT) },
          { transform: "scaleX(1)", opacity: 1 },
        ],
        timing,
      );
    },
    present(side) {
      const from = up.current * 180;
      const to = side * 180;
      up.current = side;
      if (!body.current || !lift.current) return;
      body.current.style.transform = `rotateX(${to}deg)`;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      if (from !== to) body.current.animate([{ transform: `rotateX(${from}deg)` }, { transform: `rotateX(${side ? to : 360}deg)` }], { duration: 420, easing: "ease-in-out" });
      lift.current.animate([{ transform: "scale(1)", easing: "ease-out" }, { transform: "scale(1.16)", offset: 0.4, easing: "ease-in-out" }, { transform: "scale(0.98)", offset: 0.75, easing: "ease-out" }, { transform: "scale(1)" }], { duration: 640 });
    },
  }));

  return (
    <span aria-hidden className={cn("relative block aspect-square w-full perspective-[68rem]", className)}>
      {shadow && <span ref={ground} className="absolute inset-x-[18%] -bottom-[9%] h-[5%] rounded-[50%] bg-brand/14" />}
      <span ref={lift} className="block size-full transform-3d">
        <span ref={body} className="relative block size-full transform-3d">
          {/* The edge: thin slices between the two faces. */}
          {Array.from({ length: depth * 2 - 1 }, (_, index) => (
            <span key={index} className="absolute inset-[0.4%] rounded-full bg-[#b97f1d]" style={{ transform: `translateZ(${index - depth + 1}px)` }} />
          ))}
          <span className="absolute inset-0 backface-hidden" style={{ transform: `translateZ(${depth}px)` }}>
            <Face side={0} className="size-full" />
          </span>
          <span className="absolute inset-0 backface-hidden" style={{ transform: `rotateX(180deg) translateZ(${depth}px)` }}>
            <Face side={1} className="size-full" />
          </span>
        </span>
      </span>
    </span>
  );
}

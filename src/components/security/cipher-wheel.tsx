"use client";

import { useRef, useState } from "react";

import { ALPHABET, turnBy } from "@/lib/text/caesar";
import { cn } from "@/lib/utils";

const STEP = 360 / 26;
const places = Array.from(ALPHABET, (letter, index) => ({ letter, index }));
/** Where something stands on a circle around the middle. 0 is the top. */
const at = (place: number, radius: number) => {
  const angle = (place * STEP * Math.PI) / 180;
  return [Math.round(Math.sin(angle) * radius * 100) / 100, Math.round(-Math.cos(angle) * radius * 100) / 100] as const;
};

/**
 * Two rings of letters. The one outside turns, and shows what each letter inside becomes.
 * `spin` counts every step that was ever made, so the ring always turns the short way.
 */
export function CipherWheel({ spin, onSpin }: { spin: number; onSpin: (spin: number) => void }) {
  const svg = useRef<SVGSVGElement>(null);
  const grip = useRef<{ angle: number; spin: number }>(undefined);
  const [held, setHeld] = useState(false);
  const key = turnBy(spin);

  function angleOf(event: React.PointerEvent) {
    const { left, top, width, height } = svg.current!.getBoundingClientRect();
    return (Math.atan2(event.clientX - left - width / 2, top + height / 2 - event.clientY) * 180) / Math.PI;
  }

  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label="Cipher wheel"
      aria-valuemin={0}
      aria-valuemax={25}
      aria-valuenow={key}
      aria-valuetext={`Key ${key}. A becomes ${ALPHABET[key]}.`}
      onKeyDown={(event) => {
        const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 5, PageDown: -5, Home: -key, End: 25 - key }[event.key];
        if (by === undefined) return;
        event.preventDefault();
        onSpin(spin + by);
      }}
      onPointerDown={(event) => {
        if (event.button) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        grip.current = { angle: angleOf(event), spin };
        setHeld(true);
      }}
      onPointerMove={(event) => {
        if (!grip.current) return;
        const angle = angleOf(event);
        const moved = ((angle - grip.current.angle + 540) % 360) - 180;
        const steps = Math.round(moved / STEP);
        if (!steps) return;
        // Starts anew with every letter, so the wheel can be turned round and round.
        grip.current = { angle: grip.current.angle + steps * STEP, spin: grip.current.spin - steps };
        onSpin(grip.current.spin);
      }}
      onPointerUp={() => {
        grip.current = undefined;
        setHeld(false);
      }}
      onPointerCancel={() => {
        grip.current = undefined;
        setHeld(false);
      }}
      className={cn("mx-auto aspect-square w-full max-w-80 max-sm:max-w-70 touch-none rounded-full select-none focus-visible:outline-offset-4", held ? "cursor-grabbing" : "cursor-grab")}
    >
      <svg ref={svg} viewBox="-160 -160 320 320" className="size-full" aria-hidden>
        <circle r="158" className="fill-brand" />
        <circle r="108" className="fill-card" />
        <circle r="108" className="fill-brand-tint" />
        {/* The pair that belongs together at the top. */}
        <path d={`M${at(-0.5, 158).join(" ")} A158 158 0 0 1 ${at(0.5, 158).join(" ")} L${at(0.5, 64).join(" ")} A64 64 0 0 0 ${at(-0.5, 64).join(" ")} Z`} className="fill-amber" />
        <g className="transition-transform duration-150 ease-out motion-reduce:transition-none" style={{ transform: `rotate(${-spin * STEP}deg)` }}>
          {places.map(({ letter, index }) => {
            const [x, y] = at(index, 133);
            return (
              <text key={letter} transform={`translate(${x} ${y}) rotate(${index * STEP})`} textAnchor="middle" dominantBaseline="central" fontSize="21" fontWeight="600" className={cn("transition-[fill] duration-150", index === key ? "fill-on-amber" : "fill-white")}>
                {letter}
              </text>
            );
          })}
        </g>
        {places.map(({ letter, index }) => {
          const [x, y] = at(index, 87);
          return (
            <text key={letter} transform={`translate(${x} ${y}) rotate(${index * STEP})`} textAnchor="middle" dominantBaseline="central" fontSize="16" fontWeight="600" className="fill-foreground">
              {letter}
            </text>
          );
        })}
        <circle r="64" className="fill-card" />
        <text textAnchor="middle" y="-20" fontSize="13" fontWeight="500" className="fill-muted-foreground">
          Key
        </text>
        <text textAnchor="middle" y="27" fontSize="46" fontWeight="600" letterSpacing="-1" className="fill-foreground">
          {key}
        </text>
      </svg>
    </div>
  );
}

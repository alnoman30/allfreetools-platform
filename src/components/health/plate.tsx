"use client";

import { useRef } from "react";

import type { Macro, Split } from "@/lib/health/body";

export const macroColors: Record<Macro, string> = { carbs: "#ffc247", protein: "var(--tone)", fat: "color-mix(in oklab, var(--tone) 32%, white)" };
const SIZE = 340;
const C = SIZE / 2;
const FOOD = 118;
const LEAST = 5;

const at = (percent: number, radius: number) => {
  const angle = (percent / 100) * 2 * Math.PI - Math.PI / 2;
  // Rounded, because the last digits of a sine are not the same on every computer.
  return [Number((C + Math.cos(angle) * radius).toFixed(2)), Number((C + Math.sin(angle) * radius).toFixed(2))] as const;
};

function slice(from: number, to: number) {
  const [x, y] = at(from, FOOD);
  const [u, v] = at(to, FOOD);
  return `M${C} ${C}L${x} ${y}A${FOOD} ${FOOD} 0 ${to - from > 50 ? 1 : 0} 1 ${u} ${v}Z`;
}

/** A plate cut into carbs, protein and fat. The two cuts can be moved. */
export function Plate({ split, onChange }: { split: Split; onChange: (split: Split) => void }) {
  const board = useRef<SVGSVGElement>(null);
  const first = split.carbs;
  const second = split.carbs + split.protein;
  const move = (cut: 0 | 1, to: number) => {
    const value = Math.round(to);
    if (cut === 0) {
      const carbs = Math.min(second - LEAST, Math.max(LEAST, value));
      onChange({ carbs, protein: second - carbs, fat: split.fat });
    } else {
      const end = Math.min(100 - LEAST, Math.max(first + LEAST, value));
      onChange({ carbs: first, protein: end - first, fat: 100 - end });
    }
  };
  function drag(cut: 0 | 1, event: React.PointerEvent) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const box = board.current!.getBoundingClientRect();
    const angle = Math.atan2(event.clientY - box.top - box.height / 2, event.clientX - box.left - box.width / 2);
    move(cut, ((((angle + Math.PI / 2) / (2 * Math.PI)) * 100 + 100) % 100));
  }
  const parts = [
    { id: "carbs", name: "Carbs", from: 0, to: first, text: "#16181d" },
    { id: "protein", name: "Protein", from: first, to: second, text: "#fff" },
    { id: "fat", name: "Fat", from: second, to: 100, text: "#16181d" },
  ] as const;
  return (
    <svg ref={board} viewBox={`0 0 ${SIZE} ${SIZE}`} className="mx-auto block w-full max-w-90 select-none">
      <circle cx={C} cy={C} r={C - 4} fill="#fff" stroke="color-mix(in oklab, var(--tone) 22%, white)" strokeWidth={2} />
      <circle cx={C} cy={C} r={FOOD + 10} fill="color-mix(in oklab, var(--tone) 7%, white)" />
      {parts.map((part) => (
        <path key={part.id} d={slice(part.from, part.to)} fill={macroColors[part.id]} stroke="#fff" strokeWidth={4} strokeLinejoin="round" />
      ))}
      {parts.map((part) => {
        const [x, y] = at((part.from + part.to) / 2, 72);
        const wide = part.to - part.from >= 14;
        return (
          <text key={part.id} x={x} y={y} textAnchor="middle" fill={part.text} className="pointer-events-none tabular-nums">
            <tspan x={x} dy={wide ? 0 : 6} fontSize={wide ? 22 : 15} fontWeight={600}>
              {part.to - part.from}%
            </tspan>
            {wide && (
              <tspan x={x} dy={18} fontSize={13}>
                {part.name}
              </tspan>
            )}
          </text>
        );
      })}
      {([first, second] as const).map((value, index) => {
        const cut = index as 0 | 1;
        const [x, y] = at(value, FOOD + 10);
        return (
          <g
            key={index}
            role="slider"
            tabIndex={0}
            aria-label={cut === 0 ? "Between carbs and protein" : "Between protein and fat"}
            aria-valuemin={cut === 0 ? LEAST : first + LEAST}
            aria-valuemax={cut === 0 ? second - LEAST : 100 - LEAST}
            aria-valuenow={value}
            aria-valuetext={`Carbs ${split.carbs}%, protein ${split.protein}%, fat ${split.fat}%`}
            onPointerDown={(event) => event.currentTarget.setPointerCapture(event.pointerId)}
            onPointerMove={(event) => drag(cut, event)}
            onKeyDown={(event) => {
              const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 5, PageDown: -5 }[event.key];
              if (!step) return;
              event.preventDefault();
              move(cut, value + step);
            }}
            className="group cursor-grab touch-none outline-none active:cursor-grabbing"
          >
            <circle cx={x} cy={y} r={24} fill="transparent" />
            <circle cx={x} cy={y} r={13} fill="#fff" stroke="var(--tone)" strokeWidth={3} className="transition-[stroke-width] duration-120 group-hover:[stroke-width:5] group-focus-visible:[stroke-width:7]" />
          </g>
        );
      })}
    </svg>
  );
}

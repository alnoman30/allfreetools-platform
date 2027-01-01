"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import type { Cycle } from "@/lib/health/cycle";
import { daysInMonth, MONTHS, toSerial, WEEKDAYS, type Day } from "@/lib/time/calendar";
import { cn } from "@/lib/utils";

type Mark = "period" | "maybe" | "fertile" | "ovulation";

const looks: Record<Mark, string> = {
  period: "bg-brand font-semibold text-white",
  maybe: "border border-dashed border-brand-line bg-brand-soft font-medium text-brand-text",
  fertile: "bg-amber/45 font-medium text-on-amber",
  ovulation: "bg-amber font-semibold text-on-amber ring-2 ring-[#b97c06]",
};
const names: Record<Mark, string> = { period: "Period", maybe: "May begin", fertile: "Fertile", ovulation: "Egg released" };

/** What a day is. The first thing that fits wins. */
function markOf(day: number, cycles: readonly Cycle[]): Mark | undefined {
  const inside = ({ first, last }: { first: number; last: number }) => day >= first && day <= last;
  for (const [index, cycle] of cycles.entries()) {
    if (inside(cycle.period)) return "period";
    if (index && inside(cycle.start)) return "maybe";
    if (inside(cycle.ovulation) && cycle.ovulation.first === cycle.ovulation.last) return "ovulation";
    if (inside(cycle.fertile)) return "fertile";
  }
}

/** Three months next to each other, with the days that matter. */
export function Months({ from, today, cycles, period }: { from: Day; today?: Day; cycles: readonly Cycle[]; /** Shows the period first, or the fertile days. */ period?: boolean }) {
  const [page, setPage] = useState(0);
  const start = from.year * 12 + from.month - 1 + page;
  const months = [0, 1, 2].map((step) => ({ year: Math.floor((start + step) / 12), month: ((start + step) % 12) + 1 }));
  const now = today && toSerial(today);
  const varies = cycles.some((cycle) => cycle.start.last > cycle.start.first);
  const legend = (period ? (["period", "maybe", "fertile", "ovulation"] as const) : (["fertile", "ovulation", "period", "maybe"] as const)).filter((mark) => (mark === "maybe" ? varies : mark === "ovulation" ? !varies : true));
  const arrow = "grid size-10 place-items-center rounded-control border border-input text-brand-text transition-colors duration-120 hover:border-brand-line hover:bg-brand-tint disabled:border-border disabled:text-tertiary/50";
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ul aria-label="What the colors mean" className="flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-muted-foreground">
          {legend.map((mark) => (
            <li key={mark} className="flex items-center gap-2">
              <span aria-hidden className={cn("size-3.5 rounded-full", looks[mark], "ring-0")} />
              {names[mark]}
            </li>
          ))}
        </ul>
        <div className="ml-auto flex gap-2">
          <button type="button" aria-label="Earlier months" disabled={page <= 0} onClick={() => setPage(page - 1)} className={arrow}>
            <ChevronLeft className="size-5" />
          </button>
          <button type="button" aria-label="Later months" disabled={page >= 9} onClick={() => setPage(page + 1)} className={arrow}>
            <ChevronRight className="size-5" />
          </button>
        </div>
      </div>
      <div className="mt-4 grid gap-x-8 gap-y-6 md:grid-cols-2 xl:grid-cols-3">
        {months.map(({ year, month }, index) => {
          const first = toSerial({ year, month, day: 1 });
          const empty = (((first + 4) % 7) + 7) % 7;
          return (
            <section key={`${year}-${month}`} aria-label={`${MONTHS[month - 1]} ${year}`} className={cn(index === 2 && "md:max-xl:hidden", index > 0 && "max-md:border-t max-md:pt-5")}>
              <h2 className="text-center font-semibold">
                {MONTHS[month - 1]} {year}
              </h2>
              <div aria-hidden className="mt-2 grid grid-cols-7 text-center text-sm text-tertiary">
                {WEEKDAYS.map((name) => (
                  <span key={name}>{name[0]}</span>
                ))}
              </div>
              <ol className="mt-1 grid grid-cols-7 gap-y-1 text-center text-sm tabular-nums">
                {Array.from({ length: daysInMonth(year, month) }, (_, dayIndex) => {
                  const day = first + dayIndex;
                  const mark = markOf(day, cycles);
                  return (
                    <li key={day} style={dayIndex ? undefined : { gridColumnStart: empty + 1 }} className="grid h-10 place-items-center">
                      <span className={cn("grid size-9 place-items-center rounded-full", mark && looks[mark], day === now && "underline decoration-2 underline-offset-3")}>
                        {dayIndex + 1}
                        {(mark || day === now) && <span className="sr-only">{[mark && names[mark], day === now && "today"].filter(Boolean).join(", ")}</span>}
                      </span>
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
      </div>
    </div>
  );
}

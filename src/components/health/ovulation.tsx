"use client";

import { CycleCare, CycleFields, Private, useCycle } from "@/components/health/cycle-fields";
import { CycleRing } from "@/components/health/cycle-ring";
import { cell, cellHead, Panel } from "@/components/money/parts";
import { CopyButton, layout, Row } from "@/components/units/parts";
import { cycles, passed, PREGNANCY } from "@/lib/health/cycle";
import { fromSerial, fromToday, toSerial, writeRange, writeShortDay, writeShortRange } from "@/lib/time/calendar";
import { cn } from "@/lib/utils";

/** The days on which a pregnancy is most likely, counted from the last period. */
export function OvulationCalculator() {
  const cycle = useCycle();
  const { input, today } = cycle;
  const now = today ? toSerial(today) : 0;
  const all = today ? cycles(input ?? { last: today, shortest: cycle.cycle, longest: cycle.longest, period: cycle.period }, (input ? passed(input) : 0) + 9) : [];
  const from = Math.max(0, all.findIndex((one) => one.fertile.last >= now));
  const shown = all[from];
  const open = shown && input && now >= shown.fertile.first;
  const when = shown && writeRange(shown.fertile.first, shown.fertile.last);
  const due = shown && { first: shown.ovulation.first + PREGNANCY, last: shown.ovulation.last + PREGNANCY };

  return (
    <div className={layout.page}>
      <div className={cn(layout.card, "lg:col-span-2")}>
        <CycleFields cycle={cycle} />
        <div className="mt-6 grid items-center gap-6 rounded-panel bg-brand-tint p-4 md:p-6 lg:grid-cols-2 lg:gap-10 xl:px-12">
          {shown ? (
            <CycleRing key={input ? shown.period.first : "example"} cycle={shown} today={input && now} title={input ? `Your cycle from ${writeRange(shown.period.first, shown.next.last - 1)}. Fertile days: ${when}.` : "An example of a cycle"}>
              <p className="text-sm text-muted-foreground">{input ? "Fertile days" : "An example"}</p>
              <p className="mt-0.5 text-[clamp(1.125rem,5vw,1.5rem)] leading-tight font-semibold text-balance">{writeShortRange(shown.fertile.first, shown.fertile.last)}</p>
              {input && <p className="mt-1 text-sm text-muted-foreground">{open ? "right now" : fromToday(shown.fertile.first - now)}</p>}
            </CycleRing>
          ) : (
            <div className="mx-auto aspect-square w-full max-w-112" />
          )}
          <div className="min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div aria-live="polite">
                <p className="text-sm font-medium text-muted-foreground">Your most fertile days</p>
                <p className="mt-0.5 text-[clamp(1.5rem,5.5vw,2.125rem)] leading-tight font-semibold tracking-[-0.02em] text-balance">{input ? when : "–"}</p>
                <p className="mt-1 text-muted-foreground">{!input ? "Choose the first day of your last period." : open ? "You are in this time now." : `They begin ${fromToday(shown.fertile.first - now)}.`}</p>
              </div>
              <CopyButton text={input && when} label="Copy the days" />
            </div>
            <dl className="mt-4">
              <Row name={<Dot className="bg-amber ring-2 ring-[#b97c06]">Egg released about</Dot>} value={input ? writeShortRange(shown.ovulation.first, shown.ovulation.last) : "–"} />
              <Row name={<Dot className="bg-brand">Next period</Dot>} value={input ? writeShortRange(shown.next.first, shown.next.last) : "–"} />
              <Row name="A pregnancy test works from" value={input ? writeShortDay(fromSerial(shown.next.last)) : "–"} />
              <Row name="Due date, if you get pregnant" value={input && due ? writeShortDay(fromSerial(Math.round((due.first + due.last) / 2))) : "–"} />
            </dl>
            <p className="mt-4 text-sm text-muted-foreground">An estimate from the calendar. Never use it as birth control.</p>
          </div>
        </div>
      </div>
      <div className="min-w-0">
        <Panel id="windows" title="The next six cycles" hint={input ? "The further away, the less sure." : "They are listed here when you choose a date."}>
          {input && (
            <table className="mt-4 w-full">
              <thead>
                <tr>
                  {["Fertile days", "Egg released about", "Next period"].map((head, index) => (
                    <th key={head} scope="col" className={cn(cellHead, index === 1 && "max-sm:hidden")}>
                      {head}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {all.slice(from, from + 6).map((one) => (
                  <tr key={one.start.first} className="h-12 border-t">
                    <th scope="row" className={cn(cell, "font-semibold")}>
                      {writeShortRange(one.fertile.first, one.fertile.last)}
                    </th>
                    <td className={cn(cell, "text-muted-foreground max-sm:hidden")}>{writeShortRange(one.ovulation.first, one.ovulation.last)}</td>
                    <td className={cn(cell, "text-muted-foreground")}>{writeShortRange(one.next.first, one.next.last)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Panel>
      </div>
      <div className="rounded-panel border border-input bg-card p-5">
        <CycleCare cycle={cycle}>An egg can come days earlier or later, even in a regular cycle. So never use these dates as birth control. An ovulation test measures the hormone that rises just before.</CycleCare>
        <Private />
      </div>
    </div>
  );
}

function Dot({ className, children }: { className: string; children: React.ReactNode }) {
  return (
    <span className="flex items-center gap-2.5">
      <span aria-hidden className={cn("size-3 shrink-0 rounded-full", className)} />
      {children}
    </span>
  );
}

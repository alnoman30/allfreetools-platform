"use client";

import { CycleCare, CycleFields, Private, useCycle } from "@/components/health/cycle-fields";
import { Months } from "@/components/health/months";
import { Callout, cell, cellHead, Panel, Stats } from "@/components/money/parts";
import { Answer } from "@/components/time/parts";
import { layout } from "@/components/units/parts";
import { cycles, passed } from "@/lib/health/cycle";
import { fromSerial, fromToday, toSerial, weekday, writeRange, writeShortDay, writeShortRange } from "@/lib/time/calendar";
import { cn } from "@/lib/utils";

/** The next periods, counted from the last one. */
export function PeriodCalculator() {
  const cycle = useCycle();
  const { input, today } = cycle;
  const now = today ? toSerial(today) : 0;
  const skip = input ? passed(input) : 0;
  // Without a date, the page shows an example that begins today.
  const all = today ? cycles(input ?? { last: today, shortest: 28, longest: 28, period: 5 }, skip + 14) : [];
  const late = input && all.length ? now - all[0].next.last : 0;
  /** Up to two weeks late, people are still waiting for the same period. After that, they have most likely not typed the newest one. */
  const waiting = late > 0 && late <= 14;
  const coming = all[waiting ? 0 : skip];
  const range = coming && { ...coming.next };
  const day = input && now - toSerial(input.last) + 1;

  return (
    <div className={layout.page}>
      <div className={cn(layout.card, "lg:col-span-2")}>
        <CycleFields cycle={cycle} />
        <div className="mt-6 grid gap-x-3 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] xl:[&>dl]:mt-0 xl:[&>dl>div]:content-center">
          <Answer title={waiting ? "Your period was due" : "Your next period"} note={input && range ? (waiting ? `${late} ${late === 1 ? "day" : "days"} ago. If it has come since, type its first day above.` : range.first === range.last ? `${weekday(fromSerial(range.first))}, ${fromToday(range.first - now)}` : now >= range.first ? "It may begin any day now." : `Between ${range.first - now} and ${range.last - now} days from now`) : "Choose the first day of your last period."} copyText={input && range && writeRange(range.first, range.last)}>
            {input && range ? writeRange(range.first, range.last) : "–"}
          </Answer>
          <Stats
            items={[
              { name: "Today", value: input && late <= 14 ? `Day ${day}` : undefined, note: "of your cycle" },
              { name: "Fertile days", value: input && coming && !waiting ? writeShortRange(coming.fertile.first, coming.fertile.last) : undefined, note: "before that period" },
              { name: "The period after", value: input && coming ? writeShortRange(all[(waiting ? 0 : skip) + 1].next.first, all[(waiting ? 0 : skip) + 1].next.last) : undefined, note: "if nothing changes" },
            ]}
          />
        </div>
        {waiting && <Callout title="A few days late is common">Stress, travel, illness or a new medicine can move it. If you could be pregnant, a home test works from the first day your period is late.</Callout>}
        {late > 14 && <Callout title="Your date is a while ago">We counted on from a period {day! - 1} days ago. If you had one since, type that day. If not, talk to a doctor.</Callout>}
        <section aria-label="Calendar" className="mt-6 border-t pt-6">
          {!input && <p className="mb-4 text-muted-foreground">Your days show up in this calendar.</p>}
          {today && <Months key={input ? toSerial(input.last) : "example"} from={today} today={today} cycles={input ? all : []} period />}
        </section>
      </div>
      <div className="min-w-0">
        <Panel id="next" title="Your next six periods" hint={input ? "The further away, the less sure." : "They are listed here when you choose a date."}>
          {input && (
            <table className="mt-4 w-full">
              <thead>
                <tr>
                  {[cycle.varies ? "Begins between" : "Begins", "Ends about", "From today"].map((head, index) => (
                    <th key={head} scope="col" className={cellHead + (index === 1 ? " max-sm:hidden" : "")}>
                      {head}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {all.slice(waiting ? 1 : skip + 1, (waiting ? 1 : skip + 1) + 6).map((one) => (
                  <tr key={one.start.first} className="h-12 border-t">
                    <th scope="row" className={cell + " font-semibold"}>
                      {one.start.first === one.start.last ? writeShortDay(fromSerial(one.start.first)) : writeShortRange(one.start.first, one.start.last)}
                    </th>
                    <td className={cell + " text-muted-foreground max-sm:hidden"}>{writeShortDay(fromSerial(one.period.last))}</td>
                    <td className={cell + " text-muted-foreground"}>{fromToday(one.period.first - now)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Panel>
      </div>
      <div className="rounded-panel border border-input bg-card p-5">
        <CycleCare cycle={cycle}>This counts days, it does not look into your body. Never use it as birth control.</CycleCare>
        <Private />
      </div>
    </div>
  );
}

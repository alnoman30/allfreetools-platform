"use client";

import { useState } from "react";
import { EyeOff } from "lucide-react";

import { Segmented, Setting } from "@/components/image/fields";
import { Callout, Stepper } from "@/components/money/parts";
import { DateField, noDate, readDate, ResetButton, type TypedDate } from "@/components/time/parts";
import { usual } from "@/lib/health/cycle";
import { toSerial, type Day } from "@/lib/time/calendar";
import { useToday } from "@/lib/use-now";

/** The questions of both cycle calculators. What people answer is not saved anywhere, also not in this browser. */
export function useCycle() {
  const today = useToday();
  const [date, setDate] = useState<TypedDate>(noDate);
  const [varies, setVaries] = useState(false);
  const [cycle, setCycle] = useState(28);
  const [longest, setLongest] = useState(31);
  const [period, setPeriod] = useState(5);
  const read = readDate(date);
  const late = today && read.day ? toSerial(today) - toSerial(read.day) : undefined;
  const problem = late === undefined ? undefined : late < 0 ? "This day is still to come." : late > 366 ? "Take a day from the last 12 months." : undefined;
  const last: Day | undefined = problem ? undefined : read.day;
  const most = varies ? Math.max(cycle, longest) : cycle;
  const unusual = cycle < usual.cycle[0] || most > usual.cycle[1] || (varies && most - cycle > 9) || period > usual.period[1];
  return { today, date, setDate, varies, setVaries, cycle, setCycle, longest: most, setLongest, period, setPeriod, problem, last, unusual, input: last && today ? { last, shortest: cycle, longest: most, period, today } : undefined };
}

export function CycleFields({ cycle: c }: { cycle: ReturnType<typeof useCycle> }) {
  return (
    <>
      <div className="grid gap-x-6 gap-y-4 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <DateField label="First day of your last period" value={c.date} onChange={c.setDate} problem={c.problem} />
        <div className="grid gap-3 min-[22rem]:grid-cols-2 sm:gap-4">
          <Stepper label={c.varies ? "Shortest cycle" : "Cycle length"} name="day" value={c.cycle} min={18} max={60} onChange={c.setCycle} />
          {c.varies ? <Stepper label="Longest cycle" name="day" value={c.longest} min={c.cycle} max={60} onChange={c.setLongest} /> : <Stepper label="Days of bleeding" name="day" value={c.period} min={1} max={12} onChange={c.setPeriod} />}
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <Segmented
            label="How regular your cycle is"
            value={c.varies ? "varies" : "regular"}
            onChange={(value) => {
              c.setVaries(value === "varies");
              if (value === "varies" && c.longest <= c.cycle) c.setLongest(c.cycle + 3);
            }}
            options={[
              { value: "regular", label: "Always the same" },
              { value: "varies", label: "It varies" },
            ]}
          />
          <span className="text-sm text-muted-foreground">Count from the first day of one period to the first day of the next.</span>
        </div>
        <div className="-mr-3 ml-auto">
          <ResetButton
            disabled={c.date === noDate && !c.varies && c.cycle === 28 && c.period === 5}
            onClick={() => {
              c.setDate(noDate);
              c.setVaries(false);
              c.setCycle(28);
              c.setLongest(31);
              c.setPeriod(5);
            }}
          />
        </div>
      </div>
    </>
  );
}

/** What the calendar cannot know, and when to ask someone who can. */
export function CycleCare({ cycle: { unusual }, children }: { cycle: ReturnType<typeof useCycle>; children: React.ReactNode }) {
  return (
    <Setting title="Before you rely on it">
      <p className="text-sm text-muted-foreground">{children}</p>
      {unusual && <Callout title="Worth a word with a doctor">For most adults a cycle takes 24 to 38 days and bleeding 4 to 8 days. Outside of that, a doctor can tell you if something is behind it, and dates from a calendar are less sure.</Callout>}
    </Setting>
  );
}

export function Private() {
  return (
    <Setting title="Private">
      <p className="flex items-start gap-2.5 text-sm text-muted-foreground">
        <EyeOff aria-hidden className="mt-0.5 size-4.5 shrink-0 text-brand-text" strokeWidth={1.75} />
        Your dates stay on this page. We do not send or save them, and they are gone when you close it.
      </p>
    </Setting>
  );
}

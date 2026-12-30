"use client";

import { useState } from "react";
import { Cake } from "lucide-react";

import { Setting } from "@/components/image/fields";
import { Answer, DateField, noDate, readDate, ResetButton, typedDate, type TypedDate } from "@/components/time/parts";
import { layout, Row } from "@/components/units/parts";
import { QuickTable, type QuickList } from "@/components/units/quick-table";
import { between, birthdays, fromSerial, toSerial, weekday, writeDay, writeShortDay, writeSpan, type Day } from "@/lib/time/calendar";
import { useToday } from "@/lib/use-now";
import { cn } from "@/lib/utils";

const number = (value: number) => value.toLocaleString("en-US");
const some = (value: number, unit: string) => `${number(value)} ${unit}${value === 1 ? "" : "s"}`;

/** Round numbers of days and seconds that people like to celebrate. */
const milestones = [
  { name: "1,000 days", days: 1000 },
  { name: "10,000 days", days: 10_000 },
  { name: "1 billion seconds", days: Math.floor(1e9 / 86_400) },
  { name: "20,000 days", days: 20_000 },
  { name: "25,000 days", days: 25_000 },
  { name: "30,000 days", days: 30_000 },
];

/** Exact age, the next birthday, and the difference between two people. */
export function AgeCalculator({ aside }: { aside: React.ReactNode }) {
  const today = useToday();
  const [birthText, setBirth] = useState<TypedDate>(noDate);
  /** Stays empty while the age is for today, so the date moves on by itself. */
  const [onText, setOn] = useState<TypedDate>();
  const birth = readDate(birthText).day;
  const on = onText ? readDate(onText).day : today;
  const early = Boolean(birth && on && toSerial(on) < toSerial(birth));
  const isToday = Boolean(on && today && toSerial(on) === toSerial(today));
  const known = birth && on && !early ? { birth, on } : undefined;

  return (
    <div className={layout.page}>
      <div className={layout.card}>
        <div className="grid gap-x-8 gap-y-3 md:grid-cols-2">
          <DateField label="Date of birth" value={birthText} onChange={setBirth} problem={early ? "This is after the date on the right." : undefined} hint="You can also paste a date, such as 7/18/1992." />
          <DateField
            label="Age on this date"
            value={onText ?? (today ? typedDate(today) : noDate)}
            onChange={setOn}
            hint={
              onText && !isToday ? (
                <button type="button" onClick={() => setOn(undefined)} className="font-medium text-brand-text hover:underline">
                  Back to today
                </button>
              ) : (
                "Today"
              )
            }
          />
        </div>
        <Age known={known} isToday={isToday} />
        <div className="mt-3 -mb-1 flex justify-end">
          <ResetButton
            disabled={birthText === noDate && !onText}
            onClick={() => {
              setBirth(noDate);
              setOn(undefined);
            }}
          />
        </div>
      </div>

      <div className="lg:row-span-2">
        <Details known={known} isToday={isToday} />
        <div className="mt-5 max-lg:hidden">{aside}</div>
      </div>

      <div className="grid gap-5 xl:gap-6">
        <Difference />
        {today && <Years year={today.year} chosen={birth?.year} onPick={(year) => setBirth({ ...birthText, year: String(year) })} />}
      </div>
      <div className="lg:hidden">{aside}</div>
    </div>
  );
}

type Known = { birth: Day; on: Day } | undefined;

function Age({ known, isToday }: { known: Known; isToday: boolean }) {
  if (!known) {
    return (
      <Answer className="mt-4" title="Age" note="Fill in the date of birth to see it.">
        –
      </Answer>
    );
  }
  const { birth, on } = known;
  const age = writeSpan(between(birth, on));
  const days = toSerial(on) - toSerial(birth);
  const { last, next, left, length, turning } = birthdays(birth, on);
  const birthday = left === 0 && days > 0;
  const passed = birthday ? 0 : (length - left) / length;
  return (
    <>
      <Answer className="mt-4" title={isToday ? "Age today" : `Age on ${writeDay(on)}`} copyText={age} note={birthday ? "Happy birthday!" : days ? `${some(days, "day")} in all` : "Born on this day"}>
        {age}
      </Answer>
      {/* The year between two birthdays, with today in it. */}
      <div className="mt-6 text-sm tabular-nums">
        <div role="img" aria-label={birthday ? `Birthday number ${turning}` : `${some(left, "day")} until the next birthday`} className="relative h-3 rounded-full bg-muted">
          <div className="absolute inset-y-0 left-0 rounded-full bg-amber" style={{ width: `max(0.75rem, ${passed * 100}%)` }} />
          <span className="absolute top-1/2 grid size-8 -translate-1/2 place-items-center rounded-full border-2 border-card bg-brand text-primary-foreground" style={{ left: `clamp(1rem, ${passed * 100}%, 100% - 1rem)` }}>
            <Cake aria-hidden className="size-4" />
          </span>
        </div>
        <div className="mt-3 flex justify-between gap-2 whitespace-nowrap text-muted-foreground max-[23rem]:text-xs">
          <span>{writeShortDay(birthday ? next : last)}</span>
          <span className="font-semibold text-foreground">{birthday ? `Turns ${turning} on this day` : `${some(left, "day")} to go`}</span>
          <span>{writeShortDay(birthday ? { ...next, year: next.year + 1 } : next)}</span>
        </div>
      </div>
    </>
  );
}

function Details({ known, isToday }: { known: Known; isToday: boolean }) {
  const days = known ? toSerial(known.on) - toSerial(known.birth) : undefined;
  const span = known && between(known.birth, known.on);
  const born = known && toSerial(known.birth);
  const coming = known && birthdays(known.birth, known.on);
  const leap = known?.birth.month === 2 && known.birth.day === 29;
  return (
    <div className="rounded-panel border border-input bg-card p-5">
      <Setting title="Next birthday">
        <p className="text-h3 font-semibold tabular-nums">{!coming ? "–" : coming.left === 0 ? (isToday ? "Today" : "On this day") : `In ${some(coming.left, "day")}`}</p>
        <p className="mt-0.5 text-sm text-muted-foreground">{coming ? `${weekday(coming.next)}, ${writeDay(coming.next)}, turning ${coming.turning}` : "The weekday, and the age by then."}</p>
        {leap && <p className="mt-2 text-sm text-muted-foreground">In years without February 29, this page counts March 1.</p>}
      </Setting>
      <Setting title="In all">
        <dl className="-my-3">
          <Row name="Born on a" value={known ? weekday(known.birth) : "–"} />
          <Row name="Months" value={span ? number(span.years * 12 + span.months) : "–"} />
          <Row name="Weeks" value={days === undefined ? "–" : `${number(Math.floor(days / 7))}${days % 7 ? ` and ${some(days % 7, "day")}` : ""}`} />
          <Row name="Days" value={days === undefined ? "–" : number(days)} />
          <Row name="Hours, about" value={days === undefined ? "–" : number(days * 24)} />
        </dl>
      </Setting>
      <Setting title="Milestones">
        <dl className="-my-3">
          {milestones.map((milestone) => {
            const past = days !== undefined && days >= milestone.days;
            return (
              <div key={milestone.name} className={cn("flex min-h-11 items-center justify-between gap-3 border-b py-2 last:border-b-0", past && "text-tertiary")}>
                <dt className="text-sm">{milestone.name}</dt>
                <dd className={cn("text-right tabular-nums", !past && "font-semibold")}>{born === undefined ? "–" : writeShortDay(fromSerial(born + milestone.days))}</dd>
              </div>
            );
          })}
        </dl>
      </Setting>
    </div>
  );
}

/** Two birthdays, and what lies between them. */
function Difference() {
  const [first, setFirst] = useState<TypedDate>(noDate);
  const [second, setSecond] = useState<TypedDate>(noDate);
  const a = readDate(first).day;
  const b = readDate(second).day;
  const apart = a && b ? toSerial(b) - toSerial(a) : undefined;
  const text = a && b ? writeSpan(apart! >= 0 ? between(a, b) : between(b, a)) : undefined;
  return (
    <section aria-labelledby="difference-title" className="rounded-panel border border-input bg-card p-4 pt-5 md:p-6">
      <h2 id="difference-title" className="text-h4 font-semibold">
        Age difference
      </h2>
      <p className="mt-1 mb-5 text-sm text-muted-foreground">Two dates of birth, for siblings, couples or friends.</p>
      <div className="grid gap-x-8 gap-y-1 md:grid-cols-2">
        <DateField label="First person" value={first} onChange={setFirst} />
        <DateField label="Second person" value={second} onChange={setSecond} />
      </div>
      <Answer className="mt-2" title="Apart" copyText={text} note={apart === undefined ? "Fill in both dates." : apart === 0 ? "Born on the same day" : `${some(Math.abs(apart), "day")}. The ${apart > 0 ? "first" : "second"} person is older.`}>
        {text ?? "–"}
      </Answer>
    </section>
  );
}

/** How old people are this year, by the year they were born in. */
function Years({ year, chosen, onPick }: { year: number; chosen?: number; onPick: (year: number) => void }) {
  const down = (from: number, to: number) => Array.from({ length: Math.max(0, from - to + 1) }, (_, index) => from - index);
  const list = (value: string, label: string, values: number[], more: string): QuickList => ({
    value,
    label,
    caption: `Age in ${year} by year of birth, ${values.at(-1)} to ${values[0]}`,
    values,
    wide: [0, 24],
    phone: [0, 12],
    more,
    heads: [`Age in ${year}`],
    row: (born) => [born === year ? "0" : `${year - born - 1} or ${year - born}`],
  });
  return (
    <QuickTable
      thing="year of birth"
      name="Born in"
      write={String}
      lists={[list("adults", "Adults", down(year - 18, year - 100), `Show back to ${year - 100}`), list("young", "Under 18", down(year, year - 17), "Show all years")]}
      chosen={chosen}
      onPick={onPick}
    />
  );
}

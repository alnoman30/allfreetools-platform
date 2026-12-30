"use client";

import { useRef, useState } from "react";
import { Check, Copy, Maximize, Minimize, Snowflake } from "lucide-react";

import { Segmented, Setting } from "@/components/image/fields";
import { Hills, Lights, Snow } from "@/components/time/christmas-scene";
import { Chart } from "@/components/time/parts";
import { CopyLink, layout, Row } from "@/components/units/parts";
import { beforeChristmas, countWeekdays, fromSerial, MONTHS, timeLeft, toSerial, weekday, writeDay, writeShortDay, type Day } from "@/lib/time/calendar";
import { useFullscreen } from "@/lib/use-fullscreen";
import { useHash } from "@/lib/use-hash";
import { useNow, useToday } from "@/lib/use-now";
import { cn } from "@/lib/utils";

type Goal = "eve" | "day" | "january";

const goals = {
  eve: { name: "Christmas Eve", month: 12, day: 24, hash: "#christmas-eve" },
  day: { name: "Christmas Day", month: 12, day: 25, hash: "#christmas-day" },
  january: { name: "Orthodox Christmas", month: 1, day: 7, hash: "#january-7" },
} as const;
const choices = [
  { value: "eve", label: "Dec 24", name: "Christmas Eve, December 24" },
  { value: "day", label: "Dec 25", name: "Christmas Day, December 25" },
  { value: "january", label: "Jan 7", name: "Orthodox Christmas, January 7" },
] as const;

const some = (value: number, unit: string) => `${value.toLocaleString("en-US")} ${unit}${value === 1 ? "" : "s"}`;
const two = (value: number) => String(value).padStart(2, "0");

/** The next time a date comes round, or today when it is that day. */
function next({ month, day }: { month: number; day: number }, today: Day): Day {
  const thisYear = { year: today.year, month, day };
  return toSerial(thisYear) >= toSerial(today) ? thisYear : { ...thisYear, year: today.year + 1 };
}

/** A live countdown to Christmas Eve, Christmas Day or January 7, with everything that comes before. */
export function Christmas({ aside }: { aside: React.ReactNode }) {
  const hash = useHash();
  const shared = (Object.keys(goals) as Goal[]).find((key) => goals[key].hash === hash);
  const [own, setGoal] = useState<Goal>();
  const [snowing, setSnowing] = useState(true);
  const today = useToday();
  const goal = own ?? shared ?? "day";
  const target = today && next(goals[goal], today);

  return (
    <div className={layout.page}>
      <div className={layout.card}>
        <Segmented<Goal> label="Count down to" value={goal} onChange={setGoal} options={choices} className="mb-4 sm:max-w-100" />
        <Scene goal={goal} target={target} today={today} snowing={snowing} onSnow={setSnowing} />
      </div>
      <div className="lg:row-span-2">
        <Until goal={goal} today={today} target={target} />
        <div className="mt-5 max-lg:hidden">{aside}</div>
      </div>
      <div className="grid gap-5 xl:gap-6">
        <KeyDates today={today} />
        <Months today={today} />
      </div>
      <div className="lg:hidden">{aside}</div>
    </div>
  );
}

function Scene({ goal, target, today, snowing, onSnow }: { goal: Goal; target?: Day; today?: Day; snowing: boolean; onSnow: (on: boolean) => void }) {
  const frame = useRef<HTMLDivElement>(null);
  const full = useFullscreen(frame);
  const now = useNow(1000);
  const { name } = goals[goal];
  const left = now !== undefined && target ? timeLeft(new Date(now), target) : undefined;
  const here = Boolean(today && target && toSerial(today) === toSerial(target));
  const sleeps = today && target ? toSerial(target) - toSerial(today) : undefined;
  const text = sleeps === undefined ? undefined : here ? `It is ${name}. Merry Christmas!` : `${some(sleeps, "sleep")} until ${name}, ${weekday(target!)}, ${writeDay(target!)}`;

  return (
    <div ref={frame} className={cn("relative isolate flex flex-col items-center overflow-hidden bg-brand-hover px-4 text-center text-primary-foreground", full.on ? "justify-center pb-44" : "min-h-120 rounded-control pt-16 pb-40 md:min-h-136 md:pt-20 md:pb-50")}>
      <Hills className="-z-10" />
      <Lights twinkling={snowing} />
      {snowing && <Snow />}
      <div className="absolute top-11 right-2 z-10 flex md:top-12 md:right-3">
        <SceneButton label={snowing ? "Stop the snow" : "Let it snow"} pressed={snowing} onClick={() => onSnow(!snowing)} className="motion-reduce:hidden">
          <Snowflake className={cn(!snowing && "opacity-60")} />
        </SceneButton>
        <CopyText text={text} />
        {full.able && (
          <SceneButton label={full.on ? "Leave full screen" : "Full screen"} onClick={full.toggle}>
            {full.on ? <Minimize /> : <Maximize />}
          </SceneButton>
        )}
      </div>

      {/* Read out once a day, not every second. */}
      <p aria-live="polite" className="sr-only">
        {text}
      </p>
      {here ? (
        <div className={cn("relative my-auto", full.on && "scale-125")}>
          <p className="text-h3 text-on-brand-muted">It is {name}</p>
          <p className="mt-2 text-[clamp(2.75rem,9vw,5.5rem)] leading-none font-semibold tracking-[-0.03em] text-balance">Merry Christmas!</p>
          <p className="mt-4 text-on-brand-muted">The countdown to the next one starts tomorrow.</p>
        </div>
      ) : (
        <div aria-hidden className="relative mt-6 md:mt-4">
          <p className={cn("font-semibold tracking-[-0.045em] tabular-nums", full.on ? "text-[clamp(8rem,30vmin,24rem)]" : "text-[clamp(7rem,17vw,12.5rem)]", "leading-[0.85]")}>{left ? left.days : "–"}</p>
          <p className="mt-3 text-h3 font-medium md:mt-4">{left?.days === 1 ? "day" : "days"}</p>
          <div className={cn("mt-6 flex justify-center gap-2 md:gap-3", full.on && "origin-top scale-110")}>
            {(["hours", "minutes", "seconds"] as const).map((unit) => (
              <div key={unit} className="w-22 rounded-control bg-brand-deep/55 py-2.5 md:w-28 md:py-3">
                <p className="text-[1.75rem] leading-8 font-semibold tabular-nums md:text-[2.25rem] md:leading-10">{left ? two(left[unit]) : "–"}</p>
                <p className="text-sm text-on-brand-muted">{unit}</p>
              </div>
            ))}
          </div>
        </div>
      )}
      {!here && (
        <p className="relative mt-6 text-balance md:text-lead">
          until <b className="font-semibold">{name}</b>
          {target && `, ${weekday(target)}, ${writeDay(target)}`}
        </p>
      )}
    </div>
  );
}

function SceneButton({ label, pressed, onClick, children, className }: { label: string; pressed?: boolean; onClick: () => void; children: React.ReactNode; className?: string }) {
  return (
    <button type="button" aria-label={label} title={label} aria-pressed={pressed} onClick={onClick} className={cn("grid size-11 place-items-center rounded-control text-primary-foreground transition-colors duration-120 hover:bg-white/12 [&_svg]:size-5 [&_svg]:stroke-[1.75]", className)}>
      {children}
    </button>
  );
}

function CopyText({ text }: { text?: string }) {
  const [copied, setCopied] = useState<string>();
  const done = text !== undefined && copied === text;
  return (
    <SceneButton label={done ? "Copied" : "Copy the countdown"} onClick={() => text && navigator.clipboard.writeText(text).then(() => setCopied(text), () => undefined)}>
      {done ? <Check className="text-amber" /> : <Copy />}
    </SceneButton>
  );
}

function Until({ goal, today, target }: { goal: Goal; today?: Day; target?: Day }) {
  const from = today && toSerial(today);
  const to = target && toSerial(target);
  const days = from === undefined || to === undefined ? undefined : to - from;
  const weekdays = today && target && countWeekdays(today, target);
  const { name, month, day, hash } = goals[goal];
  // Saturdays from today up to the day before.
  const saturdays = from === undefined || to === undefined ? undefined : Array.from({ length: to - from }, (_, index) => from + index).filter((at) => weekday(fromSerial(at)) === "Saturday").length;
  return (
    <div className="rounded-panel border border-input bg-card p-5">
      <Setting title="Until then">
        <dl className="-my-3">
          <Row name="Sleeps" value={days === undefined ? "–" : days.toLocaleString("en-US")} />
          <Row name="Weeks" value={days === undefined ? "–" : [days >= 7 && some(Math.floor(days / 7), "week"), (days % 7 || days < 7) && some(days % 7, "day")].filter(Boolean).join(", ")} />
          <Row name="Saturdays" value={saturdays === undefined ? "–" : String(saturdays)} />
          <Row name="Monday to Friday" value={weekdays === undefined ? "–" : some(weekdays, "day")} />
        </dl>
        <p className="mt-4 text-sm text-tertiary">Today is in the count, {name} is not.</p>
      </Setting>
      <Setting title={`${name} falls on`}>
        <dl className="-my-3">
          {Array.from({ length: 5 }, (_, index) => {
            const date = target && { year: target.year + index, month, day };
            return <Row key={index} name={date ? writeShortDay(date) : "–"} value={date ? weekday(date) : "–"} />;
          })}
        </dl>
      </Setting>
      <Setting title="Send the countdown">
        <CopyLink thing="countdown" hash={hash} />
      </Setting>
    </div>
  );
}

/** What comes before the next December 25, with the days until each. */
function KeyDates({ today }: { today?: Day }) {
  const year = today && next(goals.day, today).year;
  const now = today && toSerial(today);
  return (
    <section aria-labelledby="dates-title" className="rounded-panel border border-input bg-card p-4 pt-5 md:p-6">
      <h2 id="dates-title" className="text-h4 font-semibold">
        Dates before Christmas {year}
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">For the shopping, the baking and the calendar with the doors.</p>
      <ol className="mt-3">
        {beforeChristmas(year ?? 2026).map(({ name, at }) => {
          const date = fromSerial(at);
          const away = now === undefined ? undefined : at - now;
          return (
            <li key={name} className={cn("grid min-h-13 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 border-b py-2 last:border-b-0 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_7rem]", away !== undefined && away < 0 && "text-tertiary")}>
              <span className="font-medium">{name}</span>
              <span className="text-sm text-muted-foreground max-sm:col-start-1 max-sm:row-start-2">{today ? `${weekday(date)}, ${MONTHS[date.month - 1]} ${date.day}` : "–"}</span>
              <span className="text-right font-semibold tabular-nums max-sm:row-span-2">{away === undefined ? "–" : away === 0 ? "Today" : away > 0 ? `in ${some(away, "day")}` : "Over"}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function Months({ today }: { today?: Day }) {
  const year = today ? next(goals.day, today).year : 2027;
  const christmas = toSerial({ year, month: 12, day: 25 });
  return (
    <Chart
      id="months"
      title="Days until Christmas from the first of each month"
      hint={`Counted to December 25, ${year}. In a leap year, January and February have one more.`}
      heads={["Date", "Days until Christmas"]}
      rows={MONTHS.map((month, index) => [`${month.slice(0, 3)} 1`, String(christmas - toSerial({ year, month: index + 1, day: 1 }))] as const)}
    />
  );
}

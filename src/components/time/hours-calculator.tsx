"use client";

import { useState } from "react";

import { NumberField, Segmented, Setting, ToggleRow } from "@/components/image/fields";
import { Answer, Chart, clockStyles, DateField, noDate, readDate, ResetButton, TimeField, typedDate, type TypedDate } from "@/components/time/parts";
import { ColumnConverter } from "@/components/units/column-converter";
import { CopyLink, layout, Row, Sum } from "@/components/units/parts";
import { fromIso, fromSerial, toIso, toSerial } from "@/lib/time/calendar";
import { DAY, decimalHours, minutesBetween, readTime, typedTime, writeColons, writeDuration, writeMilitary, writeTime, type ClockStyle, type TypedTime } from "@/lib/time/clock";
import { useToday } from "@/lib/use-now";
import { useHash } from "@/lib/use-hash";
import { cn } from "@/lib/utils";

interface State {
  start: TypedTime;
  end: TypedTime;
  pause: number;
  /** For a stretch over several days. */
  dates?: readonly [TypedDate, TypedDate];
}

const START: State = { start: { text: "", half: "am" }, end: { text: "", half: "pm" }, pause: 0 };
const pauses = [0, 15, 30, 45, 60];
const MAX_PAUSE = 600;

/** A link holds both times, the break and maybe two dates: #0900-1730-30 */
function fromHash(hash: string, style: ClockStyle): State | undefined {
  const [, start, end, pause, first, second] = /^#(\d{4})-(\d{4})(?:-(\d{1,3}))?(?:-(\d{4}-\d{2}-\d{2})-(\d{4}-\d{2}-\d{2}))?$/.exec(hash) ?? [];
  const from = start ? readTime({ text: start, half: "am" }, "24") : undefined;
  const to = end ? readTime({ text: end, half: "am" }, "24") : undefined;
  if (!from || !to) return undefined;
  const days = [fromIso(first ?? ""), fromIso(second ?? "")];
  return {
    start: typedTime(from.minutes, style),
    end: typedTime(to.minutes, style),
    pause: Math.min(MAX_PAUSE, Number(pause ?? 0)),
    dates: days[0] && days[1] ? [typedDate(days[0]), typedDate(days[1])] : undefined,
  };
}

const splitLine = (line: string) => line.split(/\s*(?:–|—|-|\bto\b|\t|;|,)\s*/i).filter(Boolean);

/** Reads "9:00 AM - 5:30 PM". Without AM and PM, an end that is not later is taken as the afternoon. */
function readShift(line: string) {
  const parts = splitLine(line.trim());
  if (parts.length !== 2) return undefined;
  const from = readTime({ text: parts[0], half: "am" });
  const to = readTime({ text: parts[1], half: "am" });
  if (!from || !to) return undefined;
  const plain = !/[ap]|noon|midnight/i.test(line);
  const guess = plain && to.minutes <= from.minutes && to.minutes < DAY / 2 && from.minutes < DAY / 2 ? to.minutes + DAY / 2 : to.minutes;
  return minutesBetween(from.minutes, guess);
}

/** Hours between two times, with a break and over several days. */
export function HoursCalculator({ aside }: { aside: React.ReactNode }) {
  const [style, setStyle] = useState<ClockStyle>("12");
  const shared = fromHash(useHash(), style);
  const [own, setOwn] = useState<State>();
  const state = own ?? shared ?? START;
  const { start, end, pause, dates } = state;
  const today = useToday();
  const set = (change: Partial<State>) => setOwn({ ...state, ...change });

  const from = readTime(start, style)?.minutes;
  const to = readTime(end, style)?.minutes;
  const days = dates?.map((date) => readDate(date).day);
  const apart = days?.[0] && days[1] ? toSerial(days[1]) - toSerial(days[0]) : undefined;
  const span = from === undefined || to === undefined ? undefined : dates ? (apart === undefined ? undefined : apart * DAY + to - from) : minutesBetween(from, to);
  const worked = span === undefined ? undefined : span - pause;
  const problem = span !== undefined && span < 0 ? "The end is before the start." : worked !== undefined && worked < 0 ? "The break is longer than that." : undefined;
  const minutes = problem ? undefined : worked;
  /** Past midnight. With dates, people see that for themselves. */
  const late = !dates && from !== undefined && to !== undefined && to < from;
  const answer = minutes === undefined ? undefined : writeDuration(minutes * 60);
  const hash = from === undefined || to === undefined || problem || span === undefined ? undefined : `#${writeMilitary(from)}-${writeMilitary(to)}${pause || days ? `-${pause}` : ""}${days?.[0] && days[1] ? `-${toIso(days[0])}-${toIso(days[1])}` : ""}`;

  return (
    <div className={layout.page}>
      <div className={layout.card}>
        <div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
          <TimeField large label="Start" value={start} style={style} onChange={(next) => set({ start: next })} />
          <TimeField large label="End" value={end} style={style} onChange={(next) => set({ end: next })} />
        </div>
        {dates && (
          <div className="mt-5 grid gap-x-6 gap-y-1 md:grid-cols-2">
            <DateField label="Starts on" value={dates[0]} onChange={(next) => set({ dates: [next, dates[1]] })} />
            <DateField label="Ends on" value={dates[1]} onChange={(next) => set({ dates: [dates[0], next] })} />
          </div>
        )}
        <div className="mt-5 flex flex-wrap items-end gap-x-3 gap-y-2">
          <NumberField label="Break that does not count" value={pause} onChange={(next) => set({ pause: next })} min={0} max={MAX_PAUSE} unit="min" className="w-full sm:w-52" />
          <div role="group" aria-label="Usual breaks" className="flex flex-wrap gap-2 pb-1">
            {pauses.map((amount) => (
              <button
                key={amount}
                type="button"
                aria-pressed={pause === amount}
                onClick={() => set({ pause: amount })}
                className={cn("h-9 rounded-control border px-3 text-sm font-medium transition-colors duration-120", pause === amount ? "border-brand-line bg-brand-tint text-brand-text" : "border-border hover:border-brand-line")}
              >
                {amount || "None"}
              </button>
            ))}
          </div>
        </div>
        <Answer className="mt-5" title={pause ? "Hours without the break" : "Hours"} problem={problem} copyText={answer} note={minutes === undefined ? "Type a start and an end." : `${decimalHours(minutes)} in decimal hours${late ? ". Ends on the next day" : ""}`}>
          {answer ?? "–"}
        </Answer>
        <div className="mt-3 -mb-1 flex justify-end">
          <ResetButton disabled={!start.text && !end.text && !pause && !dates} onClick={() => setOwn(START)} />
        </div>
      </div>

      <div className="lg:row-span-2">
        <div className="rounded-panel border border-input bg-card p-5">
          <Setting title="How it is worked out">
            <Sum>
              {span === undefined || problem || from === undefined || to === undefined ? (
                <p className="font-normal text-muted-foreground">Type both times to see the sum.</p>
              ) : (
                <>
                  <p>
                    {writeTime(to, style)} <span className="font-normal text-muted-foreground">−</span> {writeTime(from, style)} <span className="font-normal text-muted-foreground">=</span> {writeDuration(span * 60)}
                  </p>
                  {pause > 0 && (
                    <p className="mt-1">
                      {writeDuration(span * 60)} <span className="font-normal text-muted-foreground">−</span> {pause} min <span className="font-normal text-muted-foreground">=</span> {answer}
                    </p>
                  )}
                </>
              )}
            </Sum>
            {minutes !== undefined && minutes % 60 !== 0 && (
              <p className="mt-3 rounded-control bg-amber/15 px-3.5 py-3 text-sm leading-5.5 text-muted-foreground tabular-nums">
                For a payslip, divide the minutes by 60: {minutes % 60} ÷ 60 = {decimalHours(minutes % 60)}. So it is <b className="font-semibold text-foreground">{decimalHours(minutes)}</b> hours.
              </p>
            )}
          </Setting>
          <Setting title="In other forms">
            <dl className="-my-3">
              <Row name="Decimal hours" value={minutes === undefined ? "–" : decimalHours(minutes)} />
              <Row name="Hours and minutes" value={minutes === undefined ? "–" : writeColons(minutes * 60)} />
              <Row name="Minutes" value={minutes === undefined ? "–" : minutes.toLocaleString("en-US")} />
              {minutes !== undefined && minutes >= DAY && <Row name="Days" value={(minutes / DAY).toLocaleString("en-US", { maximumFractionDigits: 2 })} />}
            </dl>
          </Setting>
          <Setting title="Dates">
            <ToggleRow
              label="Over several days"
              note={dates ? "Counts every day as 24 hours, also when the clocks change." : "Off: an end before the start is on the next day."}
              checked={Boolean(dates)}
              onChange={(on) => set({ dates: on ? [today ? typedDate(today) : noDate, today ? typedDate(fromSerial(toSerial(today) + 1)) : noDate] : undefined })}
            />
          </Setting>
          <Setting title="Clock">
            <Segmented<ClockStyle>
              label="Clock"
              value={style}
              onChange={(next) => {
                // The times stay the same, only the way they are written changes.
                setOwn({ ...state, start: from === undefined ? start : typedTime(from, next), end: to === undefined ? end : typedTime(to, next) });
                setStyle(next);
              }}
              options={clockStyles}
            />
          </Setting>
          <Setting title="Send these hours">
            <CopyLink thing="result" hash={hash} />
          </Setting>
        </div>
        <div className="mt-5 max-lg:hidden">{aside}</div>
      </div>

      <div className="grid gap-5 xl:gap-6">
        <ColumnConverter
          title="Many shifts at once"
          idle="Without AM or PM, 9 to 5 counts as 9 AM to 5 PM."
          split={/\r?\n/}
          from="Start and end"
          to="Hours"
          hint="Paste one shift on each line, and get the hours and their sum."
          placeholder={"9:00 AM - 5:30 PM\n10pm to 6am\n08:15 - 16:45"}
          thing="a start and an end"
          read={(line) => {
            const shift = readShift(line);
            return shift === undefined ? { wrong: Boolean(line.trim()) } : { text: decimalHours(shift) };
          }}
          sumUp={(lines) => {
            const total = lines.reduce((sum, line) => sum + (readShift(line) ?? 0), 0);
            return `${lines.length.toLocaleString("en-US")} ${lines.length === 1 ? "shift" : "shifts"}, ${writeDuration(total * 60)} together${total % 60 ? `, or ${decimalHours(total)} in decimal hours` : ""}.`;
          }}
        />
        <Chart
          id="minutes"
          title="Minutes in decimal hours"
          hint="For payslips and invoices. 7 hours and 20 minutes is 7.33."
          heads={["Minutes", "Decimal hours"]}
          rows={Array.from({ length: 60 }, (_, index) => [`${index + 1} min`, ((index + 1) / 60).toFixed(2)] as const)}
        />
      </div>
      <div className="lg:hidden">{aside}</div>
    </div>
  );
}

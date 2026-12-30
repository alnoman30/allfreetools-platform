"use client";

import { useId, useRef } from "react";
import { CalendarDays, RotateCcw } from "lucide-react";

import { Segmented } from "@/components/image/fields";
import { CopyButton } from "@/components/units/parts";
import { NativeSelect } from "@/components/ui/native-select";
import { daysInMonth, fromIso, isDay, MONTHS, toIso, type Day } from "@/lib/time/calendar";
import { clockDigits, readTime, typedTime, type ClockStyle, type Half, type TypedTime } from "@/lib/time/clock";
import { cn } from "@/lib/utils";

/** What the date and time tools have in common. */

const halves = [
  { value: "am", label: "AM" },
  { value: "pm", label: "PM" },
] as const;

export const clockStyles = [
  { value: "12", label: "AM and PM" },
  { value: "24", label: "24 hours" },
] as const;

/** The switch behind a time. It follows when the time itself says which half of the day it is. */
export function HalfSwitch({ label, value, onChange, large }: { label: string; value: TypedTime; onChange: (value: TypedTime) => void; large?: boolean }) {
  const read = readTime(value);
  return (
    <Segmented<Half>
      label={`${label}: AM or PM`}
      value={read?.half ?? value.half}
      // "17:30" and AM cannot both be true, so the digits change along with the switch.
      onChange={(half) => onChange({ text: read ? clockDigits(read.minutes, "12") : value.text, half })}
      options={halves}
      className={cn("shrink-0", large ? "w-26 *:h-10" : "w-19 gap-0.5 p-0.75 *:h-8 *:px-0")}
    />
  );
}

/** A time of day. It takes 9, 930, 9:30, 17:30 and 9:30 pm, and tidies them up on leaving. */
export function TimeField({
  label,
  hideLabel,
  value,
  style,
  onChange,
  invalid,
  large,
  describedBy,
}: {
  label: string;
  hideLabel?: boolean;
  value: TypedTime;
  style: ClockStyle;
  onChange: (value: TypedTime) => void;
  invalid?: boolean;
  large?: boolean;
  describedBy?: string;
}) {
  const id = useId();
  const wrong = invalid || (Boolean(value.text.trim()) && !readTime(value, style));
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={hideLabel ? "sr-only" : "mb-2 block text-sm leading-5 font-medium"}>
        {label}
      </label>
      <div
        className={cn(
          "flex items-center rounded-control border bg-background transition-colors duration-120 field hover:border-brand-line",
          large ? "h-17 pr-3 sm:h-24 sm:pr-4" : "h-12 pr-1.5",
          wrong ? "border-error" : "border-input",
        )}
      >
        <input
          id={id}
          inputMode="numeric"
          autoComplete="off"
          spellCheck={false}
          placeholder={style === "24" ? "00:00" : "0:00"}
          value={value.text}
          aria-invalid={wrong || undefined}
          aria-describedby={describedBy}
          onFocus={(event) => event.target.select()}
          onChange={(event) => onChange({ ...value, text: event.target.value })}
          onBlur={() => {
            const read = readTime(value, style);
            if (read) onChange(typedTime(read.minutes, style));
          }}
          className={cn("h-full w-full min-w-0 bg-transparent tabular-nums placeholder:text-tertiary/50 focus-visible:outline-none", large ? "pl-4 text-[clamp(1.625rem,6.5vw,2.75rem)] font-semibold tracking-[-0.02em] sm:pl-5 lg:text-[clamp(1.75rem,3vw,2.75rem)]" : "pl-3 font-medium")}
        />
        {style === "12" && <HalfSwitch label={label} value={value} onChange={onChange} large={large} />}
      </div>
    </div>
  );
}

/** A date as it is typed. */
export interface TypedDate {
  /** 1 to 12, or empty. */
  month: string;
  day: string;
  year: string;
}

export const noDate: TypedDate = { month: "", day: "", year: "" };
export const typedDate = ({ year, month, day }: Day): TypedDate => ({ month: String(month), day: String(day), year: String(year) });

export function readDate(value: TypedDate): { day?: Day; problem?: string } {
  const { month, day, year } = value;
  if (!month || !day.trim() || !year.trim()) return {};
  // Two digits could be 1926 or 2026, so wait for all four.
  if (!/^\d{4}$/.test(year.trim())) return /^\d{1,3}$/.test(year.trim()) ? {} : { problem: "Type the year with four digits." };
  const read = { year: Number(year), month: Number(month), day: Number(day) };
  if (isDay(read)) return { day: read };
  return { problem: read.day >= 1 && read.year >= 1 ? `${MONTHS[read.month - 1]} ${read.month === 2 ? `${read.year} ` : ""}has ${daysInMonth(read.year, read.month)} days.` : "Check the date." };
}

/** Month, day and year, in the American order. A whole date can be pasted, such as 7/18/1992. */
export function DateField({ label, value, onChange, problem, hint }: { label: string; value: TypedDate; onChange: (value: TypedDate) => void; problem?: string; hint?: React.ReactNode }) {
  const id = useId();
  const picker = useRef<HTMLInputElement>(null);
  const read = readDate(value);
  const shown = read.problem ?? problem;
  const box = cn("h-12 w-full rounded-control border bg-background px-2.5 font-medium tabular-nums sm:px-3 transition-colors duration-120 placeholder:text-tertiary/60 hover:border-brand-line", shown ? "border-error" : "border-input");

  function paste(event: React.ClipboardEvent) {
    const text = event.clipboardData.getData("text").trim();
    const [, a, b, year] = /^(\d{1,2})[/.\-\s](\d{1,2})[/.\-\s](\d{4})$/.exec(text) ?? [];
    // Above 12 the first number can only be a day.
    const day = fromIso(text) ?? (year ? { year: Number(year), month: Number(Number(a) > 12 ? b : a), day: Number(Number(a) > 12 ? a : b) } : undefined);
    if (!day || !isDay(day)) return;
    event.preventDefault();
    onChange(typedDate(day));
  }

  return (
    <fieldset className="relative min-w-0" onPaste={paste}>
      <legend className="mb-2 text-sm leading-5 font-medium">{label}</legend>
      <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,0.75fr)_minmax(0,1fr)] gap-2 sm:grid-cols-[minmax(0,1.8fr)_minmax(0,0.75fr)_minmax(0,1fr)_auto]">
        <NativeSelect aria-label={`${label}: month`} value={value.month} onChange={(event) => onChange({ ...value, month: event.target.value })} className={cn("[&_select]:h-12 [&_select]:pr-8 [&_select]:pl-3 [&_select]:text-base", shown && "[&_select]:border-error")}>
          <option value="" disabled hidden>
            Month
          </option>
          {MONTHS.map((month, index) => (
            <option key={month} value={index + 1}>
              {month}
            </option>
          ))}
        </NativeSelect>
        <input aria-label={`${label}: day`} aria-invalid={Boolean(shown) || undefined} inputMode="numeric" autoComplete="off" maxLength={2} placeholder="Day" value={value.day} aria-describedby={`${id}-note`} onFocus={(event) => event.target.select()} onChange={(event) => onChange({ ...value, day: event.target.value.replace(/\D/g, "") })} className={box} />
        <input aria-label={`${label}: year`} aria-invalid={Boolean(shown) || undefined} inputMode="numeric" autoComplete="off" maxLength={4} placeholder="Year" value={value.year} aria-describedby={`${id}-note`} onFocus={(event) => event.target.select()} onChange={(event) => onChange({ ...value, year: event.target.value.replace(/\D/g, "") })} className={box} />
        <div className="relative max-sm:absolute max-sm:-top-9.5 max-sm:-right-2">
          {/* The device's own calendar opens from here. The field itself stays out of sight. */}
          <input ref={picker} type="date" tabIndex={-1} aria-hidden value={read.day ? toIso(read.day) : ""} onChange={(event) => {
            const day = fromIso(event.target.value);
            if (day) onChange(typedDate(day));
          }} className="pointer-events-none absolute inset-0 size-full opacity-0" />
          <button type="button" aria-label={`${label}: open the calendar`} title="Open the calendar" onClick={() => {
            try {
              picker.current?.showPicker();
            } catch {
              picker.current?.focus();
            }
          }} className="relative grid h-10 w-11 place-items-center sm:h-12 rounded-control text-brand-text transition-colors duration-120 hover:bg-brand-soft/70">
            <CalendarDays aria-hidden className="size-5" strokeWidth={1.75} />
          </button>
        </div>
      </div>
      <div id={`${id}-note`} className="mt-1.5 min-h-5.5 text-sm leading-5.5 text-muted-foreground">
        <p role="alert" className="text-error">
          {shown}
        </p>
        {!shown && hint}
      </div>
    </fieldset>
  );
}

/** The answer in large letters. */
export function Answer({ title, children, note, copyText, problem, className }: { title: string; children: React.ReactNode; note?: React.ReactNode; copyText?: string; problem?: string; className?: string }) {
  return (
    <div className={cn("flex items-center justify-between gap-3 rounded-control bg-brand-tint py-4 pr-2 pl-4 md:py-5 md:pl-6", className)}>
      <div aria-live="polite" className="min-w-0">
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
        {problem ? <p className="mt-1 text-h4 text-error">{problem}</p> : <p className="mt-0.5 text-[clamp(1.5rem,5.5vw,2.375rem)] leading-tight font-semibold tracking-[-0.02em] text-balance wrap-anywhere tabular-nums">{children}</p>}
        <p className="mt-1 min-h-6 text-muted-foreground tabular-nums">{!problem && note}</p>
      </div>
      <CopyButton text={problem ? undefined : copyText} label="Copy the answer" />
    </div>
  );
}

export function ResetButton({ onClick, disabled, children = "Reset" }: { onClick: () => void; disabled?: boolean; children?: React.ReactNode }) {
  return (
    <button type="button" disabled={disabled} onClick={onClick} className="flex h-9 shrink-0 items-center gap-2 rounded-control px-3 text-sm font-medium text-brand-text transition-colors duration-120 hover:bg-brand-tint disabled:pointer-events-none disabled:text-tertiary/70">
      <RotateCcw aria-hidden className="size-4" />
      {children}
    </button>
  );
}

/** Ready answers that only need to be read. The rows flow into columns. */
export function Chart({ id, title, hint, heads, rows, columns = "sm:columns-3 lg:columns-4" }: { id: string; title: string; hint: string; heads: readonly [string, string]; rows: readonly (readonly [string, string])[]; columns?: string }) {
  return (
    <section aria-labelledby={`${id}-title`} className="rounded-panel border border-input bg-card p-4 pt-5 md:p-6">
      <h2 id={`${id}-title`} className="text-h4 font-semibold">
        {title}
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">{hint}</p>
      <table role="table" className="mt-3 block w-full tabular-nums">
        <thead role="rowgroup" className="sr-only">
          <tr role="row">
            {heads.map((head) => (
              <th key={head} role="columnheader" scope="col">
                {head}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup" className={cn("block columns-2 gap-x-6 md:gap-x-8", columns)}>
          {rows.map(([name, value]) => (
            <tr key={name} role="row" className="flex h-10 break-inside-avoid items-center justify-between border-b px-1">
              <td role="cell" className="text-muted-foreground">
                {name}
              </td>
              <td role="cell" className="font-semibold">
                {value}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

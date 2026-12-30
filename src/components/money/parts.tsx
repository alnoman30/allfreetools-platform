"use client";

import { useId } from "react";
import { Check, ChevronDown, Minus, Plus } from "lucide-react";

import { ResetButton } from "@/components/time/parts";
import { readAmount, writeAmount, writePercent } from "@/lib/money/format";
import { cn } from "@/lib/utils";

/** What the money calculators have in common. */

/** The fourth is for a rest, such as money that is left over. */
export const chartColors = ["bg-chart-1", "bg-chart-2", "bg-chart-3", "bg-border"] as const;

/** A number with its sign. "$" goes in front, everything else behind. */
export function Field({
  label,
  hideLabel,
  value,
  onChange,
  unit,
  placeholder,
  problem,
  note,
  after,
  small,
  className,
}: {
  label: string;
  hideLabel?: boolean;
  value: string;
  onChange: (value: string) => void;
  /** "$", "%", "% a year" or nothing */
  unit?: string;
  placeholder?: string;
  problem?: string;
  note?: React.ReactNode;
  /** Goes behind the number, such as a switch for years and months. */
  after?: React.ReactNode;
  /** For the panel with settings. */
  small?: boolean;
  className?: string;
}) {
  const id = useId();
  const dollars = unit === "$";
  return (
    <div className={cn("min-w-0", className)}>
      <label htmlFor={id} className={hideLabel ? "sr-only" : cn("block text-sm", small ? "mb-1.5 text-muted-foreground" : "mb-2 leading-5 font-medium")}>
        {label}
      </label>
      <div
        className={cn(
          "flex items-center rounded-control border bg-background transition-colors duration-120 field hover:border-brand-line",
          small ? "h-11" : "h-14 md:h-15",
          problem ? "border-error" : "border-input",
        )}
      >
        {dollars && (
          <span aria-hidden className={cn("shrink-0 text-tertiary", small ? "pl-3" : "pl-4 text-[1.25rem]")}>
            $
          </span>
        )}
        <input
          id={id}
          inputMode="decimal"
          autoComplete="off"
          spellCheck={false}
          maxLength={16}
          placeholder={placeholder}
          value={value}
          aria-invalid={problem ? true : undefined}
          aria-describedby={problem || note ? `${id}-note` : undefined}
          onFocus={(event) => event.target.select()}
          onChange={(event) => onChange(event.target.value)}
          onBlur={() => {
            const amount = dollars ? readAmount(value) : undefined;
            if (amount !== undefined && amount >= 0) onChange(writeAmount(amount));
          }}
          className={cn(
            "h-full w-full min-w-0 bg-transparent tabular-nums placeholder:font-normal placeholder:text-tertiary/50 focus-visible:outline-none",
            small ? "font-medium" : "text-[1.25rem] font-semibold tracking-[-0.01em] md:text-[1.375rem]",
            dollars ? (small ? "pl-1.5" : "pl-2") : small ? "pl-3" : "pl-4",
          )}
        />
        {unit && !dollars && (
          <span aria-hidden className={cn("shrink-0 whitespace-nowrap text-tertiary", small ? "pr-3 text-sm" : "pr-4")}>
            {unit}
          </span>
        )}
        {after}
      </div>
      {(problem || note) && (
        <p id={`${id}-note`} role={problem ? "alert" : undefined} className={cn("mt-1.5 text-sm", problem ? "text-error" : "text-muted-foreground")}>
          {problem ?? note}
        </p>
      )}
    </div>
  );
}

/** Ready amounts to begin with, and the way back to empty fields. */
export function Examples({
  label,
  items,
  onReset,
}: {
  label: string;
  items: readonly { name: string; detail?: string; chosen: boolean; onPick: () => void }[];
  onReset?: () => void;
}) {
  return (
    <div role="group" aria-label={label} className="mt-4 flex flex-wrap items-center gap-2">
      {items.map((item) => (
        <button
          key={item.name}
          type="button"
          aria-pressed={item.chosen}
          onClick={item.onPick}
          className={cn(
            "flex h-9 items-center gap-2 rounded-control border px-3 text-sm font-medium transition-colors duration-120",
            item.chosen ? "border-brand-line bg-brand-tint text-brand-text" : "border-border hover:border-brand-line",
          )}
        >
          {item.name} {item.detail && <span className="font-normal text-tertiary tabular-nums">{item.detail}</span>}
        </button>
      ))}
      <div className="-mr-3 ml-auto">
        <ResetButton disabled={!onReset} onClick={() => onReset?.()} />
      </div>
    </div>
  );
}

/** Smaller results next to each other. */
export function Stats({ items }: { items: readonly { name: string; value?: string; note?: string }[] }) {
  return (
    <dl className={cn("mt-3 grid gap-3", items.length === 2 ? "sm:grid-cols-2" : items.length === 4 ? "grid-cols-2 xl:grid-cols-4" : "sm:grid-cols-3")}>
      {items.map((item) => (
        <div
          key={item.name}
          className={cn("min-w-0 rounded-control border border-border px-4 py-3", items.length !== 4 && "max-sm:flex max-sm:items-center max-sm:justify-between max-sm:gap-3")}
        >
          <dt className="text-sm text-muted-foreground">{item.name}</dt>
          <dd className="min-w-0 max-sm:text-right">
            <span className="block text-h4 font-semibold break-words tabular-nums sm:text-[1.25rem] sm:leading-7">{item.value ?? "–"}</span>
            {item.note && <span className="block text-sm text-tertiary">{item.note}</span>}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export interface Part {
  name: string;
  value: number;
}

/** One amount and what it is made of. */
export function PartsBar({ title, parts, write }: { title: string; parts: readonly Part[]; write: (value: number) => string }) {
  const sum = parts.reduce((total, part) => total + Math.max(0, part.value), 0);
  if (!sum) return null;
  return (
    <div className="mt-5">
      <p className="text-sm font-medium">{title}</p>
      <div aria-hidden className="mt-2.5 flex h-3 gap-0.5 overflow-hidden rounded-full">
        {parts.map(
          (part, index) =>
            part.value > 0 && (
              <span key={part.name} className={cn("min-w-1 transition-[flex-grow] duration-350 ease-lift", chartColors[index])} style={{ flex: `${part.value / sum} 1 0%` }} />
            ),
        )}
      </div>
      <ul aria-label={title} className="mt-3 flex flex-wrap gap-x-8 gap-y-2 text-sm tabular-nums">
        {parts.map((part, index) => (
          <li key={part.name} className="flex items-center gap-2">
            <span aria-hidden className={cn("size-2.5 shrink-0 rounded-[3px]", chartColors[index])} />
            <span className="text-muted-foreground">{part.name}</span>
            <b className="font-semibold">{write(part.value)}</b>
            <span className="text-tertiary">{writePercent((part.value / sum) * 100)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** How an amount comes together, line by line, with the sum at the end. */
export function Receipt({ lines, total }: { lines: readonly (readonly [string, string])[]; total: readonly [string, string] }) {
  return (
    <dl className="mt-3 rounded-control border border-border px-4 tabular-nums">
      {lines.map(([name, value]) => (
        <div key={name} className="flex min-h-11 items-center justify-between gap-4 border-b border-dashed py-2">
          <dt className="text-muted-foreground">{name}</dt>
          <dd className="font-medium">{value}</dd>
        </div>
      ))}
      <div className="flex min-h-13 items-center justify-between gap-4 py-2 text-h4 font-semibold">
        <dt>{total[0]}</dt>
        <dd>{total[1]}</dd>
      </div>
    </dl>
  );
}

/** A row of percentages to tap. */
export function PercentChips({
  label,
  values,
  value,
  onPick,
  end,
  className,
}: {
  label: string;
  values: readonly number[];
  value?: number;
  onPick: (value: number) => void;
  /** Goes to the end of the last row. */ end?: React.ReactNode;
  className?: string;
}) {
  return (
    <div role="group" aria-label={label} className={cn("grid grid-cols-[repeat(auto-fit,minmax(3.75rem,1fr))] gap-2", className)}>
      {values.map((percent) => (
        <button
          key={percent}
          type="button"
          aria-pressed={percent === value}
          onClick={() => onPick(percent)}
          className={cn(
            "h-11 rounded-control border font-medium tabular-nums transition-colors duration-120",
            percent === value ? "border-brand-line bg-brand-tint font-semibold text-brand-text" : "border-input hover:border-brand-line",
          )}
        >
          {percent}%
        </button>
      ))}
      {end && <div className="col-[-3/-1] -mr-3 flex items-center justify-end">{end}</div>}
    </div>
  );
}

/** A small whole number with buttons for one less and one more. */
export function Stepper({
  label,
  name,
  value,
  onChange,
  min = 1,
  max,
  small,
}: {
  label: string;
  /** What is counted, such as "person". */ name: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max: number;
  small?: boolean;
}) {
  const id = useId();
  const button = cn(
    "grid shrink-0 place-items-center rounded-[0.375rem] text-brand-text transition-colors duration-120 hover:bg-brand-soft disabled:text-tertiary/50 disabled:hover:bg-transparent",
    small ? "size-9" : "size-11",
  );
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={cn("block text-sm", small ? "mb-1.5 text-muted-foreground" : "mb-2 leading-5 font-medium")}>
        {label}
      </label>
      <div
        className={cn(
          "flex items-center rounded-control border border-input bg-background px-1 transition-colors duration-120 field hover:border-brand-line",
          small ? "h-11" : "h-14 md:h-15",
        )}
      >
        <button type="button" aria-label={`One ${name} less`} disabled={value <= min} onClick={() => onChange(value - 1)} className={button}>
          <Minus aria-hidden className="size-5" strokeWidth={1.75} />
        </button>
        <input
          id={id}
          inputMode="numeric"
          autoComplete="off"
          value={value || ""}
          onFocus={(event) => event.target.select()}
          onChange={(event) => onChange(Math.min(max, Number(event.target.value.replace(/\D/g, "").slice(0, 3))))}
          onBlur={() => value < min && onChange(min)}
          className={cn(
            "h-full w-full min-w-0 bg-transparent text-center tabular-nums focus-visible:outline-none",
            small ? "font-medium" : "text-[1.25rem] font-semibold md:text-[1.375rem]",
          )}
        />
        <button type="button" aria-label={`One ${name} more`} disabled={value >= max} onClick={() => onChange(value + 1)} className={button}>
          <Plus aria-hidden className="size-5" strokeWidth={1.75} />
        </button>
      </div>
    </div>
  );
}

/** Good news, or something to look at, in the panel next to the result. */
export function Callout({ title, children, good }: { title: string; children: React.ReactNode; good?: boolean }) {
  return (
    <div className={cn("mt-3.5 rounded-control px-3.5 py-3 text-sm leading-5.5 text-muted-foreground tabular-nums", good ? "bg-brand-tint" : "bg-amber/15")}>
      <p className="flex items-center gap-1.5 font-semibold text-foreground">
        {good && <Check aria-hidden className="size-4 text-success" strokeWidth={2.25} />}
        {title}
      </p>
      <p>{children}</p>
    </div>
  );
}

/** A panel under the calculator, with a title of its own. */
export function Panel({ id, title, hint, actions, children }: { id: string; title: string; hint?: React.ReactNode; actions?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section aria-labelledby={`${id}-title`} className="min-w-0 rounded-panel border border-input bg-card p-4 pt-5 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div>
          <h2 id={`${id}-title`} className="text-h4 font-semibold">
            {title}
          </h2>
          {hint && <p className="mt-1 text-sm text-muted-foreground">{hint}</p>}
        </div>
        {actions}
      </div>
      {children}
    </section>
  );
}

export const cellHead = "px-1 pb-2 text-right text-sm font-medium text-muted-foreground first:text-left sm:px-2";
export const cell = "px-1 text-right tabular-nums first:text-left sm:px-2";

export function MoreRows({ open, onClick, children }: { open: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-expanded={open}
      onClick={onClick}
      className="mt-2 -mb-1 flex h-10 w-full items-center justify-center gap-2 rounded-control text-sm font-medium text-brand-text transition-colors duration-120 hover:bg-brand-tint"
    >
      {children}
      <ChevronDown aria-hidden className={cn("size-4 transition-transform duration-200", open && "rotate-180")} />
    </button>
  );
}

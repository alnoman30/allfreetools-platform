"use client";

import { Fragment, useId, useState } from "react";
import NextLink from "next/link";
import { ArrowLeftRight, ArrowUpDown, Check, Copy, Link, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { writeEntry, writeResult, type Decimals } from "@/lib/units/number";
import { KG_PER_LB, toUnit, type WeightUnit } from "@/lib/units/weight";
import { cn } from "@/lib/utils";

/** What the unit converters have in common. */

export const decimalOptions = [{ value: "auto", label: "Auto" }, ...(["0", "1", "2", "3"] as const).map((value) => ({ value, label: value, name: `${value} decimals` }))] as const;

/** The card with the two boxes, the ready values below them, and the settings next to it. */
export const layout = {
  page: "grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem] lg:grid-rows-[auto_1fr] xl:grid-cols-[minmax(0,1fr)_23.75rem] xl:gap-6",
  card: "rounded-panel border border-input bg-card p-4 pt-5 md:p-6",
  boxes: "grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:gap-0",
};

const swapPlace = "grid place-items-center max-sm:-mt-10 max-sm:justify-self-end sm:h-31 sm:w-16 sm:self-start sm:pt-7";
const swapButton =
  "group grid size-10 place-items-center rounded-full border border-input bg-card text-brand-text transition-colors duration-120 hover:border-brand-line hover:bg-brand-soft active:scale-95 sm:size-11";
const swapIcons = (
  <>
    <ArrowUpDown aria-hidden className="size-4.5 transition-[rotate] duration-350 ease-lift group-hover:rotate-180 sm:hidden" />
    <ArrowLeftRight aria-hidden className="size-5 transition-[rotate] duration-350 ease-lift group-hover:rotate-180 max-sm:hidden" />
  </>
);

/** Between the two boxes, for pages without a page that goes the other way: the boxes trade places. */
export function SwapButton({ name, onClick }: { name: string; onClick: () => void }) {
  return (
    <div className={swapPlace}>
      <button type="button" title={name} aria-label={name} onClick={onClick} className={swapButton}>
        {swapIcons}
      </button>
    </div>
  );
}

/** Between the two boxes. Opens the converter that goes the other way, with the value that is typed in. */
export function SwapLink({ to, name, hash = "" }: { to: string; name: string; hash?: string }) {
  return (
    <div className={swapPlace}>
      <NextLink
        href={`${to}${hash}`}
        title={`Swap to ${name}`}
        aria-label={`Swap to ${name}`}
        className={swapButton}
      >
        {swapIcons}
      </NextLink>
    </div>
  );
}

export interface BoxPart {
  /** For screen readers, when a box has two parts. */
  name?: string;
  /** Can be empty, for a number that needs none. */
  unit: string;
  value: string;
  onChange: (value: string) => void;
}

/** One side of the converter: a number with its unit, or two that belong together. */
export function UnitBox({
  name,
  parts,
  note,
  problem,
  onBlur,
  copyText,
  copyLabel,
  dot,
  result,
  onSign,
  after,
}: {
  name: string;
  parts: readonly BoxPart[];
  note: React.ReactNode;
  problem?: string;
  onBlur: () => void;
  copyText?: string;
  copyLabel: string;
  /** Color of the dot next to the name. */
  dot: string;
  /** Tinted, because the answer appears here. */
  result?: boolean;
  /** Switches between plus and minus. The number keys of a phone may have no minus. */
  onSign?: () => void;
  /** Goes behind the number, such as a switch for AM and PM. */
  after?: React.ReactNode;
}) {
  const id = useId();
  const two = parts.length > 1;
  const Name = two ? "p" : "label";
  return (
    <div className="min-w-0" {...(two && { role: "group", "aria-labelledby": `${id}-name` })}>
      <Name id={`${id}-name`} {...(!two && { htmlFor: id })} className="mb-2 flex items-center gap-2 text-sm leading-5 font-medium">
        <span aria-hidden className={cn("size-2.5 rounded-full", dot)} />
        {name}
      </Name>
      <div
        className={cn(
          "flex h-17 items-center rounded-control border pr-2 transition-colors duration-120 hover:border-brand-line field sm:h-24",
          result ? "bg-brand-tint" : "bg-background",
          problem ? "border-error" : "border-input",
        )}
      >
        {onSign && (
          <button
            type="button"
            aria-label={`${name}: switch between plus and minus`}
            onClick={onSign}
            className="ml-2 hidden size-10 shrink-0 place-items-center rounded-control text-xl font-medium text-brand-text hover:bg-brand-soft/70 pointer-coarse:grid"
          >
            ±
          </button>
        )}
        {parts.map((part, index) => (
          <Fragment key={part.unit}>
            {index > 0 && <span aria-hidden className="h-8 w-px shrink-0 bg-border sm:h-11" />}
            <span className={cn("@container flex h-full min-w-0 flex-1 items-center", two ? "pl-3 md:pl-4" : "pl-4 md:pl-5")}>
              <input
                id={index ? undefined : id}
                aria-label={part.name}
                inputMode="decimal"
                autoComplete="off"
                spellCheck={false}
                value={part.value}
                aria-invalid={problem ? true : undefined}
                aria-describedby={`${id}-note`}
                onFocus={(event) => event.target.select()}
                onChange={(event) => part.onChange(event.target.value)}
                onBlur={onBlur}
                className={cn("h-full w-full min-w-0 bg-transparent font-semibold tracking-[-0.02em] tabular-nums focus-visible:outline-none", two ? "text-[clamp(1.1875rem,22cqw,2.25rem)]" : "text-[clamp(1.625rem,14cqw,2.875rem)]")}
              />
              {part.unit && (
                <span aria-hidden className={cn("shrink-0 font-medium text-tertiary", two ? "px-1.5 text-[clamp(0.9375rem,14cqw,1.25rem)]" : "px-2 text-lead")}>
                  {part.unit}
                </span>
              )}
            </span>
          </Fragment>
        ))}
        {after}
        <CopyButton text={problem ? undefined : copyText} label={copyLabel} />
      </div>
      <div id={`${id}-note`} className="mt-2 min-h-6 text-sm leading-6 break-words text-muted-foreground tabular-nums">
        <p role="alert" className="text-error">
          {problem}
        </p>
        {!problem && <p>{note}</p>}
      </div>
    </div>
  );
}

/** Copies a result. The check mark stays until the result changes. */
export function CopyButton({ text, label }: { text?: string; label: string }) {
  const [copied, setCopied] = useState<string>();
  const done = text !== undefined && copied === text;
  return (
    <button
      type="button"
      aria-label={done ? "Copied" : label}
      title={label}
      disabled={!text}
      onClick={() => {
        if (text) navigator.clipboard.writeText(text).then(() => setCopied(text), () => undefined);
      }}
      className="grid size-11 shrink-0 place-items-center rounded-control text-brand-text transition-colors duration-120 hover:bg-brand-soft/70 disabled:text-tertiary/60"
    >
      {done ? <Check className="size-5 text-success" /> : <Copy className="size-5" strokeWidth={1.75} />}
    </button>
  );
}

/** Values that people often look up. */
export function Everyday<T extends { name: string; label: string }>({
  title,
  items,
  chosen,
  onPick,
  onReset,
}: {
  /** For screen readers, such as "Everyday weights". */
  title: string;
  items: readonly T[];
  chosen: (item: T) => boolean;
  onPick: (item: T) => void;
  /** Empties the boxes. Left out while there is nothing to empty. */
  onReset?: () => void;
}) {
  return (
    <div role="group" aria-label={title} className="mt-4 flex flex-wrap gap-2">
      {items.map((item) => (
        <button
          key={item.name}
          type="button"
          aria-pressed={chosen(item)}
          onClick={() => onPick(item)}
          className={cn(
            "flex h-9 items-center gap-2 rounded-control border px-3 text-sm font-medium transition-colors duration-120",
            chosen(item) ? "border-brand-line bg-brand-tint text-brand-text" : "border-border hover:border-brand-line",
          )}
        >
          {item.name} <span className="font-normal text-tertiary">{item.label}</span>
        </button>
      ))}
      <button
        type="button"
        disabled={!onReset}
        onClick={(event) => {
          const card = event.currentTarget.closest("[data-converter]");
          onReset?.();
          // Ready for the next value, once the boxes are redrawn.
          requestAnimationFrame(() => card?.querySelector("input")?.focus());
        }}
        className="-mr-3 ml-auto flex h-9 items-center gap-2 rounded-control px-3 text-sm font-medium text-brand-text transition-colors duration-120 hover:bg-brand-tint disabled:pointer-events-none disabled:text-tertiary/70"
      >
        <RotateCcw aria-hidden className="size-4" />
        Reset
      </button>
    </div>
  );
}

/** The sum behind the answer. */
export function Sum({ children }: { children: React.ReactNode }) {
  return (
    <div aria-live="polite" className="text-h4 leading-6.5 font-semibold break-words tabular-nums">
      {children}
    </div>
  );
}

/** A way that works without a calculator. */
export function InYourHead({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-3.5 rounded-control bg-amber/15 px-3.5 py-3 text-sm leading-5.5 text-muted-foreground tabular-nums">
      <p className="font-semibold text-foreground">In your head</p>
      <p className="min-h-11 sm:max-lg:min-h-0">{children}</p>
    </div>
  );
}

/** A number in one of those sums. */
export const Figure = ({ children }: { children: React.ReactNode }) => <b className="font-semibold text-foreground">{children}</b>;

/** Both sums for a weight. */
export function WorkingOut({ kg, from, decimals, typed }: { kg?: number; from: WeightUnit; decimals: Decimals; /** A weight in two parts, such as "7 lb 8 oz". */ typed?: string }) {
  const fromKg = from === "kg";
  const to = fromKg ? "lb" : "kg";
  const amount = kg === undefined ? undefined : toUnit(kg, from);
  /** The sum in your head: 2 x 1.1 is close to 2.2046, and half less a tenth to 0.4536. */
  const about = (factor: number) => <Figure>{writeResult((amount ?? 0) * factor)}</Figure>;
  return (
    <>
      <Sum>
        {amount === undefined || kg === undefined ? (
          <p className="font-normal text-muted-foreground">Type a weight to see the sum.</p>
        ) : (
          <>
            {typed && (
              <p>
                {typed} <span className="font-normal text-muted-foreground">=</span> {writeEntry(Number(amount.toFixed(6)))} lb
              </p>
            )}
            <p>
              {writeEntry(typed ? Number(amount.toFixed(6)) : amount)} {from} <span className="font-normal text-muted-foreground">{fromKg ? "÷" : "×"} {KG_PER_LB} =</span> {writeResult(toUnit(kg, to), decimals)} {to}
            </p>
          </>
        )}
      </Sum>
      <InYourHead>
        {!amount ? (
          fromKg ? "Double the kilograms, then add a tenth of that to get pounds." : "Halve the pounds, then take off a tenth of that to get kilograms."
        ) : fromKg ? (
          <>
            Double it: {about(2)}. Add a tenth: {about(0.2)}. That makes about {about(2.2)}&nbsp;lb.
          </>
        ) : (
          <>
            Halve it: {about(0.5)}. Take off a tenth: {about(0.05)}. That makes about {about(0.45)}&nbsp;kg.
          </>
        )}
      </InYourHead>
    </>
  );
}

export function Row({ name, value }: { name: React.ReactNode; value: string }) {
  return (
    <div className="flex min-h-11 items-center justify-between gap-3 border-b py-2 last:border-b-0">
      <dt className="text-sm text-muted-foreground">{name}</dt>
      <dd className="min-w-0 text-right font-semibold break-words tabular-nums">{value}</dd>
    </div>
  );
}

export function CopyLink({ hash, thing }: { hash?: string; /** "weight", "length" or "temperature" */ thing: string }) {
  const [copied, setCopied] = useState<string>();
  /** The browser did not let us copy, so people get the link itself. */
  const [manual, setManual] = useState<string>();
  const done = hash !== undefined && copied === hash;

  async function copy() {
    const url = window.location.origin + window.location.pathname + hash;
    try {
      await navigator.clipboard.writeText(url);
      setManual(undefined);
      setCopied(hash);
    } catch {
      setManual(url);
    }
  }

  return (
    <>
      <Button variant="outline" className="w-full px-2" onClick={copy} disabled={!hash}>
        {done ? <Check className="text-success" /> : <Link strokeWidth={1.75} />}
        <span aria-live="polite">{done ? "Link copied" : `Copy a link to this ${thing}`}</span>
      </Button>
      {manual && (
        <input readOnly aria-label={`Link to this ${thing}`} value={manual} onFocus={(event) => event.target.select()} className="mt-2 h-11 w-full rounded-control border border-input bg-subtle px-3 text-sm" />
      )}
    </>
  );
}

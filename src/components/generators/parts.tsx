"use client";

import { ToggleGroup } from "radix-ui";
import { Minus, Plus } from "lucide-react";

import { cn } from "@/lib/utils";

/** What the generators have in common. */

export interface ChipOption<T extends string> {
  value: T;
  label: string;
  icon?: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}

/** One choice out of many. The chips wrap, and on a phone they stay in one row that can be swiped. */
export function Chips<T extends string>({ label, value, onChange, options, className }: { label: string; value: T; onChange: (value: T) => void; options: readonly ChipOption<T>[]; className?: string }) {
  return (
    <ToggleGroup.Root
      type="single"
      aria-label={label}
      value={value}
      onValueChange={(next) => next && onChange(next as T)}
      className={cn("flex min-w-0 gap-1.5 max-md:-my-1 max-md:-ml-4 max-md:w-0 max-md:flex-1 max-md:overflow-x-auto max-md:py-1 max-md:pl-4 max-md:[scrollbar-width:none] md:flex-wrap", className)}
    >
      {options.map(({ value: own, label: name, icon: Icon }) => (
        <ToggleGroup.Item
          key={own}
          value={own}
          className="flex h-10 shrink-0 items-center gap-1.5 rounded-control border border-input bg-card px-3.5 text-sm font-medium whitespace-nowrap transition-colors duration-120 hover:border-brand-line hover:bg-brand-tint data-[state=on]:border-brand-line data-[state=on]:bg-brand data-[state=on]:text-primary-foreground"
        >
          {Icon && <Icon className="size-4.5" strokeWidth={1.75} />}
          {name}
        </ToggleGroup.Item>
      ))}
    </ToggleGroup.Root>
  );
}

/** A small number with a button on either side. */
export function Stepper({ label, value, min, max, onChange, dot }: { label: string; value: number; min: number; max: number; onChange: (value: number) => void; dot?: string }) {
  const button = "grid size-9 place-items-center rounded-control text-brand-text transition-colors duration-120 hover:bg-brand-soft disabled:pointer-events-none disabled:text-tertiary/50 [&_svg]:size-4.5";
  return (
    <div role="group" aria-label={label} className="flex items-center justify-between gap-3">
      <span className="flex items-center gap-2.5 font-medium">
        {dot && <span aria-hidden className="size-3 rounded-full" style={{ background: dot }} />}
        {label}
      </span>
      <span className="flex items-center rounded-control border border-input p-0.5">
        <button type="button" aria-label={`Fewer: ${label}`} disabled={value <= min} onClick={() => onChange(value - 1)} className={button}>
          <Minus />
        </button>
        <output className="w-8 text-center font-semibold tabular-nums">{value}</output>
        <button type="button" aria-label={`More: ${label}`} disabled={value >= max} onClick={() => onChange(value + 1)} className={button}>
          <Plus />
        </button>
      </span>
    </div>
  );
}

/** A card below the tool, with a title and what can be done with its content. */
export function Panel({ title, actions, children, className }: { title: string; actions?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section aria-label={title} className={cn("rounded-panel border border-input bg-card p-4 pt-5 md:p-6", className)}>
      <div className="flex min-h-9 flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <h2 className="text-h4 font-semibold">{title}</h2>
        {actions && <div className="flex items-center gap-1 max-sm:-ml-3">{actions}</div>}
      </div>
      {children}
    </section>
  );
}

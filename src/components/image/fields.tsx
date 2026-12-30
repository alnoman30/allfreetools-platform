"use client";

import { useId, useState } from "react";
import { RadioGroup as RadioGroupPrimitive, ToggleGroup } from "radix-ui";

import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

/** A titled part of the settings panel. */
export function Setting({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <fieldset className="border-t py-5 first:border-t-0 first:pt-0 last:pb-0">
      <legend className="float-left mb-3 w-full text-sm leading-4.5 font-medium">{title}</legend>
      <div className="clear-both">{children}</div>
      {hint && <p className="mt-2 text-sm text-tertiary">{hint}</p>}
    </fieldset>
  );
}

export interface Choice<T extends string> {
  value: T;
  label: string;
  note?: string;
  /** Extra fields that belong to this choice, shown while it is chosen. */
  detail?: React.ReactNode;
}

/** Large choices with a line of explanation each. */
export function ChoiceList<T extends string>({ label, value, onChange, choices }: { label: string; value: T; onChange: (value: T) => void; choices: readonly Choice<T>[] }) {
  return (
    <RadioGroupPrimitive.Root aria-label={label} value={value} onValueChange={(next) => onChange(next as T)} className="grid gap-2">
      {choices.map((choice) => {
        const chosen = choice.value === value;
        return (
          <div
            key={choice.value}
            className={cn("rounded-control border transition-colors duration-120", chosen ? "border-brand-line bg-brand-tint" : "border-border hover:border-brand-line")}
          >
            <RadioGroupPrimitive.Item value={choice.value} className="flex w-full items-start gap-3 rounded-control px-3.5 py-3 text-left">
              <span className={cn("mt-px grid size-4.5 shrink-0 place-items-center rounded-full border bg-background", chosen ? "border-brand-line" : "border-tertiary/70")}>
                {chosen && <span className="size-2 rounded-full bg-primary" />}
              </span>
              <span>
                <span className="block leading-5 font-medium">{choice.label}</span>
                {choice.note && <span className="mt-0.5 block text-sm leading-4.5 text-muted-foreground">{choice.note}</span>}
              </span>
            </RadioGroupPrimitive.Item>
            {chosen && choice.detail && <div className="px-3.5 pb-3.5 pl-11">{choice.detail}</div>}
          </div>
        );
      })}
    </RadioGroupPrimitive.Root>
  );
}

/** A few short options side by side. Without a value, none of them is chosen. */
export function Segmented<T extends string>({
  label,
  value,
  onChange,
  options,
  className,
}: {
  label: string;
  value: T | undefined;
  onChange: (value: T) => void;
  options: readonly { value: T; label: React.ReactNode; name?: string }[];
  className?: string;
}) {
  return (
    <ToggleGroup.Root
      type="single"
      aria-label={label}
      value={value ?? ""}
      onValueChange={(next) => next && onChange(next as T)}
      className={cn("grid auto-cols-fr grid-flow-col gap-1 rounded-control bg-muted p-1", className)}
    >
      {options.map((option) => (
        <ToggleGroup.Item
          key={option.value}
          value={option.value}
          aria-label={option.name}
          className="flex h-9 items-center justify-center rounded-[0.375rem] px-2 text-sm font-medium text-muted-foreground transition-colors duration-120 hover:text-foreground data-[state=on]:bg-background data-[state=on]:text-foreground data-[state=on]:shadow-[0_1px_2px_rgb(0_43_42/0.16)] [&_svg]:size-4.5"
        >
          {option.label}
        </ToggleGroup.Item>
      ))}
    </ToggleGroup.Root>
  );
}

/** A slider with its value next to the name. */
export function Range({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  format = String,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step?: number;
  format?: (value: number) => string;
}) {
  const id = useId();
  return (
    <div>
      <div className="flex justify-between text-sm">
        <label htmlFor={id} className="font-medium">
          {label}
        </label>
        <span className="text-muted-foreground">{format(value)}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={format(value)}
        onChange={(event) => onChange(event.target.valueAsNumber)}
        className="range mt-1.5"
        style={{ "--fill": `${((value - min) / (max - min)) * 100}%` } as React.CSSProperties}
      />
    </div>
  );
}

/** A whole number with a unit. Typing is free, and the value is tidied on leaving. */
export function NumberField({
  label,
  hideLabel,
  value,
  onChange,
  min = 1,
  max,
  unit,
  className,
}: {
  label: string;
  hideLabel?: boolean;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max: number;
  unit?: string;
  className?: string;
}) {
  const id = useId();
  const [draft, setDraft] = useState<string>();
  return (
    <div className={className}>
      <label htmlFor={id} className={hideLabel ? "sr-only" : "mb-1.5 block text-sm text-muted-foreground"}>
        {label}
      </label>
      <div className="flex h-11 items-center rounded-control border border-input bg-background pr-3 transition-colors duration-120 focus-within:border-brand-line has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-ring">
        <input
          id={id}
          inputMode="numeric"
          autoComplete="off"
          value={draft ?? value}
          onFocus={(event) => event.target.select()}
          onChange={(event) => {
            const text = event.target.value.replace(/\D/g, "").slice(0, 6);
            setDraft(text);
            const number = Number(text);
            if (number >= min && number <= max) onChange(number);
          }}
          onBlur={() => {
            if (draft) onChange(Math.min(max, Math.max(min, Number(draft))));
            setDraft(undefined);
          }}
          className="h-full w-full min-w-0 bg-transparent pl-3 focus-visible:outline-none"
        />
        {unit && <span className="shrink-0 pl-2 text-sm text-tertiary">{unit}</span>}
      </div>
    </div>
  );
}

export function ToggleRow({ label, note, checked, onChange }: { label: string; note?: string; checked: boolean; onChange: (checked: boolean) => void }) {
  const id = useId();
  return (
    <div className="flex items-start justify-between gap-4">
      <label htmlFor={id} className="cursor-pointer text-sm">
        <span className="block leading-6 font-medium">{label}</span>
        {note && <span className="block text-muted-foreground">{note}</span>}
      </label>
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
    </div>
  );
}

/** Ready colors and a free choice. */
export function ColorField({
  label,
  value,
  onChange,
  colors,
  className,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  colors: readonly { value: string; name: string }[];
  className?: string;
}) {
  const custom = !colors.some((color) => color.value === value);
  return (
    <div role="group" aria-label={label} className={cn("flex flex-wrap gap-2", className)}>
      {colors.map((color) => (
        <button
          key={color.value}
          type="button"
          aria-label={color.name}
          title={color.name}
          aria-pressed={value === color.value}
          onClick={() => onChange(color.value)}
          className={cn(
            "size-9 rounded-control border border-input transition-shadow duration-120",
            color.value === "transparent" && "checkers",
            value === color.value && "shadow-[0_0_0_2px_var(--bg-page),0_0_0_4px_var(--border-brand)]",
          )}
          style={color.value === "transparent" ? undefined : { backgroundColor: color.value }}
        />
      ))}
      <label
        title="Other color"
        className={cn(
          "relative size-9 cursor-pointer overflow-hidden rounded-control border border-input has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-ring",
          custom && "shadow-[0_0_0_2px_var(--bg-page),0_0_0_4px_var(--border-brand)]",
        )}
        style={{ background: custom ? value : "conic-gradient(#e5484d,#ffc247,#30a46c,#0091ff,#8e4ec6,#e5484d)" }}
      >
        <span className="sr-only">Other color</span>
        <input type="color" value={value.startsWith("#") ? value : "#ffffff"} onChange={(event) => onChange(event.target.value)} className="absolute inset-0 size-full cursor-pointer opacity-0" />
      </label>
    </div>
  );
}

export const parseColor = (color: string) => parseInt(color.slice(1), 16);

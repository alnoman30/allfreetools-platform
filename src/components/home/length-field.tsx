"use client";

import { useId, useRef } from "react";

import { splitFeet, joinFeet, type System } from "@/lib/home/measure";
import { cn } from "@/lib/utils";

/** A length in feet and inches, or in meters. The two parts of the first are one text, see `splitFeet`. */
export function LengthField({
  label,
  hideLabel,
  value,
  onChange,
  system,
  sample,
  problem,
  small,
  className,
}: {
  label: string;
  hideLabel?: boolean;
  value: string;
  onChange: (value: string) => void;
  system: System;
  /** Shown while the field is empty. */
  sample?: string;
  problem?: string;
  /** Lower, for a list. */
  small?: boolean;
  className?: string;
}) {
  const id = useId();
  const second = useRef<HTMLInputElement>(null);
  const us = system === "us";
  const [feet, inches] = us ? splitFeet(value) : [value, ""];
  const input = cn("h-full w-full min-w-0 bg-transparent tabular-nums placeholder:font-normal placeholder:text-tertiary/50 focus-visible:outline-none", small ? "font-medium" : "text-[1.25rem] font-semibold tracking-[-0.01em]");
  const unit = "shrink-0 text-tertiary";
  const common = { inputMode: "decimal", autoComplete: "off", spellCheck: false, maxLength: 12, "aria-invalid": problem ? true : undefined, "aria-describedby": problem ? `${id}-note` : undefined, onFocus: (event: React.FocusEvent<HTMLInputElement>) => event.target.select() } as const;
  return (
    <div role="group" aria-label={label} className={cn("min-w-0", className)}>
      <label htmlFor={id} className={hideLabel ? "sr-only" : "mb-2 block text-sm leading-5 font-medium"}>
        {label}
      </label>
      <div className={cn("flex items-center rounded-control border bg-background transition-colors duration-120 field hover:border-brand-line", small ? "h-11" : "h-14", problem ? "border-error" : "border-input")}>
        <input
          {...common}
          id={id}
          placeholder={sample}
          value={feet}
          onChange={(event) => onChange(us ? joinFeet(event.target.value, inches) : event.target.value)}
          onKeyDown={(event) => {
            // 12'6 as on paper: the mark for feet leads to the inches.
            if (us && (event.key === "'" || event.key === "’")) {
              event.preventDefault();
              second.current?.focus();
            }
          }}
          className={cn(input, small ? "pl-3" : "pl-4")}
        />
        <span aria-hidden className={cn(unit, !us && (small ? "pr-3" : "pr-4"))}>
          {us ? "ft" : "m"}
        </span>
        {us && (
          <>
            <span aria-hidden className={cn("mx-2.5 w-px shrink-0 bg-border", small ? "h-5" : "h-7")} />
            <input {...common} ref={second} aria-label={`${label}, inches`} placeholder="0" value={inches} onChange={(event) => onChange(joinFeet(feet, event.target.value.replaceAll("'", "")))} className={cn(input, "max-w-20")} />
            <span aria-hidden className={cn(unit, small ? "pr-3" : "pr-4")}>
              in
            </span>
          </>
        )}
      </div>
      {problem && (
        <p id={`${id}-note`} role="alert" className="mt-1.5 text-sm text-error">
          {problem}
        </p>
      )}
    </div>
  );
}

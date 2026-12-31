"use client";

import { Segmented, Setting } from "@/components/image/fields";
import type { System } from "@/lib/home/measure";
import { cn } from "@/lib/utils";

/** What the calculators for the house have in common. */

/** Fields on one side and the drawing on the other. */
export const split = "grid grid-cols-[minmax(0,1fr)] gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] xl:gap-6";

export function UnitSetting({ system, onChange }: { system: System; onChange: (system: System) => void }) {
  return (
    <Setting title="Measure in">
      <Segmented
        label="Measure in"
        value={system}
        onChange={onChange}
        options={[
          { value: "us", label: "Feet and inches" },
          { value: "metric", label: "Meters" },
        ]}
      />
    </Setting>
  );
}

/** Shapes or kinds with a small picture above the name. */
export function PictureChoice<T extends string>({ label, value, onChange, options, className }: { label: string; value: T; onChange: (value: T) => void; options: readonly { value: T; name: string; picture: React.ReactNode }[]; className?: string }) {
  return (
    <div role="group" aria-label={label} className={cn("grid auto-cols-fr grid-flow-col gap-1 rounded-control bg-muted p-1", options.length > 4 && "max-[23rem]:auto-cols-auto max-[23rem]:grid-flow-row max-[23rem]:grid-cols-3", className)}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className="flex h-15 min-w-0 flex-col items-center justify-center gap-0.5 rounded-[0.375rem] px-0.5 text-sm font-medium text-muted-foreground transition-colors duration-120 hover:text-foreground aria-pressed:bg-background aria-pressed:text-foreground max-[26rem]:text-[0.6875rem] [&[aria-pressed=true]_svg]:text-brand-text"
        >
          {option.picture}
          <span className="max-w-full truncate">{option.name}</span>
        </button>
      ))}
    </div>
  );
}

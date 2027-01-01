"use client";

import { LengthField } from "@/components/home/length-field";
import { Segmented, Setting } from "@/components/image/fields";
import { Field } from "@/components/money/parts";
import { INCH, LB, type Sex } from "@/lib/health/body";
import { readFeet } from "@/lib/home/measure";
import { check, readAmount, type Read } from "@/lib/money/format";

/** What the health calculators have in common. */

export type System = "us" | "metric";

export const whole = (value: number) => Math.round(value).toLocaleString("en-US");

export function SystemSetting({ system, onChange, names = ["Pounds, feet", "Kilograms, cm"] }: { system: System; onChange: (system: System) => void; names?: readonly [us: string, metric: string] }) {
  return (
    <Setting title="Measure in">
      <Segmented
        label="Measure in"
        value={system}
        onChange={onChange}
        options={[
          { value: "us", label: names[0] },
          { value: "metric", label: names[1] },
        ]}
      />
    </Setting>
  );
}

export function SexField({ value, onChange }: { value: Sex; onChange: (sex: Sex) => void }) {
  return (
    <div className="min-w-0">
      <p className="mb-2 text-sm leading-5 font-medium">Sex</p>
      <Segmented<Sex>
        label="Sex"
        value={value}
        onChange={onChange}
        options={[
          { value: "female", label: "Female" },
          { value: "male", label: "Male" },
        ]}
        className="h-14 *:h-full md:h-15"
      />
    </div>
  );
}

/** A weight in kilograms, from what was typed. */
export function readWeight(text: string, system: System): Read {
  const read = check(text, system === "us" ? { min: 66, max: 880, hint: "Type a weight from 66 to 880 pounds." } : { min: 30, max: 400, hint: "Type a weight from 30 to 400 kilograms." });
  return { ...read, value: read.value === undefined ? undefined : system === "us" ? read.value * LB : read.value };
}

export function WeightField({ value, onChange, system, problem }: { value: string; onChange: (value: string) => void; system: System; problem?: string }) {
  return <Field label="Weight" unit={system === "us" ? "lb" : "kg"} placeholder={system === "us" ? "150" : "68"} value={value} onChange={onChange} problem={problem} />;
}

const feetToCm = (text: string) => {
  const { value } = readFeet(text, "us");
  return value === undefined ? undefined : value * 12 * INCH;
};

/** A height in centimeters, from what was typed. */
export function readHeight(text: string, system: System): Read {
  if (!text.replaceAll("'", "").trim()) return {};
  const value = system === "us" ? feetToCm(text) : readAmount(text);
  if (value !== undefined && value >= 120 && value <= 230) return { value };
  return { problem: system === "us" ? "Type a height from 4 to 7 feet 6." : "Type a height from 120 to 230 cm." };
}

export function HeightField({ value, onChange, system, problem }: { value: string; onChange: (value: string) => void; system: System; problem?: string }) {
  return system === "us" ? (
    <LengthField label="Height" system="us" sample="5" value={value} onChange={onChange} problem={problem} className="[&_.field]:h-14 md:[&_.field]:h-15" />
  ) : (
    <Field label="Height" unit="cm" placeholder="170" value={value} onChange={onChange} problem={problem} />
  );
}

/** Turns the typed numbers over when someone switches between pounds and kilograms. */
export const turnWeight = (text: string, to: System) => {
  const value = readAmount(text);
  return value === undefined ? text : String(Math.round((to === "us" ? value / LB : value * LB) * 10) / 10);
};
export function turnHeight(text: string, to: System) {
  if (to === "metric") {
    const cm = feetToCm(text);
    return cm ? String(Math.round(cm)) : "";
  }
  const cm = readAmount(text);
  if (!cm) return "";
  const inches = Math.round(cm / INCH);
  return `${Math.floor(inches / 12)}'${inches % 12}`;
}

/** Said once on each page, where people look for the settings. */
export function Care({ children }: { children: React.ReactNode }) {
  return (
    <Setting title="Before you rely on it">
      <p className="text-sm text-muted-foreground">{children}</p>
    </Setting>
  );
}

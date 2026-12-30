"use client";

import { ColorField, Segmented, Setting } from "@/components/image/fields";
import type { PictureJob } from "@/lib/image/types";
import { fileExtension } from "@/lib/search";

/** Settings that several tools share. */

export type Quality = "best" | "balanced" | "small";

/** Scores to reach, see engine/src/quality.rs. */
export const looks: Record<Quality, number> = { best: 88, balanced: 76, small: 60 };

/** For tools without a quality setting: PNG stays exact, the others look their best. */
export function finest(file: File, format: PictureJob["format"]): PictureJob["goal"] {
  const png = format === "png" || (format === "same" && fileExtension(file.name) === "png");
  return png ? { kind: "exact" } : { kind: "look", value: looks.best };
}

export const qualities = [
  { value: "best", label: "Best" },
  { value: "balanced", label: "Balanced" },
  { value: "small", label: "Small file" },
] as const;

export function QualitySetting({ value, onChange }: { value: Quality; onChange: (value: Quality) => void }) {
  return (
    <Setting title="Quality">
      <Segmented
        label="Quality"
        value={value}
        onChange={onChange}
        options={qualities}
      />
    </Setting>
  );
}

export function FormatSetting({ value, onChange, children }: { value: PictureJob["format"]; onChange: (value: PictureJob["format"]) => void; children?: React.ReactNode }) {
  return (
    <Setting title="Save as">
      <Segmented
        label="Save as"
        value={value}
        onChange={onChange}
        options={[
          { value: "same", label: "Same" },
          { value: "jpeg", label: "JPG" },
          { value: "png", label: "PNG" },
          { value: "webp", label: "WebP" },
        ]}
      />
      {children}
    </Setting>
  );
}

export const plainColors = [
  { value: "#ffffff", name: "White" },
  { value: "#000000", name: "Black" },
  { value: "#e9efee", name: "Light gray" },
  { value: "#004b49", name: "Petrol" },
  { value: "#ffc247", name: "Amber" },
] as const;

export function BackgroundSetting({ title, value, onChange }: { title: string; value: string; onChange: (value: string) => void }) {
  return (
    <Setting title={title}>
      <ColorField label={title} value={value} onChange={onChange} colors={plainColors} />
    </Setting>
  );
}

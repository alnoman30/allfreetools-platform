"use client";
/* eslint-disable @next/next/no-img-element -- these are pictures in memory, not on a server */

import { useState } from "react";
import { Check, CircleAlert, Download, X } from "lucide-react";

import { ColorField } from "@/components/image/fields";
import { errorText, type Choices, type PictureItem } from "@/components/image/picture-store";
import { plainColors, type Quality } from "@/components/image/settings";
import { PictureLabel } from "@/components/image/side-by-side";
import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/native-select";
import { formatBytes } from "@/lib/format";
import { cn } from "@/lib/utils";

interface FieldProps {
  /** What the choice is about, "all pictures" or the name of a file. */
  of: string;
  /** Without a value the pictures differ. */
  value: Choices;
  onChange: (choices: Choices) => void;
  className?: string;
}

/** Quality for JPG, or whether a PNG keeps every color. The options explain themselves, so there is no title. */
export function LookField({ to, of, value, onChange, className }: FieldProps & { to: "jpeg" | "png" }) {
  if (to === "jpeg") {
    return (
      <NativeSelect aria-label={`Quality of ${of}`} value={value.quality ?? ""} onChange={(event) => onChange({ quality: event.target.value as Quality })} className={className}>
        {!value.quality && <Mixed />}
        <option value="best">Best quality</option>
        <option value="balanced">Balanced</option>
        <option value="small">Small file</option>
      </NativeSelect>
    );
  }
  return (
    <NativeSelect
      aria-label={`PNG type of ${of}`}
      value={value.fewer === undefined ? "" : value.fewer ? "smaller" : "exact"}
      onChange={(event) => onChange({ fewer: event.target.value === "smaller" })}
      className={className}
    >
      {value.fewer === undefined && <Mixed />}
      <option value="exact">Best quality</option>
      <option value="smaller">Small file</option>
    </NativeSelect>
  );
}

export function SizeField({ of, value, onChange, className }: FieldProps) {
  return (
    <NativeSelect aria-label={`Size of ${of}`} value={value.percent ?? ""} onChange={(event) => onChange({ percent: Number(event.target.value) })} className={className}>
      {!value.percent && <Mixed />}
      <option value={100}>Full size</option>
      <option value={75}>75% size</option>
      <option value={50}>50% size</option>
      <option value={25}>25% size</option>
    </NativeSelect>
  );
}

/** Shown while the pictures have different settings. */
const Mixed = () => (
  <option value="" disabled hidden>
    Mixed
  </option>
);

interface ConverterRowProps {
  item: PictureItem;
  to: "jpeg" | "png";
  value: Required<Choices>;
  saved: boolean;
  onChange: (choices: Choices) => void;
  /** Gives the color of this picture to the others. Left out when that would change nothing. */
  onColorForAll?: () => void;
  /** Gets the button, for the way back. */
  onOpen: (button: HTMLElement) => void;
  onSave: () => void;
  onRemove: () => void;
}

/**
 * One picture: the old and the new one in two equal columns, with the settings and the
 * download under the new one. The frames have the shape of the picture, so there is
 * never an empty border around it.
 */
export function ConverterRow({ item, to, value, saved, onChange, onColorForAll, onOpen, onSave, onRemove }: ConverterRowProps) {
  const { file, result, state } = item;
  const target = to === "jpeg" ? "JPG" : "PNG";
  const seeThrough = Boolean(result?.source.transparent);
  const colored = to === "jpeg" && seeThrough;
  /** From the file itself, until the engine has opened it. */
  const [natural, setNatural] = useState<{ width: number; height: number }>();
  const shape = result?.source ?? natural;
  const ratio = shape ? shape.width / shape.height : 4 / 3;
  const failed = state === "failed";

  return (
    <li
      className="grid scroll-mt-20 grid-cols-2 gap-x-2 gap-y-3 border-b py-5 last:border-b-0 md:gap-x-7 md:py-7"
      style={{ "--ratio": ratio, "--own": `${shape?.width ?? 0}px` } as React.CSSProperties}
    >
      {/* A phone has the name of the file up here, and the names of the columns on the pictures. */}
      <p className="self-center text-lg leading-6 font-semibold max-md:hidden">Original</p>
      <div className="flex items-center gap-3 max-md:col-span-2">
        <p className="min-w-0 truncate text-lg leading-6 font-semibold">
          <span className="md:hidden">{file.name}</span>
          <span className="max-md:hidden">{target}</span>
        </p>
        <button
          type="button"
          aria-label={`Remove ${file.name}`}
          title="Remove"
          onClick={onRemove}
          className="-my-2 -mr-2.5 ml-auto grid size-10 shrink-0 place-items-center rounded-control text-muted-foreground transition-colors duration-120 hover:text-foreground"
        >
          <X aria-hidden className="size-5" strokeWidth={1.75} />
        </button>
      </div>

      {(!failed || result) && (
        <button
          type="button"
          disabled={!result}
          onClick={(event) => onOpen(event.currentTarget)}
          className={cn(
            "col-span-2 grid grid-cols-2 gap-2 rounded-control text-left enabled:cursor-zoom-in md:gap-7 [&_img]:transition-[scale,opacity] [&_img]:duration-350 [&_img]:ease-lift enabled:hover:[&_img]:scale-102",
            // Wide pictures go on top of each other on a phone, so both stay large.
            ratio > 1.15 && "max-md:grid-cols-1",
          )}
        >
          <span className="sr-only">Compare {file.name} in large</span>
          <span className={frame}>
            {item.url ? (
              <img
                src={item.url}
                alt=""
                loading="lazy"
                decoding="async"
                onLoad={({ currentTarget: { naturalWidth: width, naturalHeight: height } }) => width && setNatural({ width, height })}
                className={cn("absolute inset-0 size-full object-contain", seeThrough && "checkers")}
              />
            ) : (
              <span className="absolute inset-0 grid place-items-center text-sm text-muted-foreground">Opening…</span>
            )}
            <span className="md:hidden">
              <PictureLabel>Original</PictureLabel>
            </span>
          </span>
          <span className={frame}>
            {result ? (
              <img
                src={result.thumbUrl}
                alt=""
                decoding="async"
                className={cn("absolute inset-0 size-full", seeThrough && !colored && "checkers", state === "working" && "opacity-50")}
                style={{ backgroundColor: colored ? value.background : undefined }}
              />
            ) : (
              <span className="absolute inset-0 grid place-items-center text-sm text-muted-foreground">Converting…</span>
            )}
            <span className="md:hidden">
              <PictureLabel strong>{target}</PictureLabel>
            </span>
            {state === "working" && <span className="working absolute inset-x-0 bottom-0 h-1" />}
          </span>
        </button>
      )}

      <div className="min-w-0 max-md:text-sm">
        <p title={file.name} className="truncate font-semibold max-md:hidden">
          {file.name}
        </p>
        <Facts bytes={file.size} {...shape} />
      </div>

      {failed ? (
        <p role="alert" className="flex gap-3 self-start rounded-control bg-error-soft px-4 py-3 text-sm text-error max-md:col-span-2">
          <CircleAlert aria-hidden className="size-5 shrink-0" strokeWidth={1.75} />
          {errorText[item.error ?? "crashed"]}
        </p>
      ) : (
        <div className="grid min-w-0 gap-3 max-md:contents">
          <div className="max-md:text-sm">{result ? <Facts strong bytes={result.blob.size} width={result.width} height={result.height} /> : <p className="text-tertiary">…</p>}</div>
          {/* The same size in every row, whatever the picture looks like. */}
          <div className="grid grid-cols-2 gap-2 max-md:col-span-2 lg:grid-cols-[1fr_1fr_8rem]">
            <LookField to={to} of={file.name} value={value} onChange={onChange} />
            <SizeField of={file.name} value={value} onChange={onChange} />
            <Button variant="outline" disabled={state !== "done"} onClick={onSave} className="px-0 max-lg:col-span-2">
              {saved ? <Check /> : <Download />}
              {saved ? "Saved" : "Download"}
              <span className="sr-only">{saved ? `, download ${file.name} again` : ` ${file.name} as ${target}`}</span>
            </Button>
          </div>
          {colored && (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm font-medium max-md:col-span-2">
              Background
              <ColorField
                label={`Color behind see-through parts of ${file.name}`}
                value={value.background}
                onChange={(background) => onChange({ background })}
                colors={plainColors}
                className="*:size-8"
              />
              {onColorForAll && <TextButton onClick={onColorForAll}>Use for all</TextButton>}
            </div>
          )}
        </div>
      )}
    </li>
  );
}

/** As wide as its column. Only very tall pictures and tiny ones are narrower. */
const frame =
  "relative block aspect-(--ratio) w-[min(100%,calc(56rem*var(--ratio)),max(14rem,var(--own)))] overflow-hidden rounded-control bg-muted after:absolute after:inset-0 after:rounded-control after:border after:border-foreground/10";

/** File size and pixels. */
function Facts({ bytes, width, height, strong }: { bytes: number; width?: number; height?: number; strong?: boolean }) {
  return (
    <p className="flex flex-wrap gap-x-3 text-tertiary tabular-nums">
      <span className={cn(strong && "font-semibold text-foreground")}>{formatBytes(bytes)}</span>
      {width && (
        <span>
          {width} × {height}
        </span>
      )}
    </p>
  );
}

export function TextButton(props: React.ComponentProps<"button">) {
  return <button type="button" className="rounded-chip py-0.5 -my-0.5 font-medium text-brand-text hover:underline" {...props} />;
}

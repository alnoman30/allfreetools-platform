"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { Link2, Link2Off } from "lucide-react";

import { Bench } from "@/components/image/bench";
import { Compare } from "@/components/image/compare";
import { Start, useIntake } from "@/components/image/drop-area";
import { ChoiceList, NumberField, parseColor, Range, Segmented, Setting } from "@/components/image/fields";
import { PictureList } from "@/components/image/picture-list";
import type { MakeJob } from "@/components/image/picture-store";
import { BackgroundSetting, FormatSetting, looks, QualitySetting, type Quality } from "@/components/image/settings";
import { SizeMeter } from "@/components/image/size-meter";
import { resultName, usePictures } from "@/components/image/use-pictures";
import type { PictureJob, SizeRule } from "@/lib/image/types";
import { cn } from "@/lib/utils";

type Mode = "pixels" | "percent" | "ready";
type Fit = "cover" | "contain" | "stretch";

const MAX = 12_000;

const readySizes = [
  { name: "Square post", width: 1080, height: 1080 },
  { name: "Portrait post", width: 1080, height: 1350 },
  { name: "Story or reel", width: 1080, height: 1920 },
  { name: "Video thumbnail", width: 1280, height: 720 },
  { name: "LinkedIn banner", width: 1584, height: 396 },
  { name: "X header", width: 1500, height: 500 },
  { name: "Full HD screen", width: 1920, height: 1080 },
  { name: "4K screen", width: 3840, height: 2160 },
  { name: "US passport photo", width: 600, height: 600 },
] as const;

export function Resizer({ aside }: { aside: React.ReactNode }) {
  const [mode, setMode] = useState<Mode>("pixels");
  // Empty until something is typed. Then the fields show the original size.
  const [width, setWidth] = useState<number>();
  const [height, setHeight] = useState<number>();
  const [lead, setLead] = useState<"width" | "height">("width");
  const [locked, setLocked] = useState(true);
  const [percent, setPercent] = useState(50);
  const [ready, setReady] = useState<(typeof readySizes)[number]>(readySizes[0]);
  const [fit, setFit] = useState<Fit>("cover");
  const [color, setColor] = useState("#ffffff");
  const [format, setFormat] = useState<PictureJob["format"]>("same");
  const [quality, setQuality] = useState<Quality>("best");

  const makeJob = useCallback<MakeJob>(() => {
    const border = parseColor(color) * 256 + 255;
    let size: SizeRule | undefined;
    if (mode === "percent") size = { by: "percent", value: percent };
    else if (mode === "ready") size = { by: "box", width: ready.width, height: ready.height, fit, color: border };
    else if (locked) {
      const value = lead === "width" ? width : height;
      if (value) size = { by: lead, value };
    } else if (width && height) size = { by: "box", width, height, fit, color: border };
    return { size, format, goal: { kind: "look", value: looks[quality] } };
  }, [mode, percent, ready, fit, color, locked, lead, width, height, format, quality]);
  const pictures = usePictures(makeJob, 250);
  const { items, current, add } = pictures;
  const intake = useIntake({ onFiles: add });

  if (!current) {
    return <Start intake={intake} aside={aside} title="Drop your pictures here" button="Choose pictures" hint="JPG, PNG, WebP, HEIC and AVIF. Resize one or many at once." />;
  }

  const { result } = current;
  const source = result?.source;
  const shape = source ? source.width / source.height : 1;
  // What the fields show: typed numbers first, and the matching side worked out.
  const shownWidth = locked && lead === "height" && height ? Math.round(height * shape) : (width ?? source?.width ?? 1);
  const shownHeight = locked && lead === "width" && width ? Math.round(width / shape) : (height ?? source?.height ?? 1);
  const boxed = mode === "ready" || (mode === "pixels" && !locked);
  const enlarged = source && result.width * result.height > source.width * source.height * 1.05;
  const done = items.filter((item) => item.result);

  function changeWidth(value: number) {
    setWidth(value);
    setLead("width");
    if (!locked && !height) setHeight(shownHeight);
  }
  function changeHeight(value: number) {
    setHeight(value);
    setLead("height");
    if (!locked && !width) setWidth(shownWidth);
  }

  return (
    <Bench
      pictures={pictures}
      intake={intake}
      nameOf={(item) => resultName(item, item.result ? `-${item.result.width}x${item.result.height}` : "")}
      zipName="resized-pictures.zip"
      stage={
        <Compare
          key={current.id}
          after={result?.url ?? current.url}
          beforeLabel=""
          afterLabel={result ? `${result.width} × ${result.height}` : ""}
          width={result?.width ?? 0}
          height={result?.height ?? 0}
          transparent={source?.transparent}
          busy={current.state === "working"}
        />
      }
      list={<PictureList pictures={pictures} nameOf={(item) => resultName(item)} />}
      settings={
        <>
          <Setting title="New size">
            <Segmented
              label="New size"
              value={mode}
              onChange={setMode}
              options={[
                { value: "pixels", label: "Pixels" },
                { value: "percent", label: "Percent" },
                { value: "ready", label: "Ready sizes" },
              ]}
            />
            <div className="mt-4">
              {mode === "pixels" && (
                <>
                  <div className="flex items-end gap-2">
                    <NumberField label="Width" value={shownWidth} onChange={changeWidth} max={MAX} unit="px" className="flex-1" />
                    <button
                      type="button"
                      aria-pressed={locked}
                      aria-label="Keep the shape"
                      title={locked ? "The shape stays the same" : "Width and height are free"}
                      onClick={() => {
                        setWidth(shownWidth);
                        setHeight(shownHeight);
                        setLocked(!locked);
                      }}
                      className={cn("grid size-11 shrink-0 place-items-center rounded-control transition-colors duration-120", locked ? "bg-brand-soft text-brand-text" : "text-tertiary hover:bg-accent")}
                    >
                      {locked ? <Link2 className="size-5" strokeWidth={1.75} /> : <Link2Off className="size-5" strokeWidth={1.75} />}
                    </button>
                    <NumberField label="Height" value={shownHeight} onChange={changeHeight} max={MAX} unit="px" className="flex-1" />
                  </div>
                  {locked && items.length > 1 && <p className="mt-2 text-sm text-tertiary">Every picture gets this {lead} and keeps its own shape.</p>}
                </>
              )}
              {mode === "percent" && <Range label="Scale" value={percent} onChange={setPercent} min={5} max={200} step={5} format={(value) => `${value}%`} />}
              {mode === "ready" && (
                <div role="group" aria-label="Ready sizes" className="grid grid-cols-2 gap-2">
                  {readySizes.map((size) => (
                    <button
                      key={size.name}
                      type="button"
                      aria-pressed={size === ready}
                      onClick={() => setReady(size)}
                      className={cn(
                        "flex items-center gap-2.5 rounded-control border p-2.5 text-left transition-colors duration-120",
                        size === ready ? "border-brand-line bg-brand-tint" : "border-border hover:border-brand-line",
                      )}
                    >
                      <span className="grid size-7 shrink-0 place-items-center">
                        <span
                          aria-hidden
                          className={cn("block rounded-[2px] border-[1.5px]", size === ready ? "border-brand bg-brand-soft" : "border-tertiary")}
                          style={{ aspectRatio: `${size.width} / ${size.height}`, [size.width >= size.height ? "width" : "height"]: "100%" }}
                        />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm leading-4.5 font-medium">{size.name}</span>
                        <span className="block text-xs text-tertiary">
                          {size.width} × {size.height}
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
            {enlarged && (
              <p className="mt-3 rounded-control bg-warning-soft px-3.5 py-3 text-sm text-warning">
                This is larger than the original, so it gets softer. The{" "}
                <Link href="/tools/image/image-upscaler/" className="font-medium underline underline-offset-2">
                  Image Upscaler
                </Link>{" "}
                keeps it sharp.
              </p>
            )}
          </Setting>
          {boxed && (
            <Setting title="When the shape is different">
              <ChoiceList
                label="When the shape is different"
                value={fit}
                onChange={setFit}
                choices={[
                  { value: "cover", label: "Fill", note: "Cuts what does not fit." },
                  { value: "contain", label: "Show everything", note: "Adds a border around it." },
                  { value: "stretch", label: "Stretch", note: "Bends the picture into shape." },
                ]}
              />
            </Setting>
          )}
          {boxed && fit === "contain" && <BackgroundSetting title="Border color" value={color} onChange={setColor} />}
          <FormatSetting value={format} onChange={setFormat} />
          <QualitySetting value={quality} onChange={setQuality} />
        </>
      }
      summary={
        done.length > 0 && (
          <SizeMeter before={done.reduce((sum, item) => sum + item.file.size, 0)} after={done.reduce((sum, item) => sum + item.result!.blob.size, 0)} />
        )
      }
    />
  );
}

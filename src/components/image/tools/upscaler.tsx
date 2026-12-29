"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { Bench } from "@/components/image/bench";
import { Compare } from "@/components/image/compare";
import { Start, useIntake } from "@/components/image/drop-area";
import { Range, Segmented, Setting } from "@/components/image/fields";
import { PictureList } from "@/components/image/picture-list";
import type { MakeJob, PictureItem, Preparation } from "@/components/image/picture-store";
import { finest, FormatSetting } from "@/components/image/settings";
import { resultName, usePictures } from "@/components/image/use-pictures";
import { formatBytes } from "@/lib/format";
import { runTask } from "@/lib/image/pool";
import type { PictureJob } from "@/lib/image/types";
import { prepareUpscale, upscale } from "@/lib/image/upscale";
import { fileExtension } from "@/lib/search";

const nameOf = (item: PictureItem) => resultName(item, "-large");

export function Upscaler({ aside }: { aside: React.ReactNode }) {
  const [scale, setScale] = useState<"2" | "4">("2");
  const [detail, setDetail] = useState(80);
  const [format, setFormat] = useState<PictureJob["format"]>("same");

  const preparation = useMemo<Preparation>(
    () => ({
      key: scale,
      run: async (file, { report, show, needsPreview, signal }) => {
        report({ text: "Opening" });
        const read = await runTask({ kind: "read", file, previewSide: needsPreview ? 1600 : undefined }, signal);
        if (read.preview) show(read.preview);
        const started = performance.now();
        report({ text: "Enlarging", share: 0 });
        return upscale(
          read.raw,
          scale === "4" ? 4 : 2,
          (share) => {
            const left = Math.ceil(((performance.now() - started) / 1000 / share) * (1 - share));
            report({ text: left > 2 ? `Enlarging, about ${left} s left` : "Enlarging", share });
          },
          signal,
        );
      },
    }),
    [scale],
  );
  const makeJob = useCallback<MakeJob>(
    ({ file }) => {
      // The pixels no longer know what kind of file they came from.
      const own = { png: "png", webp: "webp" }[fileExtension(file.name)] as PictureJob["format"] | undefined;
      const target = format === "same" ? (own ?? "same") : format;
      return { blend: detail / 100, format: target, goal: finest(file, target) };
    },
    [detail, format],
  );
  const pictures = usePictures(makeJob, 250, preparation);
  const { items, current, add } = pictures;
  const intake = useIntake({ onFiles: add });
  useEffect(prepareUpscale, []);

  if (!current) {
    return <Start intake={intake} aside={aside} title="Drop your pictures here" button="Choose pictures" hint="JPG, PNG, WebP, HEIC and AVIF. Works best on small or blurry pictures." />;
  }

  const { result, progress } = current;
  return (
    <Bench
      pictures={pictures}
      intake={intake}
      nameOf={nameOf}
      zipName="large-pictures.zip"
      stage={
        <Compare
          key={current.id}
          before={current.url}
          after={result?.url}
          beforeLabel="Before"
          afterLabel="After"
          width={result?.width ?? 0}
          height={result?.height ?? 0}
          transparent={result?.source.transparent}
          busy={current.state === "working"}
          progress={progress}
          startZoom="1"
        />
      }
      list={items.length > 1 && <PictureList pictures={pictures} nameOf={nameOf} />}
      settings={
        <>
          <Setting title="New size">
            <Segmented
              label="New size"
              value={scale}
              onChange={setScale}
              options={[
                { value: "2", label: "2 times" },
                { value: "4", label: "4 times" },
              ]}
            />
          </Setting>
          <Setting title="Look">
            <Range label="Added detail" value={detail} onChange={setDetail} min={0} max={100} step={5} format={(value) => `${value}%`} />
            <div aria-hidden className="mt-1 flex justify-between text-sm text-tertiary">
              <span>Natural</span>
              <span>Crisp</span>
            </div>
          </Setting>
          <FormatSetting value={format} onChange={setFormat} />
        </>
      }
      summary={
        result && (
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-h4 font-semibold tabular-nums">
              {result.width} × {result.height}
            </p>
            <p className="text-sm text-muted-foreground tabular-nums">{formatBytes(result.blob.size)}</p>
          </div>
        )
      }
    />
  );
}

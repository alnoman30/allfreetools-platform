"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Brush } from "lucide-react";

import { Bench } from "@/components/image/bench";
import { Compare } from "@/components/image/compare";
import { Start, useIntake } from "@/components/image/drop-area";
import { ColorField, parseColor, Segmented, Setting, ToggleRow } from "@/components/image/fields";
import { PictureList } from "@/components/image/picture-list";
import type { MakeJob, PictureItem, Preparation } from "@/components/image/picture-store";
import { Retoucher } from "@/components/image/retoucher";
import { looks, plainColors } from "@/components/image/settings";
import { resultName, usePictures } from "@/components/image/use-pictures";
import { Button } from "@/components/ui/button";
import { formatBytes } from "@/lib/format";
import { removeBackground } from "@/lib/image/cutout";
import type { OutputFormat } from "@/lib/image/types";

const nameOf = (item: PictureItem) => resultName(item, "-cutout");
const papers = [{ value: "transparent", name: "See-through" }, ...plainColors];

const preparation: Preparation = {
  key: "cutout",
  run: (file, { report, show, needsPreview, signal }) =>
    removeBackground(
      file,
      needsPreview ? 1600 : undefined,
      (now) => {
        if (now.step === "download") report(now.share < 1 ? { text: "Getting the tool ready", share: now.share } : { text: "Opening" });
        else report({ text: now.step === "start" ? "Starting" : "Finding the subject" });
      },
      (read) => read.preview && show(read.preview),
      signal,
    ),
};

export function BackgroundRemover({ aside }: { aside: React.ReactNode }) {
  const [paper, setPaper] = useState("transparent");
  const [format, setFormat] = useState<OutputFormat>("png");
  const [trim, setTrim] = useState(false);
  const clear = paper === "transparent";
  /** Strokes painted by hand, by picture. */
  const [strokes] = useState(() => new Map<number, Float32Array>());
  const [fixing, setFixing] = useState<number>();
  const fixButton = useRef<HTMLButtonElement>(null);
  const wasFixing = useRef(false);

  const makeJob = useCallback<MakeJob>(
    ({ id }) => ({
      strokes: strokes.get(id),
      trim,
      fill: clear ? undefined : parseColor(paper),
      format,
      goal: format === "png" ? { kind: "exact" } : { kind: "look", value: looks.best },
    }),
    [strokes, trim, clear, paper, format],
  );
  const pictures = usePictures(makeJob, undefined, preparation);
  const { items, current, add } = pictures;
  const intake = useIntake({ onFiles: add });
  const formats = useMemo(
    () => [{ value: "png", label: "PNG" } as const, { value: "webp", label: "WebP" } as const, ...(clear ? [] : [{ value: "jpeg", label: "JPG" } as const])],
    [clear],
  );

  // Back to the button that opened the brushes.
  useEffect(() => {
    if (wasFixing.current && fixing === undefined) fixButton.current?.focus({ preventScroll: true });
    wasFixing.current = fixing !== undefined;
  }, [fixing]);

  if (!current) {
    return (
      <Start
        intake={intake}
        aside={aside}
        title="Drop your photos here"
        button="Choose photos"
        hint="People, animals, products and cars work well. The first time, this tool downloads about 50 MB."
      />
    );
  }

  if (fixing === current.id) {
    return (
      <Retoucher
        raw={pictures.raw(current.id)}
        strokes={strokes.get(current.id)}
        paper={paper}
        onCancel={() => setFixing(undefined)}
        onDone={(painted) => {
          strokes.set(current.id, painted);
          pictures.refresh(current.id);
          setFixing(undefined);
        }}
      />
    );
  }

  const { result, progress } = current;
  const trimmed = Boolean(result && (result.width !== result.source.width || result.height !== result.source.height));
  return (
    <Bench
      pictures={pictures}
      intake={intake}
      nameOf={nameOf}
      zipName="cutouts.zip"
      stage={
        <Compare
          key={current.id}
          // Once the borders are cut off, the two no longer lie on top of each other.
          before={trimmed ? undefined : current.url}
          after={result?.url}
          beforeLabel="Before"
          afterLabel="After"
          width={result?.width ?? 0}
          height={result?.height ?? 0}
          transparent
          busy={current.state === "working"}
          progress={progress}
        />
      }
      list={items.length > 1 && <PictureList pictures={pictures} nameOf={nameOf} />}
      settings={
        <>
          <Setting title="Something cut wrong?">
            <Button ref={fixButton} variant="outline" className="w-full" disabled={!result || Boolean(progress)} onClick={() => setFixing(current.id)}>
              <Brush strokeWidth={1.75} />
              Fix by hand
            </Button>
          </Setting>
          <Setting title="New background">
            <ColorField
              label="New background"
              value={paper}
              onChange={(value) => {
                setPaper(value);
                if (value === "transparent" && format === "jpeg") setFormat("png");
              }}
              colors={papers}
            />
          </Setting>
          <Setting title="Size">
            <ToggleRow label="Trim the empty space" note="Cuts the picture down to the subject." checked={trim} onChange={setTrim} />
          </Setting>
          <Setting title="Save as">
            <Segmented label="Save as" value={format} onChange={setFormat} options={formats} />
          </Setting>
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

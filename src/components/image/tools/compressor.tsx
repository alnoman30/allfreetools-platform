"use client";

import { useCallback, useState } from "react";

import { Bench } from "@/components/image/bench";
import { Compare } from "@/components/image/compare";
import { Start, useIntake } from "@/components/image/drop-area";
import { ChoiceList, NumberField, Setting, ToggleRow } from "@/components/image/fields";
import { PictureList } from "@/components/image/picture-list";
import type { MakeJob, PictureItem } from "@/components/image/picture-store";
import { FormatSetting, looks } from "@/components/image/settings";
import { SizeMeter } from "@/components/image/size-meter";
import { resultName, usePictures } from "@/components/image/use-pictures";
import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/native-select";
import type { PictureJob } from "@/lib/image/types";

type Level = "best" | "balanced" | "small" | "exact";

const sides = [3840, 2560, 1920, 1280, 800];

const nameOf = (item: PictureItem) => resultName(item, "-small");

export function Compressor({ aside }: { aside: React.ReactNode }) {
  const [level, setLevel] = useState<Level>("balanced");
  const [kilobytes, setKilobytes] = useState(200);
  const [format, setFormat] = useState<PictureJob["format"]>("same");
  const [side, setSide] = useState(0);
  const [keepExif, setKeepExif] = useState(false);

  const makeJob = useCallback<MakeJob>(
    () => ({
      size: side ? { by: "longest", value: side } : undefined,
      format,
      goal: level === "exact" ? { kind: "bytes", value: kilobytes * 1000 } : { kind: "look", value: looks[level] },
      keepExif,
    }),
    [level, kilobytes, format, side, keepExif],
  );
  const pictures = usePictures(makeJob, level === "exact" ? 500 : 120);
  const { items, current, add } = pictures;
  const intake = useIntake({ onFiles: add });

  if (!current) {
    return <Start intake={intake} aside={aside} title="Drop your pictures here" button="Choose pictures" hint="JPG, PNG, WebP, HEIC and AVIF. As many as you like." />;
  }

  const { result } = current;
  const done = items.filter((item) => item.result);
  const before = done.reduce((sum, item) => sum + item.file.size, 0);
  const after = done.reduce((sum, item) => sum + item.result!.blob.size, 0);
  const photos = format === "same" && items.some(({ result: r }) => r?.format === "png" && !r.source.graphic && !r.source.transparent);

  return (
    <Bench
      pictures={pictures}
      intake={intake}
      nameOf={nameOf}
      zipName="small-pictures.zip"
      stage={
        <Compare
          key={current.id}
          before={current.url}
          after={result?.url}
          beforeLabel="Original"
          afterLabel="New"
          width={result?.width ?? 0}
          height={result?.height ?? 0}
          transparent={result?.source.transparent}
          busy={current.state === "working"}
        />
      }
      list={<PictureList pictures={pictures} nameOf={nameOf} />}
      settings={
        <>
          <Setting title="How small?">
            <ChoiceList
              label="How small?"
              value={level}
              onChange={setLevel}
              choices={[
                { value: "best", label: "Best look", note: "Even up close you should not see a difference." },
                { value: "balanced", label: "Balanced", note: "Much smaller, and still looks right." },
                { value: "small", label: "Smallest", note: "For email and slow connections." },
                {
                  value: "exact",
                  label: "Stay under a size",
                  note: "For forms and sites with a limit.",
                  detail: <NumberField label="Largest file size" hideLabel value={kilobytes} onChange={setKilobytes} min={5} max={50_000} unit="KB each" />,
                },
              ]}
            />
          </Setting>
          <FormatSetting value={format} onChange={setFormat}>
            {photos && (
              <div className="mt-3 rounded-control bg-warning-soft px-3.5 py-3 text-sm text-warning">
                <p>{items.length > 1 ? "Some of these PNG files are photos." : "This PNG is a photo."} As JPG they get far smaller.</p>
                <Button variant="outline" size="sm" className="mt-2" onClick={() => setFormat("jpeg")}>
                  Save as JPG
                </Button>
              </div>
            )}
          </FormatSetting>
          <Setting title="Longest side">
            <NativeSelect aria-label="Longest side" value={side} onChange={(event) => setSide(Number(event.target.value))}>
              <option value={0}>Keep as it is</option>
              {sides.map((value) => (
                <option key={value} value={value}>
                  At most {value} pixels
                </option>
              ))}
            </NativeSelect>
          </Setting>
          <Setting title="Hidden data">
            <ToggleRow label="Keep date, camera and location" note={keepExif ? undefined : "Removed, so nobody sees where a photo was taken."} checked={keepExif} onChange={setKeepExif} />
          </Setting>
        </>
      }
      summary={done.length > 0 && <SizeMeter before={before} after={after} />}
    />
  );
}

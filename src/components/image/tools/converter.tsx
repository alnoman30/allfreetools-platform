"use client";

import { useCallback, useState } from "react";

import { Bench } from "@/components/image/bench";
import { Compare } from "@/components/image/compare";
import { PICTURE_TYPES, Start, useIntake } from "@/components/image/drop-area";
import { parseColor, Setting, ToggleRow } from "@/components/image/fields";
import { PictureList } from "@/components/image/picture-list";
import type { MakeJob } from "@/components/image/picture-store";
import { BackgroundSetting, looks, QualitySetting, type Quality } from "@/components/image/settings";
import { SizeMeter } from "@/components/image/size-meter";
import { resultName, usePictures } from "@/components/image/use-pictures";

interface ConverterProps {
  aside: React.ReactNode;
  /** The type in the tool's name. Other pictures work too. */
  from: "PNG" | "JPG" | "WebP" | "HEIC";
  to: "jpeg" | "png";
}

/** PNG to JPG, JPG to PNG, WebP to PNG and HEIC to JPG are the same tool with other words. */
export function Converter({ aside, from, to }: ConverterProps) {
  const [quality, setQuality] = useState<Quality>("best");
  const [background, setBackground] = useState("#ffffff");
  const [fewer, setFewer] = useState(false);
  const [keepExif, setKeepExif] = useState(false);
  const target = to === "jpeg" ? "JPG" : "PNG";

  const makeJob = useCallback<MakeJob>(
    () => ({
      format: to,
      goal: to === "png" ? (fewer ? { kind: "look", value: 60 } : { kind: "exact" }) : { kind: "look", value: looks[quality] },
      background: parseColor(background),
      keepExif,
    }),
    [to, quality, background, fewer, keepExif],
  );
  const pictures = usePictures(makeJob);
  const { items, current, add } = pictures;
  const own = to === "jpeg" ? ["jpg", "jpeg"] : ["png"];
  const intake = useIntake({
    types: PICTURE_TYPES.filter((type) => !own.includes(type)),
    refusal: `Choose ${from} files. Other pictures work too, as long as they are not ${target} already.`,
    onFiles: add,
  });

  if (!current) {
    return (
      <Start
        intake={intake}
        aside={aside}
        title={`Drop your ${from} files here`}
        button={`Choose ${from} files`}
        hint={`They become ${target} right away. As many as you like.`}
      />
    );
  }

  const { result } = current;
  const done = items.filter((item) => item.result);
  const before = done.reduce((sum, item) => sum + item.file.size, 0);
  const after = done.reduce((sum, item) => sum + item.result!.blob.size, 0);
  const transparent = done.some((item) => item.result!.source.transparent);

  return (
    <Bench
      pictures={pictures}
      intake={intake}
      nameOf={(item) => resultName(item)}
      zipName={`${target.toLowerCase()}-pictures.zip`}
      stage={
        <Compare
          key={current.id}
          before={current.url}
          after={result?.url}
          beforeLabel={current.file.name.split(".").pop()?.toUpperCase() ?? from}
          afterLabel={target}
          width={result?.width ?? 0}
          height={result?.height ?? 0}
          transparent={result?.source.transparent}
          busy={current.state === "working"}
        />
      }
      list={<PictureList pictures={pictures} nameOf={(item) => resultName(item)} />}
      settings={
        <>
          {to === "jpeg" ? (
            <QualitySetting value={quality} onChange={setQuality} />
          ) : (
            <Setting title="File size">
              <ToggleRow
                label="Make the PNG smaller"
                note={fewer ? "Uses up to 256 colors when that looks right." : "Off: every pixel stays exactly the same."}
                checked={fewer}
                onChange={setFewer}
              />
            </Setting>
          )}
          {to === "jpeg" && transparent && <BackgroundSetting title="Color behind see-through parts" value={background} onChange={setBackground} />}
          <Setting title="Hidden data">
            <ToggleRow label="Keep date, camera and location" note={keepExif ? undefined : "Removed, so nobody sees where a photo was taken."} checked={keepExif} onChange={setKeepExif} />
          </Setting>
        </>
      }
      summary={
        done.length > 0 && (
          <>
            <SizeMeter before={before} after={after} />
            {to === "jpeg" && from === "HEIC" && after > before && <p className="mt-2 text-sm text-tertiary">JPG needs more room than HEIC for the same quality. Balanced gives a smaller file.</p>}
            {to === "png" && after > before && !fewer && <p className="mt-2 text-sm text-tertiary">PNG keeps every pixel, so photos take more room.</p>}
          </>
        )
      }
    />
  );
}

export const PngToJpg = ({ aside }: { aside: React.ReactNode }) => <Converter aside={aside} from="PNG" to="jpeg" />;
export const JpgToPng = ({ aside }: { aside: React.ReactNode }) => <Converter aside={aside} from="JPG" to="png" />;
export const WebpToPng = ({ aside }: { aside: React.ReactNode }) => <Converter aside={aside} from="WebP" to="png" />;
export const HeicToJpg = ({ aside }: { aside: React.ReactNode }) => <Converter aside={aside} from="HEIC" to="jpeg" />;

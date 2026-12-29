"use client";
/* eslint-disable @next/next/no-img-element -- this is a picture in memory, not on a server */

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ImagePlus } from "lucide-react";

import { Bench } from "@/components/image/bench";
import { Start, useIntake } from "@/components/image/drop-area";
import { ColorField, Range, Segmented, Setting } from "@/components/image/fields";
import { PictureList } from "@/components/image/picture-list";
import type { MakeJob, PictureItem } from "@/components/image/picture-store";
import { finest, FormatSetting } from "@/components/image/settings";
import { resultName, usePictures } from "@/components/image/use-pictures";
import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/native-select";
import { runTask } from "@/lib/image/pool";
import type { PictureJob } from "@/lib/image/types";
import { drawMark, markOverlay, type Mark } from "@/lib/image/watermark";
import { cn } from "@/lib/utils";

const fonts = [
  { name: "Clean", value: "Archivo, Arial, sans-serif" },
  { name: "Classic", value: "Georgia, 'Times New Roman', serif" },
  { name: "Typewriter", value: "'Courier New', Courier, monospace" },
  { name: "Heavy", value: "Impact, 'Arial Black', sans-serif" },
];

const markColors = [
  { value: "#ffffff", name: "White" },
  { value: "#000000", name: "Black" },
  { value: "#ffc247", name: "Amber" },
  { value: "#e5484d", name: "Red" },
];

const places = ["Top left", "Top", "Top right", "Left", "Middle", "Right", "Bottom left", "Bottom", "Bottom right"];

const nameOf = (item: PictureItem) => resultName(item, "-watermarked");

export function Watermarker({ aside }: { aside: React.ReactNode }) {
  const [kind, setKind] = useState<Mark["kind"]>("text");
  const [text, setText] = useState("© Your name");
  const [font, setFont] = useState(0);
  const [bold, setBold] = useState(true);
  const [color, setColor] = useState("#ffffff");
  const [logo, setLogo] = useState<{ bitmap: ImageBitmap; name: string }>();
  const [size, setSize] = useState(30);
  const [opacity, setOpacity] = useState(60);
  const [angle, setAngle] = useState(0);
  const [place, setPlace] = useState<Mark["place"]>(8);
  const [format, setFormat] = useState<PictureJob["format"]>("same");
  const logoInput = useRef<HTMLInputElement>(null);

  // The page font has a made-up name, so ask the page for it.
  const [clean, setClean] = useState(fonts[0].value);
  useEffect(() => {
    const own = getComputedStyle(document.documentElement).getPropertyValue("--font-archivo").trim();
    if (own) setClean(own); // eslint-disable-line react-hooks/set-state-in-effect -- only known in the browser
  }, []);

  const mark = useMemo<Mark>(
    () => ({ kind, text, font: font ? fonts[font].value : clean, bold, color, logo: logo?.bitmap, size, opacity, angle, place }),
    [kind, text, font, clean, bold, color, logo, size, opacity, angle, place],
  );

  const sizes = useRef(new Map<File, { width: number; height: number }>());
  const makeJob = useCallback<MakeJob>(
    async (item) => {
      let full = sizes.current.get(item.file);
      if (!full) {
        full = await runTask({ kind: "inspect", file: item.file });
        sizes.current.set(item.file, full);
      }
      return { overlay: markOverlay(mark, full.width, full.height), format, goal: finest(item.file, format) };
    },
    [mark, format],
  );
  const pictures = usePictures(makeJob, 600);
  const { items, current, add } = pictures;
  const intake = useIntake({ onFiles: add });

  if (!current) {
    return <Start intake={intake} aside={aside} title="Drop your pictures here" button="Choose pictures" hint="JPG, PNG, WebP, HEIC and AVIF. One mark for all of them." />;
  }

  return (
    <Bench
      pictures={pictures}
      intake={intake}
      nameOf={nameOf}
      zipName="watermarked-pictures.zip"
      stage={<MarkStage key={current.id} url={current.url} mark={mark} />}
      list={items.length > 1 && <PictureList pictures={pictures} nameOf={nameOf} />}
      settings={
        <>
          <Setting title="Watermark">
            <Segmented
              label="Watermark"
              value={kind}
              onChange={setKind}
              options={[
                { value: "text", label: "Text" },
                { value: "logo", label: "Logo" },
              ]}
            />
            {kind === "text" ? (
              <div className="mt-4 grid gap-4">
                <textarea
                  aria-label="Watermark text"
                  rows={2}
                  value={text}
                  onChange={(event) => setText(event.target.value)}
                  className="w-full resize-none rounded-control border border-input bg-background px-3 py-2.5"
                />
                <div className="flex gap-2">
                  <NativeSelect aria-label="Font" value={font} onChange={(event) => setFont(Number(event.target.value))} className="flex-1">
                    {fonts.map((option, index) => (
                      <option key={option.name} value={index}>
                        {option.name}
                      </option>
                    ))}
                  </NativeSelect>
                  <button
                    type="button"
                    aria-pressed={bold}
                    aria-label="Bold"
                    title="Bold"
                    onClick={() => setBold(!bold)}
                    className={cn("size-11 rounded-control border font-bold", bold ? "border-brand-line bg-brand-tint text-brand-text" : "border-input hover:border-brand-line")}
                  >
                    B
                  </button>
                </div>
                <ColorField label="Text color" value={color} onChange={setColor} colors={markColors} />
              </div>
            ) : (
              <div className="mt-4">
                <Button variant="outline" className="w-full min-w-0" onClick={() => logoInput.current?.click()}>
                  <ImagePlus strokeWidth={1.75} />
                  <span className="truncate">{logo ? logo.name : "Choose your logo"}</span>
                </Button>
                <p className="mt-2 text-sm text-tertiary">A PNG or SVG with a see-through background looks best.</p>
                <input
                  ref={logoInput}
                  type="file"
                  hidden
                  accept="image/png,image/svg+xml,image/webp,image/jpeg"
                  onChange={async (event) => {
                    const file = event.target.files?.[0];
                    event.target.value = "";
                    const bitmap = file && (await openLogo(file).catch(() => undefined));
                    if (file && bitmap) setLogo({ bitmap, name: file.name });
                  }}
                />
              </div>
            )}
          </Setting>
          <Setting title="Place">
            <div className="flex gap-4">
              <div role="group" aria-label="Place" className="grid aspect-[4/3] w-30 shrink-0 grid-cols-3 gap-1 rounded-control bg-muted p-1.5">
                {places.map((name, index) => (
                  <button
                    key={name}
                    type="button"
                    aria-label={name}
                    title={name}
                    aria-pressed={place === index}
                    onClick={() => {
                      setPlace(index);
                      if (place === "all") setAngle(0);
                    }}
                    className={cn("rounded-[3px] transition-colors duration-120", place === index ? "bg-brand" : "bg-background hover:bg-brand-soft")}
                  />
                ))}
              </div>
              <Button
                variant="outline"
                aria-pressed={place === "all"}
                onClick={() => {
                  setPlace("all");
                  if (place !== "all") {
                    setAngle(-30);
                    setSize(Math.min(size, 24));
                  }
                }}
                className={cn("h-auto flex-1 px-3 text-sm whitespace-normal", place === "all" && "border-brand-line bg-brand-tint text-brand-text")}
              >
                Repeat over the whole picture
              </Button>
            </div>
          </Setting>
          <Setting title="Look">
            <div className="grid gap-3">
              <Range label="Size" value={size} onChange={setSize} min={5} max={100} format={(value) => `${value}%`} />
              <Range label="Strength" value={opacity} onChange={setOpacity} min={5} max={100} step={5} format={(value) => `${value}%`} />
              <Range label="Angle" value={angle} onChange={setAngle} min={-90} max={90} step={5} format={(value) => `${value}°`} />
            </div>
          </Setting>
          <FormatSetting value={format} onChange={setFormat} />
        </>
      }
    />
  );
}

/** SVG files have no pixels of their own, so they go through an image first. */
async function openLogo(file: File) {
  if (file.type !== "image/svg+xml") return createImageBitmap(file);
  const image = new Image();
  image.src = URL.createObjectURL(file);
  await image.decode();
  const scale = 1200 / Math.max(image.naturalWidth, image.naturalHeight, 1);
  const canvas = new OffscreenCanvas(Math.max(1, Math.round((image.naturalWidth || 1200) * scale)), Math.max(1, Math.round((image.naturalHeight || 1200) * scale)));
  canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
  URL.revokeObjectURL(image.src);
  return createImageBitmap(canvas);
}

/** The picture with the mark drawn on top at once. The file itself follows a moment later. */
function MarkStage({ url, mark }: { url: string; mark: Mark }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [aspect, setAspect] = useState(0);
  const [width, setWidth] = useState(0);

  useLayoutEffect(() => {
    const node = canvas.current;
    if (!node) return;
    const observer = new ResizeObserver(() => setWidth(node.clientWidth));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const node = canvas.current;
    if (!node || !width || !aspect) return;
    const sharp = Math.min(2, devicePixelRatio);
    node.width = Math.round(width * sharp);
    node.height = Math.round((width / aspect) * sharp);
    drawMark(node.getContext("2d")!, mark, node.width, node.height);
  }, [mark, width, aspect]);

  return (
    <div className="@container-size relative grid h-88 place-items-center overflow-hidden bg-muted md:h-[min(58dvh,40rem)]">
      {!aspect && <p className="absolute text-muted-foreground">Opening your picture…</p>}
      <div className="relative" style={{ aspectRatio: aspect || 1, width: `min(100cqw, 100cqh * ${aspect || 1})` }}>
        {url && (
          <img
            src={url}
            alt="Your picture"
            onLoad={({ currentTarget: { naturalWidth, naturalHeight } }) => setAspect(naturalWidth / naturalHeight)}
            className="checkers block size-full"
          />
        )}
        <canvas ref={canvas} aria-hidden className="absolute inset-0 size-full" />
      </div>
    </div>
  );
}

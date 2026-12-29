"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FlipHorizontal2, FlipVertical2, RotateCcw, RotateCw } from "lucide-react";

import { Bench } from "@/components/image/bench";
import { Start, useIntake } from "@/components/image/drop-area";
import { NumberField, Setting } from "@/components/image/fields";
import type { MakeJob, PictureItem } from "@/components/image/picture-store";
import { FormatSetting } from "@/components/image/settings";
import { resultName, usePictures } from "@/components/image/use-pictures";
import { Button } from "@/components/ui/button";
import { formatBytes } from "@/lib/format";
import type { PictureJob, Rect } from "@/lib/image/types";
import { cn } from "@/lib/utils";

const shapes = [
  { name: "Free", ratio: 0 },
  { name: "Original", ratio: -1 },
  { name: "1:1", ratio: 1 },
  { name: "4:5", ratio: 4 / 5 },
  { name: "3:2", ratio: 3 / 2 },
  { name: "4:3", ratio: 4 / 3 },
  { name: "16:9", ratio: 16 / 9 },
  { name: "9:16", ratio: 9 / 16 },
] as const;

const nameOf = (item: PictureItem) => resultName(item, "-cropped");
const whole: Rect = { x: 0, y: 0, width: 1, height: 1 };

export function Cropper({ aside }: { aside: React.ReactNode }) {
  /** In parts of the turned picture, 0 to 1, so it does not depend on the screen. */
  const [box, setBox] = useState<Rect>(whole);
  const [turns, setTurns] = useState<number[]>([]);
  const [shape, setShape] = useState<number>(0);
  const [format, setFormat] = useState<PictureJob["format"]>("same");
  const [size, setSize] = useState<{ id: number; width: number; height: number }>();
  const full = size && turns.filter((turn) => turn === 6 || turn === 8).length % 2 ? { width: size.height, height: size.width } : size;

  const makeJob = useCallback<MakeJob>(() => {
    const crop = full && (box.width < 1 || box.height < 1) ? toPixels(box, full) : undefined;
    return { turns, crop, format, goal: { kind: "exact" } };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the size never changes on its own
  }, [box, turns, format, full?.width, full?.height]);
  const pictures = usePictures(makeJob, 350);
  const { current, add, clear } = pictures;
  const intake = useIntake({
    multiple: false,
    onFiles: (files) => {
      clear();
      setBox(whole);
      setTurns([]);
      setSize(undefined);
      add(files);
    },
  });

  // The first result tells the true size of the picture.
  const source = current?.result?.source;
  if (current && source && size?.id !== current.id) setSize({ id: current.id, width: source.width, height: source.height });

  if (!current) {
    return <Start intake={intake} aside={aside} title="Drop a picture here" button="Choose a picture" hint="JPG, PNG, WebP, HEIC and AVIF." />;
  }

  const pixels = full ? toPixels(box, full) : undefined;
  const ratio = shape === -1 && full ? full.width / full.height : shape;

  function pickShape(next: number) {
    setShape(next);
    if (!full || next === 0) return;
    const wanted = (next === -1 ? full.width / full.height : next) / (full.width / full.height);
    // The largest box of this shape, around the middle of the old one.
    const width = Math.min(1, wanted);
    const height = Math.min(1, 1 / wanted);
    const [cx, cy] = [box.x + box.width / 2, box.y + box.height / 2];
    setBox({ x: clamp(cx - width / 2, 0, 1 - width), y: clamp(cy - height / 2, 0, 1 - height), width, height });
  }

  function turn(orientation: number) {
    setTurns([...turns, orientation]);
    const { x, y, width, height } = box;
    if (orientation === 6) setBox({ x: 1 - y - height, y: x, width: height, height: width });
    if (orientation === 8) setBox({ x: y, y: 1 - x - width, width: height, height: width });
    if (orientation === 2) setBox({ ...box, x: 1 - x - width });
    if (orientation === 4) setBox({ ...box, y: 1 - y - height });
    if (shape > 0 && (orientation === 6 || orientation === 8)) setShape(shapes.find(({ ratio: r }) => Math.abs(r - 1 / shape) < 0.001)?.ratio ?? 0);
  }

  function setPixels(change: { width?: number; height?: number }) {
    if (!full || !pixels) return;
    let width = change.width ?? pixels.width;
    let height = change.height ?? pixels.height;
    if (ratio > 0) {
      if (change.width) height = Math.round(width / ratio);
      else width = Math.round(height * ratio);
    }
    width = Math.min(width, full.width);
    height = Math.min(height, full.height);
    setBox({
      x: clamp(box.x, 0, 1 - width / full.width),
      y: clamp(box.y, 0, 1 - height / full.height),
      width: width / full.width,
      height: height / full.height,
    });
  }

  return (
    <Bench
      pictures={pictures}
      intake={intake}
      nameOf={nameOf}
      zipName=""
      multiple={false}
      stage={<CropStage key={current.id} url={current.url} turns={turns} box={box} onChange={setBox} ratio={ratio} pixels={pixels} />}
      settings={
        <>
          <Setting title="Shape">
            <div role="group" aria-label="Shape" className="grid grid-cols-4 gap-2">
              {shapes.map((option) => (
                <button
                  key={option.name}
                  type="button"
                  aria-pressed={shape === option.ratio}
                  onClick={() => pickShape(option.ratio)}
                  className={cn(
                    "flex h-17 flex-col items-center justify-center gap-1.5 rounded-control border text-xs font-medium transition-colors duration-120",
                    shape === option.ratio ? "border-brand-line bg-brand-tint text-brand-text" : "border-border hover:border-brand-line",
                  )}
                >
                  <span className="grid h-6 w-8 place-items-center">
                    <span
                      aria-hidden
                      className={cn("block rounded-[2px] border-[1.5px] border-current", option.ratio === 0 && "h-5 w-6 border-dashed", option.ratio === -1 && "h-4.5 w-6")}
                      style={option.ratio > 0 ? { aspectRatio: option.ratio, [option.ratio >= 1.33 ? "width" : "height"]: "100%" } : undefined}
                    />
                  </span>
                  {option.name}
                </button>
              ))}
            </div>
          </Setting>
          <Setting title="Exact size">
            <div className="flex gap-3">
              <NumberField label="Width" value={pixels?.width ?? 0} onChange={(width) => setPixels({ width })} max={full?.width ?? 1} unit="px" className="flex-1" />
              <NumberField label="Height" value={pixels?.height ?? 0} onChange={(height) => setPixels({ height })} max={full?.height ?? 1} unit="px" className="flex-1" />
            </div>
          </Setting>
          <Setting title="Turn and mirror">
            <div className="grid grid-cols-4 gap-2">
              <TurnButton label="Turn left" onClick={() => turn(8)} icon={RotateCcw} />
              <TurnButton label="Turn right" onClick={() => turn(6)} icon={RotateCw} />
              <TurnButton label="Mirror" onClick={() => turn(2)} icon={FlipHorizontal2} />
              <TurnButton label="Flip upside down" onClick={() => turn(4)} icon={FlipVertical2} />
            </div>
          </Setting>
          <FormatSetting value={format} onChange={setFormat} />
        </>
      }
      summary={
        current.result && (
          <p className="flex items-baseline justify-between gap-3">
            <span className="text-h3 font-semibold tabular-nums">
              {current.result.width} × {current.result.height}
            </span>
            <span className="text-muted-foreground">{formatBytes(current.result.blob.size)}</span>
          </p>
        )
      }
    />
  );
}

function TurnButton({ label, onClick, icon: Icon }: { label: string; onClick: () => void; icon: typeof RotateCw }) {
  return (
    <Button variant="outline" aria-label={label} title={label} onClick={onClick} className="px-0">
      <Icon strokeWidth={1.75} />
    </Button>
  );
}

const clamp = (value: number, low: number, high: number) => Math.min(Math.max(value, low), Math.max(low, high));

function toPixels(box: Rect, full: { width: number; height: number }): Rect {
  const x = Math.round(box.x * full.width);
  const y = Math.round(box.y * full.height);
  return {
    x: Math.min(x, full.width - 1),
    y: Math.min(y, full.height - 1),
    width: clamp(Math.round(box.width * full.width), 1, full.width - x),
    height: clamp(Math.round(box.height * full.height), 1, full.height - y),
  };
}

/** Which edges each handle moves: -1 left or top, 1 right or bottom. */
const handles = [
  [-1, -1, "nwse-resize"],
  [0, -1, "ns-resize"],
  [1, -1, "nesw-resize"],
  [1, 0, "ew-resize"],
  [1, 1, "nwse-resize"],
  [0, 1, "ns-resize"],
  [-1, 1, "nesw-resize"],
  [-1, 0, "ew-resize"],
] as const;

function CropStage({
  url,
  turns,
  box,
  onChange,
  ratio,
  pixels,
}: {
  url: string;
  turns: readonly number[];
  box: Rect;
  onChange: (box: Rect) => void;
  /** Width by height in pixels, 0 when free. */
  ratio: number;
  pixels?: Rect;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const [picture, setPicture] = useState<HTMLImageElement>();
  const [aspect, setAspect] = useState(0);
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (!url) return;
    const image = new Image();
    image.onload = () => setPicture(image);
    image.src = url;
  }, [url]);

  useEffect(() => {
    if (!picture || !canvas.current) return;
    // Draw the turned picture once, large enough for any screen.
    const scale = Math.min(1, 1800 / Math.max(picture.naturalWidth, picture.naturalHeight));
    let layer = document.createElement("canvas");
    layer.width = Math.round(picture.naturalWidth * scale);
    layer.height = Math.round(picture.naturalHeight * scale);
    layer.getContext("2d")!.drawImage(picture, 0, 0, layer.width, layer.height);
    for (const turn of turns) {
      const next = document.createElement("canvas");
      const sideways = turn === 6 || turn === 8;
      next.width = sideways ? layer.height : layer.width;
      next.height = sideways ? layer.width : layer.height;
      const context = next.getContext("2d")!;
      if (turn === 6) context.setTransform(0, 1, -1, 0, next.width, 0);
      if (turn === 8) context.setTransform(0, -1, 1, 0, 0, next.height);
      if (turn === 2) context.setTransform(-1, 0, 0, 1, next.width, 0);
      if (turn === 4) context.setTransform(1, 0, 0, -1, 0, next.height);
      context.drawImage(layer, 0, 0);
      layer = next;
    }
    canvas.current.width = layer.width;
    canvas.current.height = layer.height;
    canvas.current.getContext("2d")!.drawImage(layer, 0, 0);
    setAspect(layer.width / layer.height);
  }, [picture, turns]);

  function drag(event: React.PointerEvent, dx: number, dy: number) {
    if (event.button !== 0 || !frame.current) return;
    event.preventDefault();
    event.stopPropagation();
    const area = frame.current.getBoundingClientRect();
    const start = { x: event.clientX, y: event.clientY, box };
    // The wanted shape, measured in parts of the picture.
    const part = ratio ? ratio / aspect : 0;
    const target = event.currentTarget as HTMLElement;
    target.setPointerCapture(event.pointerId);
    setActive(true);

    const move = (now: PointerEvent) => {
      const mx = (now.clientX - start.x) / area.width;
      const my = (now.clientY - start.y) / area.height;
      const old = start.box;
      if (!dx && !dy) {
        onChange({ ...old, x: clamp(old.x + mx, 0, 1 - old.width), y: clamp(old.y + my, 0, 1 - old.height) });
        return;
      }
      const small = { w: 12 / area.width, h: 12 / area.height };
      let width = dx ? old.width + mx * dx : old.width;
      let height = dy ? old.height + my * dy : old.height;
      const roomX = dx < 0 ? old.x + old.width : dx > 0 ? 1 - old.x : 1;
      const roomY = dy < 0 ? old.y + old.height : dy > 0 ? 1 - old.y : 1;
      if (part) {
        if (dx && dy) width = Math.max(width, height * part);
        else if (dy) width = height * part;
        width = clamp(width, Math.max(small.w, small.h * part), Math.min(roomX, roomY * part));
        height = width / part;
      } else {
        width = clamp(width, small.w, roomX);
        height = clamp(height, small.h, roomY);
      }
      // The opposite edge stays where it was. A side handle grows around the middle.
      const x = dx < 0 ? old.x + old.width - width : dx > 0 ? old.x : clamp(old.x + (old.width - width) / 2, 0, 1 - width);
      const y = dy < 0 ? old.y + old.height - height : dy > 0 ? old.y : clamp(old.y + (old.height - height) / 2, 0, 1 - height);
      onChange({ x, y, width, height });
    };
    const stop = () => {
      setActive(false);
      target.removeEventListener("pointermove", move);
      target.removeEventListener("pointerup", stop);
      target.removeEventListener("pointercancel", stop);
    };
    target.addEventListener("pointermove", move);
    target.addEventListener("pointerup", stop);
    target.addEventListener("pointercancel", stop);
  }

  const inset = { left: `${box.x * 100}%`, top: `${box.y * 100}%`, width: `${box.width * 100}%`, height: `${box.height * 100}%` };

  return (
    // Room around the picture keeps the corner handles easy to reach.
    <div className="@container-size relative grid h-88 place-items-center bg-muted md:h-[min(58dvh,40rem)]">
      {!aspect && <p className="absolute text-muted-foreground">Opening your picture…</p>}
      <div ref={frame} className="relative touch-none" style={{ aspectRatio: aspect || 1, width: `min(100cqw - 48px, (100cqh - 48px) * ${aspect || 1})`, visibility: aspect ? undefined : "hidden" }}>
        <canvas ref={canvas} className="checkers block size-full" />
        <div className="absolute inset-0 overflow-hidden">
          <div
            role="group"
            tabIndex={0}
            aria-label={`Crop area${pixels ? `, ${pixels.width} by ${pixels.height} pixels` : ""}. Arrow keys move it, Shift and arrow keys change its size.`}
            onPointerDown={(event) => drag(event, 0, 0)}
            onKeyDown={(event) => {
              const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
              if (!step) return;
              event.preventDefault();
              const by = 0.01;
              if (!event.shiftKey) return onChange({ ...box, x: clamp(box.x + step[0] * by, 0, 1 - box.width), y: clamp(box.y + step[1] * by, 0, 1 - box.height) });
              if (ratio) {
                const part = ratio / aspect;
                const width = clamp(box.width + (step[0] || step[1]) * by, 0.02, Math.min(1 - box.x, (1 - box.y) * part));
                return onChange({ ...box, width, height: width / part });
              }
              onChange({ ...box, width: clamp(box.width + step[0] * by, 0.02, 1 - box.x), height: clamp(box.height + step[1] * by, 0.02, 1 - box.y) });
            }}
            className="absolute cursor-move shadow-[0_0_0_9999px_rgb(0_43_42/0.62)] outline-2 outline-background"
            style={inset}
          >
            <div aria-hidden className={cn("pointer-events-none absolute inset-0 transition-opacity duration-120", active ? "opacity-100" : "opacity-40")}>
              <div className="absolute inset-x-0 top-1/3 h-1/3 border-y border-background/70" />
              <div className="absolute inset-y-0 left-1/3 w-1/3 border-x border-background/70" />
            </div>
          </div>
        </div>
        <div className="pointer-events-none absolute" style={inset}>
          {handles.map(([dx, dy, cursor]) => (
            <span
              key={`${dx} ${dy}`}
              onPointerDown={(event) => drag(event, dx, dy)}
              className="pointer-events-auto absolute grid size-8 -translate-1/2 touch-none place-items-center"
              style={{ left: `${(dx + 1) * 50}%`, top: `${(dy + 1) * 50}%`, cursor }}
            >
              <span className={cn("block rounded-[2px] bg-background shadow-[0_0_0_1px_var(--bg-brand)]", dx && dy ? "size-3.5" : dx ? "h-6 w-1.5" : "h-1.5 w-6")} />
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

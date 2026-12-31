"use client";
/* eslint-disable @next/next/no-img-element -- these are pictures in memory, not on a server */

import { useLayoutEffect, useRef, useState } from "react";
import { MoveHorizontal } from "lucide-react";

import { Segmented } from "@/components/image/fields";
import type { Progress } from "@/components/image/picture-store";
import { cn } from "@/lib/utils";

interface CompareProps {
  /** Addresses of the two pictures. Either may still be missing. */
  before?: string;
  after?: string;
  beforeLabel: string;
  afterLabel: string;
  /** Size of the new picture in pixels. The old one is shown at the same size. */
  width: number;
  height: number;
  busy: boolean;
  transparent?: boolean;
  /** Shown over the picture while something slow is going on. */
  progress?: Progress;
  startZoom?: Zoom;
  className?: string;
}

type Zoom = "fit" | "1" | "2";

/** The old picture left of the handle and the new one right of it, with zoom. */
export function Compare({ before, after, beforeLabel, afterLabel, width, height, busy, transparent, progress, startZoom = "fit", className }: CompareProps) {
  const stage = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState({ width: 0, height: 0 });
  const [zoom, setZoom] = useState<Zoom>(startZoom);
  const [split, setSplit] = useState(0.5);
  const [shift, setShift] = useState({ x: 0, y: 0 });
  const [grabbing, setGrabbing] = useState(false);

  useLayoutEffect(() => {
    const node = stage.current;
    if (!node) return;
    const measure = () => setRoom({ width: node.clientWidth, height: node.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const fit = room.width && width ? Math.min(room.width / width, room.height / height, 1) : 0;
  const scale = zoom === "fit" ? fit : Number(zoom);
  const spare = { x: Math.max(0, (width * scale - room.width) / 2), y: Math.max(0, (height * scale - room.height) / 2) };
  const limit = (value: number, by: number) => Math.min(by, Math.max(-by, value));
  const x = limit(shift.x, spare.x);
  const y = limit(shift.y, spare.y);
  const left = (room.width - width * scale) / 2 + x;
  const top = (room.height - height * scale) / 2 + y;
  // The handle travels over the part of the picture that is in view.
  const from = Math.max(0, left);
  const to = Math.min(room.width, left + width * scale);
  const handle = from + (to - from) * split;
  const both = Boolean(before && after);
  const pans = zoom !== "fit" && (spare.x > 0 || spare.y > 0);

  function drag(event: React.PointerEvent, mode: "split" | "pan") {
    if (event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();
    const box = stage.current!.getBoundingClientRect();
    const start = { x: event.clientX - x, y: event.clientY - y };
    const move = (now: { clientX: number; clientY: number }) => {
      if (mode === "split") setSplit(Math.min(1, Math.max(0, (now.clientX - box.left - from) / Math.max(1, to - from))));
      else setShift({ x: limit(now.clientX - start.x, spare.x), y: limit(now.clientY - start.y, spare.y) });
    };
    if (mode === "split") move(event);
    setGrabbing(true);
    const target = event.currentTarget as HTMLElement;
    target.setPointerCapture(event.pointerId);
    const stop = () => {
      setGrabbing(false);
      target.removeEventListener("pointermove", move);
      target.removeEventListener("pointerup", stop);
      target.removeEventListener("pointercancel", stop);
    };
    target.addEventListener("pointermove", move);
    target.addEventListener("pointerup", stop);
    target.addEventListener("pointercancel", stop);
  }

  const picture = (src: string, alt: string) => (
    <img
      src={src}
      alt={alt}
      draggable={false}
      className={cn("absolute top-0 left-0 max-w-none origin-top-left select-none", zoom === "2" && "[image-rendering:pixelated]")}
      style={{ width, height, transform: `translate(${left}px, ${top}px) scale(${scale})` }}
    />
  );

  return (
    <div className={cn("relative", className)}>
      <div
        ref={stage}
        onPointerDown={(event) => (pans ? drag(event, "pan") : both && drag(event, "split"))}
        onDoubleClick={() => setZoom(zoom === "fit" ? "1" : "fit")}
        className={cn("relative h-72 touch-pan-y overflow-hidden bg-muted md:h-[min(58dvh,33rem)]", pans ? (grabbing ? "cursor-grabbing" : "cursor-grab touch-none") : both && "cursor-ew-resize")}
      >
        {/* Until the new size is known, the old picture alone. */}
        {!width && before && <img src={before} alt="Original picture" className="absolute inset-0 size-full object-contain" />}
        {scale > 0 && (
          <>
            {transparent && <div className="checkers absolute" style={{ left, top, width: width * scale, height: height * scale }} />}
            {before && (
              <div className="absolute inset-0" style={both ? { clipPath: `inset(0 ${room.width - handle}px 0 0)` } : undefined}>
                {picture(before, "Original picture")}
              </div>
            )}
            {after && (
              <div className="absolute inset-0" style={both ? { clipPath: `inset(0 0 0 ${handle}px)` } : undefined}>
                {picture(after, "New picture")}
              </div>
            )}
          </>
        )}
        {!before && !after && <p className="absolute inset-0 grid place-items-center text-muted-foreground">Opening your picture…</p>}
        {busy && !progress && <div aria-hidden className="working absolute inset-x-0 top-0 h-1" />}
        {progress && <ProgressCard {...progress} />}

        {!both && after && <Label side="left">{afterLabel}</Label>}
        {both && scale > 0 && (
          <>
            <div aria-hidden className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-background shadow-[0_0_0_1px_rgb(16_24_40/0.25)]" style={{ left: handle }} />
            <div
              role="slider"
              tabIndex={0}
              aria-label="Compare original and new picture"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(split * 100)}
              onPointerDown={(event) => drag(event, "split")}
              onKeyDown={(event) => {
                const step = event.key === "ArrowLeft" ? -0.05 : event.key === "ArrowRight" ? 0.05 : 0;
                if (!step) return;
                event.preventDefault();
                setSplit(Math.min(1, Math.max(0, split + step)));
              }}
              className="absolute top-1/2 grid size-11 -translate-1/2 cursor-ew-resize touch-none place-items-center rounded-full bg-background text-brand-text shadow-[0_2px_8px_rgb(16_24_40/0.3)]"
              style={{ left: handle }}
            >
              <MoveHorizontal aria-hidden className="size-5" strokeWidth={2} />
            </div>
            <Label side="left" hidden={handle - from < 90}>
              {beforeLabel}
            </Label>
            <Label side="right" hidden={to - handle < 90}>
              {afterLabel}
            </Label>
          </>
        )}
      </div>
      {Boolean(width) && (
        <Segmented
          label="Zoom"
          value={zoom}
          onChange={(next) => {
            setZoom(next);
            setShift({ x: 0, y: 0 });
          }}
          options={[
            { value: "fit", label: "Fit" },
            { value: "1", label: "100%" },
            { value: "2", label: "200%" },
          ]}
          className="absolute right-3 bottom-3 w-44 shadow-[0_1px_6px_rgb(16_24_40/0.2)]"
        />
      )}
    </div>
  );
}

function ProgressCard({ text, share }: Progress) {
  return (
    <div className="absolute inset-0 grid place-items-center bg-background/45 p-6">
      <div className="w-full max-w-76 rounded-panel bg-card px-5 pt-4 pb-5 shadow-[0_4px_24px_rgb(16_24_40/0.22)]">
        <p role="status" className="flex items-baseline justify-between gap-3 font-medium">
          {text}
          {share !== undefined && <span className="text-sm text-muted-foreground tabular-nums">{Math.floor(share * 100)}%</span>}
        </p>
        <div aria-hidden className="relative mt-3 h-3 overflow-hidden rounded-chip bg-brand-soft">
          {share === undefined ? (
            <div className="working absolute inset-0" />
          ) : (
            <div className="joint-in h-full min-w-3 bg-brand transition-[width] duration-300" style={{ width: `${share * 100}%` }} />
          )}
        </div>
      </div>
    </div>
  );
}

function Label({ side, hidden, children }: { side: "left" | "right"; hidden?: boolean; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "pointer-events-none absolute top-3 rounded-chip px-2 py-1 font-narrow text-sm leading-4 font-semibold transition-opacity duration-120",
        side === "left" ? "left-3 bg-background text-foreground" : "right-3 bg-brand text-primary-foreground",
        hidden && "opacity-0",
      )}
    >
      {children}
    </span>
  );
}

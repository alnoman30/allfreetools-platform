"use client";
/* eslint-disable @next/next/no-img-element -- these are pictures in memory, not on a server */

import { useLayoutEffect, useRef, useState } from "react";

import { Segmented } from "@/components/image/fields";
import { cn } from "@/lib/utils";

interface SideBySideProps {
  before: string;
  after: string;
  beforeLabel: string;
  afterLabel: string;
  /** Size of the new picture in pixels. The old one is shown at the same size. */
  width: number;
  height: number;
  transparent?: boolean;
}

type Zoom = "fit" | "1" | "2";

/** Two pictures next to each other. Zoom and position are the same in both. */
export function SideBySide({ before, after, beforeLabel, afterLabel, width, height, transparent }: SideBySideProps) {
  const pane = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState({ width: 0, height: 0 });
  const [zoom, setZoom] = useState<Zoom>("fit");
  const [shift, setShift] = useState({ x: 0, y: 0 });
  const [grabbing, setGrabbing] = useState(false);

  useLayoutEffect(() => {
    const node = pane.current;
    if (!node) return;
    const measure = () => setRoom({ width: node.clientWidth, height: node.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const scale = zoom === "fit" ? Math.min(room.width / width, room.height / height, 1) : Number(zoom);
  const spare = { x: Math.max(0, (width * scale - room.width) / 2), y: Math.max(0, (height * scale - room.height) / 2) };
  const limit = (value: number, by: number) => Math.min(by, Math.max(-by, value));
  const x = limit(shift.x, spare.x);
  const y = limit(shift.y, spare.y);
  const pans = spare.x > 0 || spare.y > 0;

  function pan(event: React.PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || !pans) return;
    event.preventDefault();
    const start = { x: event.clientX - x, y: event.clientY - y };
    const target = event.currentTarget;
    const move = (now: PointerEvent) => setShift({ x: limit(now.clientX - start.x, spare.x), y: limit(now.clientY - start.y, spare.y) });
    const stop = () => {
      setGrabbing(false);
      target.removeEventListener("pointermove", move);
      target.removeEventListener("pointerup", stop);
      target.removeEventListener("pointercancel", stop);
    };
    setGrabbing(true);
    target.setPointerCapture(event.pointerId);
    target.addEventListener("pointermove", move);
    target.addEventListener("pointerup", stop);
    target.addEventListener("pointercancel", stop);
  }

  return (
    <div className="relative">
      {/* Wide pictures go on top of each other on a phone, so both stay large. */}
      <div className={cn("grid gap-2 md:grid-cols-2 md:gap-3", width <= height && "grid-cols-2")}>
        {[
          { src: before, label: beforeLabel, alt: "Original picture" },
          { src: after, label: afterLabel, alt: "New picture" },
        ].map(({ src, label, alt }, index) => (
          <div
            key={alt}
            ref={index ? undefined : pane}
            onPointerDown={pan}
            onDoubleClick={() => setZoom(zoom === "fit" ? "1" : "fit")}
            className={cn(
              "relative overflow-hidden rounded-control bg-muted select-none md:h-[min(66dvh,40rem)]",
              width <= height ? "h-[52dvh]" : "h-[30dvh]",
              pans && (grabbing ? "cursor-grabbing touch-none" : "cursor-grab touch-none"),
            )}
          >
            {room.width > 0 && (
              <img
                src={src}
                alt={alt}
                draggable={false}
                className={cn("absolute top-1/2 left-1/2 max-w-none", transparent && "checkers", zoom === "2" && "[image-rendering:pixelated]")}
                style={{ width: width * scale, height: height * scale, transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))` }}
              />
            )}
            <PictureLabel strong={index === 1}>{label}</PictureLabel>
          </div>
        ))}
      </div>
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
    </div>
  );
}

/** The name in the corner of a picture. The new one is the dark one. */
export function PictureLabel({ strong, children }: { strong?: boolean; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "pointer-events-none absolute top-2.5 left-2.5 rounded-chip px-2 py-1 font-narrow text-sm leading-4 font-semibold",
        strong ? "bg-brand text-primary-foreground" : "bg-background text-foreground",
      )}
    >
      {children}
    </span>
  );
}

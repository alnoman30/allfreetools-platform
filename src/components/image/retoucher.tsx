"use client";

import { useEffect, useEffectEvent, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Brush, Eraser, Hand, LoaderCircle, Lock, Redo2, RotateCcw, Undo2, ZoomIn, ZoomOut } from "lucide-react";

import { Range, Segmented, Setting, ToggleRow } from "@/components/image/fields";
import { Button } from "@/components/ui/button";
import { limits, runTask } from "@/lib/image/pool";
import { Retouch, type Area, type BrushMode } from "@/lib/image/retouch";
import type { Raw } from "@/lib/image/types";
import { cn } from "@/lib/utils";

interface RetoucherProps {
  /** The cut-out, with its original. */
  raw: Promise<Raw> | undefined;
  /** Strokes from last time. They can still be undone. */
  strokes?: Float32Array;
  /** The chosen background, or "transparent". */
  paper: string;
  onDone: (strokes: Float32Array<ArrayBuffer>) => void;
  onCancel: () => void;
}

type Tool = BrushMode | "move";

/** Where the picture lies in the stage: pixels on screen per pixel, and its corner. */
interface View {
  scale: number;
  x: number;
  y: number;
}

const hints: Record<Tool, string> = {
  restore: "Paint over what is missing. It comes back from your photo.",
  erase: "Paint over what should go.",
  move: "Drag the picture. Two fingers move and zoom at any time.",
};

const SMALLEST = 6;
const LARGEST = 160;

/** Corrects a cut-out by hand: one brush brings parts of the photo back, one erases. */
export function Retoucher({ raw, strokes, paper, onDone, onCancel }: RetoucherProps) {
  const [work, setWork] = useState<Retouch>();
  const [original, setOriginal] = useState<Uint8ClampedArray<ArrayBuffer>>();
  const [failed, setFailed] = useState(false);
  const [tool, setTool] = useState<Tool>("restore");
  const [size, setSize] = useState(44);
  const [ghost, setGhost] = useState(true);
  const [room, setRoom] = useState({ width: 0, height: 0 });
  /** Nothing means that the whole picture is in view. */
  const [zoomed, setZoomed] = useState<View>();
  // Counts strokes, because `work` changes without React knowing.
  const [, setCount] = useState(0);

  const whole = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const picture = useRef<HTMLCanvasElement>(null);
  const behind = useRef<HTMLCanvasElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const ringTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const fingers = useRef(new Map<number, { x: number; y: number }>());
  const action = useRef<"paint" | "pan" | "pinch" | undefined>(undefined);

  useEffect(() => {
    let current = true;
    void (async () => {
      const file = await raw;
      if (!file) throw new Error("There is nothing to paint on.");
      const canvas = await runTask({ kind: "canvas", file, side: limits().small ? 1400 : 2048 });
      if (!current) return;
      const before = new Uint8ClampedArray(canvas.original.buffer);
      setOriginal(before);
      setWork(new Retouch(canvas.width, canvas.height, new Uint8ClampedArray(canvas.cut.buffer), before, strokes));
    })().catch((error) => {
      console.error(error);
      if (current) setFailed(true);
    });
    return () => {
      current = false;
    };
  }, [raw, strokes]);

  useEffect(() => {
    panel.current?.focus({ preventScroll: true });
    // On small screens the brushes would start below the edge.
    const node = whole.current;
    if (node && node.getBoundingClientRect().bottom > window.innerHeight) node.scrollIntoView({ block: "start", behavior: "instant" });
  }, []);

  useLayoutEffect(() => {
    const node = stage.current;
    if (!node) return;
    const measure = () => setRoom({ width: node.clientWidth, height: node.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const image = useMemo(() => work && new ImageData(work.pixels, work.width, work.height), [work]);
  useLayoutEffect(() => {
    if (!work || !image || !original) return;
    behind.current?.getContext("2d")?.putImageData(new ImageData(original, work.width, work.height), 0, 0);
    picture.current?.getContext("2d")?.putImageData(image, 0, 0);
  }, [work, image, original]);

  const width = work?.width ?? 1;
  const height = work?.height ?? 1;
  const fit = Math.min((room.width - 24) / width, (room.height - 24) / height) || 0;
  const view = zoomed ?? { scale: fit, x: (room.width - width * fit) / 2, y: (room.height - height * fit) / 2 };
  const place = { left: view.x, top: view.y, width: width * view.scale, height: height * view.scale };

  /** Keeps the picture in reach, and snaps back when it gets smaller than the stage. */
  function settle({ scale, x, y }: View): View | undefined {
    if (scale <= fit * 1.01) return;
    const most = Math.max(8, fit * 2);
    if (scale > most) return settle({ scale: most, x, y });
    const limit = (at: number, length: number, all: number) => Math.min(all / 2, Math.max(all / 2 - length, at));
    return { scale, x: limit(x, width * scale, room.width), y: limit(y, height * scale, room.height) };
  }

  /** Zooms while the point under the pointer stays where it is. */
  function zoom(by: number, at = { x: room.width / 2, y: room.height / 2 }) {
    setZoomed((old) => {
      const from = old ?? view;
      const scale = Math.min(Math.max(8, fit * 2), Math.max(fit, from.scale * by));
      const change = scale / from.scale;
      return settle({ scale, x: at.x - (at.x - from.x) * change, y: at.y - (at.y - from.y) * change });
    });
  }

  const show = (area: Area | undefined) => area && image && picture.current?.getContext("2d")?.putImageData(image, 0, 0, area.x, area.y, area.width, area.height);

  function undo() {
    show(work?.undo());
    setCount((count) => count + 1);
  }
  function redo() {
    show(work?.redo());
    setCount((count) => count + 1);
  }
  function undoAll() {
    while (work?.canUndo) show(work.undo());
    setCount((count) => count + 1);
  }

  function moveRing(at: { x: number; y: number } | undefined) {
    clearTimeout(ringTimer.current);
    const node = ring.current;
    if (!node) return;
    node.style.opacity = at ? "1" : "0";
    if (at) node.style.translate = `${at.x}px ${at.y}px`;
  }
  function changeSize(next: number) {
    setSize(Math.min(LARGEST, Math.max(SMALLEST, next)));
    // Show how large it is while the slider moves.
    moveRing({ x: room.width / 2, y: room.height / 2 });
    ringTimer.current = setTimeout(() => moveRing(undefined), 900);
  }

  const onKey = useEffectEvent((event: KeyboardEvent) => {
    const typing = event.target instanceof HTMLElement && event.target.closest("input:not([type=range]), textarea, select");
    if (typing) return;
    const key = event.key.toLowerCase();
    if ((event.ctrlKey || event.metaKey) && (key === "z" || key === "y")) {
      event.preventDefault();
      if (key === "y" || event.shiftKey) redo();
      else undo();
    } else if (event.key === "[") changeSize(size - 6);
    else if (event.key === "]") changeSize(size + 6);
  });
  const onWheel = useEffectEvent((event: WheelEvent) => {
    // A pinch on a trackpad arrives as a wheel with Ctrl. Plain wheels scroll the page.
    if (!event.ctrlKey && !event.metaKey) return;
    event.preventDefault();
    const box = stage.current!.getBoundingClientRect();
    zoom(Math.exp(-event.deltaY * (Math.abs(event.deltaY) < 50 ? 0.01 : 0.002)), { x: event.clientX - box.left, y: event.clientY - box.top });
  });
  useEffect(() => {
    const node = stage.current;
    const key = (event: KeyboardEvent) => onKey(event);
    const wheel = (event: WheelEvent) => onWheel(event);
    window.addEventListener("keydown", key);
    node?.addEventListener("wheel", wheel, { passive: false });
    return () => {
      window.removeEventListener("keydown", key);
      node?.removeEventListener("wheel", wheel);
    };
  }, []);

  function locate(event: { clientX: number; clientY: number }) {
    const box = stage.current!.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  }

  function onPointerDown(event: React.PointerEvent) {
    if (!work || (event.pointerType === "mouse" && event.button > 1)) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    const at = locate(event);
    fingers.current.set(event.pointerId, at);
    if (fingers.current.size === 2) {
      // The first finger was the start of a pinch, not of a stroke.
      if (action.current === "paint") show(work.cancel());
      action.current = "pinch";
      moveRing(undefined);
      return;
    }
    if (fingers.current.size > 2) return;
    if (tool === "move" || event.button === 1) {
      action.current = "pan";
      return;
    }
    action.current = "paint";
    work.begin(tool, size / 2 / view.scale);
    show(work.move((at.x - view.x) / view.scale, (at.y - view.y) / view.scale));
    moveRing(at);
  }

  function onPointerMove(event: React.PointerEvent) {
    const at = locate(event);
    const last = fingers.current.get(event.pointerId);
    if (!last) {
      if (event.pointerType === "mouse" && tool !== "move") moveRing(at);
      return;
    }
    if (action.current === "paint") {
      const events = event.nativeEvent.getCoalescedEvents?.() ?? [];
      for (const step of events.length ? events : [event.nativeEvent]) {
        const { x, y } = locate(step);
        show(work?.move((x - view.x) / view.scale, (y - view.y) / view.scale));
      }
      moveRing(at);
    } else if (action.current === "pan" || action.current === "pinch") {
      const other = [...fingers.current].find(([id]) => id !== event.pointerId)?.[1];
      const middle = (a: typeof at) => (other ? { x: (a.x + other.x) / 2, y: (a.y + other.y) / 2 } : a);
      const [from, to] = [middle(last), middle(at)];
      const by = other ? Math.hypot(at.x - other.x, at.y - other.y) / Math.max(1, Math.hypot(last.x - other.x, last.y - other.y)) : 1;
      setZoomed((old) => {
        const { scale, x, y } = old ?? view;
        return settle({ scale: scale * by, x: to.x - (from.x - x) * by, y: to.y - (from.y - y) * by });
      });
    }
    fingers.current.set(event.pointerId, at);
  }

  function onPointerUp(event: React.PointerEvent) {
    if (!fingers.current.delete(event.pointerId)) return;
    if (action.current === "paint") {
      work?.end();
      setCount((count) => count + 1);
      if (event.pointerType !== "mouse") moveRing(undefined);
    }
    // After a pinch, the finger that stays does not start to paint.
    action.current = action.current === "pinch" && fingers.current.size ? "pan" : undefined;
  }

  const clear = paper === "transparent";
  const zoomButton = "grid size-10 place-items-center rounded-[0.375rem] text-muted-foreground transition-colors duration-120 hover:bg-accent hover:text-brand-text disabled:text-tertiary/50 disabled:hover:bg-transparent";

  return (
    <div ref={whole} className="grid scroll-mt-3 items-start gap-5 max-lg:gap-3 lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_23.75rem] xl:gap-6">
      <div className="relative overflow-hidden rounded-panel border border-brand-line bg-muted">
        <div
          ref={stage}
          role="img"
          aria-label="Your cut-out. Paint on it with a mouse, a pen or a finger."
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onPointerLeave={() => !action.current && moveRing(undefined)}
          className={cn("relative h-96 touch-none overflow-hidden select-none md:h-[min(68dvh,40rem)]", work && (tool === "move" ? "cursor-grab active:cursor-grabbing" : "cursor-none"))}
        >
          {work ? (
            <>
              <div className={cn("absolute", clear && "checkers")} style={{ ...place, backgroundColor: clear ? undefined : paper }} />
              <canvas ref={behind} width={width} height={height} className={cn("absolute max-w-none transition-opacity duration-200", ghost ? "opacity-30" : "opacity-0")} style={place} />
              <canvas ref={picture} width={width} height={height} className={cn("absolute max-w-none", view.scale > 3 && "[image-rendering:pixelated]")} style={place} />
            </>
          ) : (
            <p role="status" className="absolute inset-0 grid place-items-center px-6 text-center text-muted-foreground">
              {failed ? "This picture could not be opened for painting. Your cut-out is still there." : <LoaderCircle aria-label="Opening your picture" className="size-7 animate-spin text-brand-text" />}
            </p>
          )}
          <div
            ref={ring}
            aria-hidden
            className={cn(
              "pointer-events-none absolute top-0 left-0 -mt-[calc(var(--ring)/2)] -ml-[calc(var(--ring)/2)] size-(--ring) rounded-full border-2 opacity-0 shadow-[0_0_0_1.5px_rgb(255_255_255/0.95),inset_0_0_0_1px_rgb(255_255_255/0.7)]",
              tool === "erase" ? "border-error" : "border-brand",
            )}
            style={{ "--ring": `${size}px` } as React.CSSProperties}
          />
        </div>
        <div role="group" aria-label="Zoom" className="absolute right-3 bottom-3 flex items-center rounded-control bg-card p-0.5 shadow-[0_1px_6px_rgb(0_43_42/0.2)]">
          <button type="button" aria-label="Zoom out" title="Zoom out" disabled={!work || !zoomed} onClick={() => zoom(1 / 1.5)} className={zoomButton}>
            <ZoomOut className="size-5" strokeWidth={1.75} />
          </button>
          <button type="button" disabled={!work || !zoomed} onClick={() => setZoomed(undefined)} className={cn(zoomButton, "w-13 text-sm font-medium")}>
            Fit
          </button>
          <button type="button" aria-label="Zoom in" title="Zoom in" disabled={!work} onClick={() => zoom(1.5)} className={zoomButton}>
            <ZoomIn className="size-5" strokeWidth={1.75} />
          </button>
        </div>
      </div>

      <div className="lg:sticky lg:top-6">
        <div ref={panel} tabIndex={-1} role="group" aria-label="Fix by hand" className="rounded-panel border border-input bg-card p-5 focus-visible:outline-none">
          <div>
            <Setting title="Brush">
              <Segmented
                label="Brush"
                value={tool}
                onChange={(next) => {
                  setTool(next);
                  moveRing(undefined);
                }}
                options={[
                  { value: "restore", label: <ToolLabel icon={Brush} text="Restore" /> },
                  { value: "erase", label: <ToolLabel icon={Eraser} text="Erase" /> },
                  { value: "move", label: <ToolLabel icon={Hand} text="Move" /> },
                ]}
              />
              <p className="mt-2 mb-4 text-sm text-muted-foreground md:min-h-10">{hints[tool]}</p>
              <Range label="Size" value={size} onChange={changeSize} min={SMALLEST} max={LARGEST} step={2} format={(value) => `${value} px`} />
              <p className="mt-1 text-sm text-tertiary">Zoom in, and the same brush paints finer.</p>
            </Setting>
            <Setting title="Steps">
              <div className="grid grid-cols-3 gap-2">
                <Button variant="outline" className="px-0 text-sm" disabled={!work?.canUndo} title="Ctrl Z" onClick={undo}>
                  <Undo2 strokeWidth={1.75} />
                  Undo
                </Button>
                <Button variant="outline" className="px-0 text-sm" disabled={!work?.canRedo} title="Ctrl Shift Z" onClick={redo}>
                  <Redo2 strokeWidth={1.75} />
                  Redo
                </Button>
                <Button variant="outline" className="px-0 text-sm" disabled={!work?.canUndo} onClick={undoAll}>
                  <RotateCcw strokeWidth={1.75} />
                  Undo all
                </Button>
              </div>
            </Setting>
            <Setting title="View">
              <ToggleRow label="Show the photo behind" note="Faintly, so you see what is missing." checked={ghost} onChange={setGhost} />
            </Setting>
          </div>
          <div className="sticky bottom-0 z-20 -mx-5 mt-5 -mb-5 flex gap-2 rounded-b-panel border-t bg-card px-5 py-3 lg:py-4">
            <Button className="h-12 flex-1 px-3" disabled={!work} onClick={() => work && onDone(work.strokes())}>
              Done
            </Button>
            <Button variant="outline" className="h-12 px-5" onClick={onCancel}>
              Cancel
            </Button>
          </div>
        </div>
        <p className="mt-3 flex min-h-9 items-center gap-2 text-sm text-muted-foreground">
          <Lock aria-hidden className="size-4 shrink-0 text-brand-text" strokeWidth={1.75} />
          Your picture stays on this device.
        </p>
      </div>
    </div>
  );
}

function ToolLabel({ icon: Icon, text }: { icon: typeof Brush; text: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <Icon aria-hidden strokeWidth={1.75} />
      {text}
    </span>
  );
}

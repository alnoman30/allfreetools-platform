"use client";

import { useEffect, useRef } from "react";

/** One dot per coin, for tosses that are too large to show as coins. */
export function DotField({ coins, sides, label }: { coins: number; sides?: Uint8Array; label: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const element = canvas.current;
    const context = element?.getContext("2d");
    if (!element || !context) return;
    let frame = 0;

    function draw(progress: number) {
      if (!element || !context) return;
      const ratio = window.devicePixelRatio || 1;
      const width = element.clientWidth;
      const height = element.clientHeight;
      element.width = Math.round(width * ratio);
      element.height = Math.round(height * ratio);
      context.scale(ratio, ratio);
      // The largest square cell that still fits every coin.
      let cell = Math.min(Math.sqrt((width * height) / coins), 44);
      while (Math.floor(width / cell) * Math.floor(height / cell) < coins) cell *= 0.995;
      const columns = Math.min(Math.floor(width / cell), coins);
      const rows = Math.ceil(coins / columns);
      const left = (width - columns * cell) / 2 + cell / 2;
      const top = (height - rows * cell) / 2 + cell / 2;
      const radius = cell * (cell < 6 ? 0.42 : 0.4);
      // The coins turn over from left to right.
      const reached = progress * (columns + 6);
      const paths = [new Path2D(), new Path2D(), new Path2D()];
      for (let i = 0; i < coins; i++) {
        const column = i % columns;
        const x = left + column * cell;
        const y = top + Math.floor(i / columns) * cell;
        const path = paths[sides && column + (Math.floor(i / columns) % 5) < reached ? sides[i] : 2];
        path.moveTo(x + radius, y);
        path.arc(x, y, radius, 0, 2 * Math.PI);
      }
      ["#f2b032", "#004b49", "#c9dedb"].forEach((color, index) => {
        context.fillStyle = color;
        context.fill(paths[index]);
      });
    }

    const still = !sides || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) draw(1);
    else {
      const start = performance.now();
      const step = (now: number) => {
        const progress = Math.min(1, Math.max(0, (now - start) / 700));
        draw(progress);
        if (progress < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    }
    let width = element.clientWidth;
    const observer = new ResizeObserver(() => {
      if (element.clientWidth === width) return;
      width = element.clientWidth;
      cancelAnimationFrame(frame);
      draw(1);
    });
    observer.observe(element);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [coins, sides]);

  return <canvas ref={canvas} role="img" aria-label={label} className="absolute inset-0 size-full" />;
}

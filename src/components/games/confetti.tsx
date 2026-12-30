"use client";

import { useEffect, useRef } from "react";

export interface Burst {
  /** A new number sets off a new burst. */
  id: number;
  colors: readonly string[];
  /** On a phone: how far down the board it starts, from 0 to 1. */
  y?: number;
  count?: number;
}

interface Bit {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  turn: number;
  spin: number;
  flip: number;
  round: boolean;
  life: number;
}

const GRAVITY = 1500;

/**
 * Paper that shoots up and flutters down: from the middle of the board on a phone, and from
 * both lower corners on a wide screen. It is left out for people who asked for less motion.
 */
export function Confetti({ burst }: { burst?: Burst }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const element = canvas.current;
    const pen = element?.getContext("2d");
    if (!burst || !element || !pen || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const own = element.getBoundingClientRect();
    const { width, height } = own;
    // From the middle of the board, wherever that is on this screen.
    const board = element.parentElement?.querySelector("[data-board]")?.getBoundingClientRect() ?? own;
    const from = { x: board.left - own.left + board.width / 2, y: board.top - own.top + board.height * (burst.y ?? 0.55) };
    const scale = Math.min(2, window.devicePixelRatio);
    element.width = width * scale;
    element.height = height * scale;
    pen.scale(scale, scale);
    const strength = Math.min(1.15, 0.62 + height / 1100);
    const wide = width > 760;
    const bits = Array.from({ length: Math.round((burst.count ?? 110) * (wide ? 1.5 : 1)) }, (_, index): Bit => {
      // 0 for the middle, 1 for the left corner, and -1 for the right one
      const corner = wide ? (index % 2 ? 1 : -1) : 0;
      const angle = -Math.PI / 2 + corner * 0.62 + (Math.random() - 0.5) * (wide ? 0.95 : 2.3);
      const speed = (320 + Math.random() * 780) * strength * (wide ? 2.5 : 1);
      return {
        x: corner ? (corner > 0 ? 0.015 : 0.985) * width : from.x,
        y: corner ? height * 0.98 : from.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 6 + Math.random() * 7,
        color: burst.colors[Math.floor(Math.random() * burst.colors.length)],
        turn: Math.random() * 6,
        spin: (Math.random() - 0.5) * 12,
        flip: Math.random() * 6,
        round: Math.random() < 0.25,
        life: 1.7 + Math.random() * 1.1 + (wide ? 0.6 : 0),
      };
    });
    let last = performance.now();
    let age = 0;
    let frame = 0;
    const draw = (now: number) => {
      const seconds = Math.min(0.032, (now - last) / 1000);
      last = now;
      age += seconds;
      pen.clearRect(0, 0, width, height);
      let left = false;
      for (const bit of bits) {
        if (age > bit.life) continue;
        left = true;
        // Paper is light: the air soon takes the speed out of it.
        bit.vx *= 1 - 2.1 * seconds;
        bit.vy = (bit.vy + GRAVITY * seconds) * (1 - 2.6 * seconds);
        bit.x += bit.vx * seconds + Math.sin(age * 6 + bit.flip) * 0.7;
        bit.y += bit.vy * seconds;
        bit.turn += bit.spin * seconds;
        pen.save();
        pen.globalAlpha = Math.min(1, (bit.life - age) * 2.5);
        pen.translate(bit.x, bit.y);
        pen.rotate(bit.turn);
        pen.scale(1, Math.cos(age * 9 + bit.flip));
        pen.fillStyle = bit.color;
        pen.beginPath();
        if (bit.round) pen.arc(0, 0, bit.size / 2, 0, 7);
        else pen.roundRect(-bit.size / 2, -bit.size / 2, bit.size, bit.size * 0.8, 1.5);
        pen.fill();
        pen.restore();
      }
      if (left) frame = requestAnimationFrame(draw);
      else pen.clearRect(0, 0, width, height);
    };
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      pen.clearRect(0, 0, width, height);
    };
  }, [burst]);

  return <canvas ref={canvas} aria-hidden className="pointer-events-none absolute inset-0 z-30 size-full" />;
}

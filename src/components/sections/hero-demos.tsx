"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { useMediaQuery } from "@/hooks/use-media-query";
import { categoryIcon, toneOf, toolIcon } from "@/lib/tools";
import { cn } from "@/lib/utils";

const noop = () => () => {};
/** True when the browser asks sites to use less data. */
const savesData = () => (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;

/** The squares around the film. Each one shows the tools of its category, one after the other, or the category itself. */
const tiles = [
  { at: "col-start-2 row-start-1", category: "unit-converters", tools: ["kg-to-lbs", "cm-to-inches", "celsius-to-fahrenheit"], from: "up" },
  { at: "col-start-4 row-start-1", category: "business-finance", tools: ["loan-calculator", "401k-calculator", "budget-calculator"], from: "left" },
  { at: "col-start-5 row-start-1", category: "pdf", tools: ["merge-pdf", "pdf"], from: "up" },
  { at: "col-start-1 row-start-2", category: "image", tools: ["image-compressor", "crop-image", "image-resizer"], from: "right" },
  { at: "col-start-6 row-start-3", category: "fun-games", tools: ["2048-game", "snake-game", "tic-tac-toe"], from: "down" },
  { at: "col-start-1 row-start-4", category: "date-time", tools: ["age-calculator", "stopwatch", "hours-calculator"], from: "up" },
  { at: "col-start-6 row-start-4", category: "text", tools: ["character-counter", "bold-text-generator", "cursive-text-generator"], from: "left" },
  { at: "col-start-2 row-start-5", category: "math", tools: ["percentage-calculator", "scientific-calculator", "fraction-calculator"], from: "down" },
  { at: "col-start-3 row-start-5", category: "generators", tools: ["qr-code-generator", "flip-a-coin", "random-number-wheel"], from: "right" },
  { at: "col-start-5 row-start-5", category: "health-fitness", tools: ["water-intake-calculator", "sleep-calculator", "tdee-calculator"], from: "up" },
];

/** Pale squares in between, so that the picture has a loose edge. */
const pale = [
  { at: "col-start-1 row-start-3", category: "image" },
  { at: "col-start-3 row-start-1", category: "pdf" },
  { at: "col-start-6 row-start-2", category: "fun-games" },
  { at: "col-start-4 row-start-5", category: "unit-converters" },
];

/** Two squares change at a time, on opposite sides of the film. */
const pairs = [
  [0, 9],
  [6, 3],
  [2, 7],
  [4, 5],
  [1, 8],
];
const EVERY = 900;

/**
 * The picture at the top of the homepage: short films of the tools at work, with the icons of
 * other tools around them. There is nothing to press. The films load after the page and play
 * only while they are on screen. People who prefer less motion or less data see a still picture.
 */
export function HeroDemos({ films }: { films: readonly string[] }) {
  const box = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [index, setIndex] = useState(0);
  const [steps, setSteps] = useState(0);
  const lessMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const lessData = useSyncExternalStore(noop, savesData, () => false);
  const moving = !(lessMotion || lessData);
  const film = films[index];

  useEffect(() => {
    const element = box.current;
    if (!element || !moving) return;
    let timer: ReturnType<typeof setInterval> | undefined;
    let onScreen = false;
    const play = () => {
      if (!onScreen || document.readyState !== "complete" || !video.current) return;
      // Browsers only let silent films start without a press.
      video.current.muted = true;
      video.current.play().catch(() => {});
    };
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      clearInterval(timer);
      if (onScreen) {
        play();
        timer = setInterval(() => setSteps((now) => now + 1), EVERY);
      } else video.current?.pause();
    });
    observer.observe(element);
    window.addEventListener("load", play);
    return () => {
      observer.disconnect();
      clearInterval(timer);
      window.removeEventListener("load", play);
    };
  }, [moving]);

  // The next film is a new element, so it has to be started as well.
  useEffect(() => {
    if (!moving || index === 0) return;
    const element = video.current;
    if (!element) return;
    element.muted = true;
    element.play().catch(() => {});
  }, [index, moving]);

  return (
    <div ref={box} aria-hidden className="pointer-events-none mx-auto grid aspect-[6/5] w-full max-w-180 grid-cols-6 grid-rows-5 gap-1.5 select-none md:gap-2">
      <div className="relative col-span-4 col-start-2 row-span-3 row-start-2 overflow-hidden bg-muted">
        <video
          key={film}
          ref={video}
          tabIndex={-1}
          muted
          playsInline
          disablePictureInPicture
          preload="none"
          width={600}
          height={500}
          poster={`/hero/${film}.webp`}
          src={`/hero/${film}.mp4`}
          onEnded={() => setIndex((index + 1) % films.length)}
          className="size-full object-cover"
        />
      </div>
      {tiles.map((tile, position) => (
        <Tile key={tile.category} {...tile} turn={turnOf(position, steps)} />
      ))}
      {pale.map(({ at, category }) => (
        <span key={at} style={toneOf(category)} className={cn("tone bg-brand-soft", at)} />
      ))}
    </div>
  );
}

/** How often a square has changed after this many steps. */
function turnOf(position: number, steps: number) {
  const place = pairs.findIndex((pair) => pair.includes(position));
  return Math.floor((steps + pairs.length - 1 - place) / pairs.length);
}

/** Where the next icon comes from. The old one leaves the other way. */
const ways = {
  up: "[--in:0_100%] [--out:0_-100%]",
  down: "[--in:0_-100%] [--out:0_100%]",
  left: "[--in:100%_0] [--out:-100%_0]",
  right: "[--in:-100%_0] [--out:100%_0]",
};

function Tile({ at, category, tools, from, turn }: (typeof tiles)[number] & { turn: number }) {
  const icon = (number: number) => {
    const name = tools[number % tools.length];
    return name === category ? categoryIcon(category) : toolIcon({ category, slug: name });
  };
  // A little larger than the square, because the corners of the icons are round.
  const look = "absolute inset-0 size-full scale-[1.115]";
  return (
    <span style={toneOf(category)} className={cn("tone relative overflow-hidden bg-brand", ways[from as keyof typeof ways], at)}>
      {turn > 0 && (
        <span key={`out-${turn}`} className="tile-out absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element -- a small SVG has nothing to optimize */}
          <img src={icon(turn - 1)} alt="" className={look} />
        </span>
      )}
      <span key={`in-${turn}`} className={cn("absolute inset-0", turn > 0 && "tile-in")}>
        {/* eslint-disable-next-line @next/next/no-img-element -- as above */}
        <img src={icon(turn)} alt="" className={look} />
      </span>
      {/* The one after that, so that it is there in time. */}
      {/* eslint-disable-next-line @next/next/no-img-element -- as above */}
      <img src={icon(turn + 1)} alt="" loading="lazy" className="invisible absolute inset-0 size-full" />
    </span>
  );
}

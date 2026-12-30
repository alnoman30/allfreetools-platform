"use client";

import { useEffect, useRef, useState } from "react";
import { Maximize, Minimize } from "lucide-react";

import { Confetti, type Burst } from "@/components/games/confetti";
import { SoundButton } from "@/components/ui/sound-button";
import { layout } from "@/components/units/parts";
import { useFullscreen } from "@/lib/use-fullscreen";
import { cn } from "@/lib/utils";

/** What the games have in common: the board with the score next to it, and the cards around them. */

export function GamePage({
  options,
  sample,
  stage,
  burst,
  side,
  aside,
  children,
}: {
  /** What people choose before they play. It stands above the game, next to the sound and the full screen. */
  options: React.ReactNode;
  /** Played when someone turns the sound on. */
  sample: () => void;
  stage: React.ReactNode;
  burst?: Burst;
  side?: React.ReactNode;
  aside: React.ReactNode;
  children?: React.ReactNode;
}) {
  const card = useRef<HTMLDivElement>(null);
  const full = useFullscreen(card);
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 xl:gap-6">
      {/* The game is as wide as the page. --side is the height it may take, so all of it can be seen at once. */}
      <div ref={card} data-full={full.on || undefined} className={cn(layout.card, "@container group/game relative overflow-hidden [--side:clamp(18rem,calc(100svh-13rem),37rem)] data-full:flex data-full:flex-col data-full:justify-center data-full:overflow-y-auto data-full:rounded-none data-full:border-0 data-full:[--side:calc(100svh-10.5rem)]")}>
        <div className="mb-4 flex flex-wrap items-center gap-3">
          {options}
          <div className="-mr-2 ml-auto flex">
            <SoundButton compact sample={sample} />
            {full.able && (
              <button type="button" aria-label={full.on ? "Leave full screen" : "Full screen"} title={full.on ? "Leave full screen" : "Full screen"} onClick={full.toggle} className="grid size-11 place-items-center rounded-control text-brand-text transition-colors duration-120 hover:bg-brand-soft [&_svg]:size-5 [&_svg]:stroke-[1.75]">
                {full.on ? <Minimize /> : <Maximize />}
              </button>
            )}
          </div>
        </div>
        {stage}
        <Confetti burst={burst} />
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_23.75rem] xl:gap-6">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-5 xl:gap-6">{children}</div>
        <div className="grid gap-5">
          {side && <div className="rounded-panel border border-input bg-card p-5">{side}</div>}
          {aside}
        </div>
      </div>
    </div>
  );
}

/** For a square board: it stands in the middle, with the score on one side and the buttons on the other. */
export function SquareStage({ left, right, children }: { left: React.ReactNode; right: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:gap-8 lg:rounded-panel lg:bg-brand-tint lg:p-6">
      <div className="flex min-w-0 flex-col gap-3">{left}</div>
      <div className="mx-auto w-[min(100cqw,var(--side))] lg:w-[min(var(--side),calc(100cqw-32rem))]">{children}</div>
      <div className="flex min-w-0 flex-col gap-3">{right}</div>
    </div>
  );
}

interface TallyProps {
  name: string;
  value: string | number;
  /** For a number that changes many times a second, and is written past React. */
  live?: React.ReactNode;
  added?: { id: number; amount: number };
  tone?: "plain" | "amber";
}

/** A number next to the board. It gives a small jump when it changes, and shows what was added. */
export function Tally({ name, value, added, tone = "plain" }: TallyProps) {
  return (
    <div className={cn("relative min-w-0 rounded-control px-4 py-3 lg:px-5 lg:py-4", tone === "amber" ? "bg-amber/20 lg:bg-[#fff0cc]" : "bg-brand-tint lg:bg-card")}>
      <p className="text-sm text-muted-foreground">{name}</p>
      <p key={value} className="bump origin-left text-h3 leading-7 font-semibold tabular-nums lg:text-[2rem] lg:leading-10">
        {typeof value === "number" ? value.toLocaleString("en-US") : value}
      </p>
      <Added added={added} className="top-3 right-4" />
    </div>
  );
}

/** The same in one line, for the row above a wide game. */
export function Chip({ name, value, live, added, tone = "plain" }: TallyProps) {
  return (
    <div className={cn("relative flex min-w-0 items-center justify-between gap-x-3 rounded-control px-3.5 max-sm:flex-col max-sm:items-start max-sm:py-2 sm:h-11", tone === "amber" ? "bg-amber/20" : "bg-brand-tint")}>
      <p className="text-sm whitespace-nowrap text-muted-foreground">{name}</p>
      <p key={value} className="bump text-h4 leading-6 font-semibold tabular-nums sm:min-w-9 sm:text-right">
        {live ?? value}
      </p>
      <Added added={added} className="-top-2 right-3" />
    </div>
  );
}

function Added({ added, className }: { added?: { id: number; amount: number }; className: string }) {
  if (!added || added.amount <= 0) return null;
  return (
    <span key={added.id} aria-hidden className={cn("float-up absolute text-h4 font-semibold text-brand-text", className)}>
      +{added.amount}
    </span>
  );
}

/** What is said when a game is over. It lies over the board and leaves it visible. */
export function Verdict({ title, children, tone, delay = 0, className }: { title: string; children: React.ReactNode; tone: "won" | "lost" | "calm"; delay?: number; className?: string }) {
  return (
    <div className={cn("absolute inset-0 z-20 grid place-items-center rounded-[inherit] bg-card/60 p-4 text-center backdrop-blur-[2px]", className)} style={{ animation: `verdict 300ms ease-out ${delay}ms backwards` }}>
      <div role="status" className="rise-in relative w-full max-w-80 rounded-panel bg-card px-5 pt-6 pb-5 shadow-[0_18px_44px_-12px_rgb(0_43_42/0.38),0_0_0_1px_rgb(0_43_42/0.06)]" style={{ animationDelay: `${delay + 60}ms` }}>
        {tone === "won" && (
          <span aria-hidden className="absolute inset-x-0 -top-1 mx-auto h-1.5 w-20 rounded-full bg-amber" />
        )}
        <p className="text-h2 leading-tight font-semibold text-balance">{title}</p>
        {children}
      </div>
    </div>
  );
}

/** Counts up to a number, so a good score takes a moment to arrive. */
export function CountUp({ value, digits = 0, delay = 0, className }: { value: number; digits?: number; delay?: number; className?: string }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const begin = performance.now() + (still ? -10_000 : delay);
    let frame = 0;
    const tick = (now: number) => {
      const part = Math.min(1, Math.max(0, (now - begin) / 700));
      setShown(value * (1 - (1 - part) ** 3));
      if (part < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, delay]);
  const write = (number: number) => number.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
  return (
    <span className={cn("tabular-nums", className)}>
      <span aria-hidden>{write(shown)}</span>
      <span className="sr-only">{write(value)}</span>
    </span>
  );
}

/** The keys of a game. Phones and tablets do not need them. */
export function Keys({ rows }: { rows: readonly (readonly [keys: readonly string[], name: string])[] }) {
  return (
    <dl className="grid gap-2.5 text-sm">
      {rows.map(([keys, name]) => (
        <div key={name} className="flex items-center gap-3">
          <dt className="flex gap-1">
            {keys.map((key) => (
              <kbd key={key} className="grid h-7 min-w-7 place-items-center rounded-chip border border-input bg-subtle px-2 font-sans font-medium">
                {key}
              </kbd>
            ))}
          </dt>
          <dd className="text-muted-foreground">{name}</dd>
        </div>
      ))}
    </dl>
  );
}

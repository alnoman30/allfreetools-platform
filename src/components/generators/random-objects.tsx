"use client";

import { useEffect, useRef, useState } from "react";
import { Eye, EyeOff, Hammer, House, Layers, Lock, LockOpen, PawPrint, Pizza, Plane, Puzzle, RefreshCw, TreePine } from "lucide-react";

import { useGameKeys } from "@/components/games/controls";
import { GamePage, Keys } from "@/components/games/frame";
import { Chips, Panel, type ChipOption } from "@/components/generators/parts";
import { Segmented, Setting } from "@/components/image/fields";
import { ResetButton } from "@/components/time/parts";
import { CopyButton } from "@/components/units/parts";
import { Button } from "@/components/ui/button";
import { things, type ObjectGroup, type Thing } from "@/data/things";
import { play } from "@/lib/games/sounds";
import { pickSome } from "@/lib/generators/deck";
import { randomBelow } from "@/lib/random";
import { cn } from "@/lib/utils";

type Choice = "all" | ObjectGroup;

const groups: readonly ChipOption<Choice>[] = [
  { value: "all", label: "All", icon: Layers },
  { value: "home", label: "Home", icon: House },
  { value: "food", label: "Food", icon: Pizza },
  { value: "animals", label: "Animals", icon: PawPrint },
  { value: "outdoors", label: "Outdoors", icon: TreePine },
  { value: "play", label: "Play", icon: Puzzle },
  { value: "tools", label: "Tools", icon: Hammer },
  { value: "travel", label: "Travel and wear", icon: Plane },
];
const everything = Object.values(things).flat();
const listOf = (choice: Choice): readonly Thing[] => (choice === "all" ? everything : things[choice]);

const amounts = ["1", "3", "6", "12"] as const;
type Amount = (typeof amounts)[number];
const columns: Record<Amount, string> = { "1": "grid-cols-1", "3": "grid-cols-1 sm:grid-cols-3", "6": "grid-cols-2 sm:grid-cols-3", "12": "grid-cols-2 sm:grid-cols-4 lg:grid-cols-6" };

interface Slot {
  thing: Thing;
  locked: boolean;
  /** Goes up each time something new comes into this place. */
  turn: number;
  open: boolean;
}

/** What everybody sees before the first roll. */
const firstSlots: readonly Slot[] = ["lighthouse", "guitar", "umbrella"].map((name) => ({ thing: everything.find((thing) => thing.name === name)!, locked: false, turn: 0, open: true }));

/** Things to draw, to write about or to guess. They can be held, exchanged one by one, or kept hidden. */
export function RandomObjects() {
  const [choice, setChoice] = useState<Choice>("all");
  const [amount, setAmount] = useState<Amount>("3");
  const [hidden, setHidden] = useState(false);
  const [slots, setSlots] = useState<readonly Slot[]>(firstSlots);
  const [seen, setSeen] = useState<readonly string[]>([]);
  const board = useRef<HTMLUListElement>(null);

  function roll({ group = choice, count = Number(amount), only, cover = hidden }: { group?: Choice; count?: number; only?: number; cover?: boolean } = {}) {
    const stays = (slot: Slot | undefined, at: number) => slot && (only === undefined ? slot.locked : at !== only);
    const kept = Array.from({ length: count }, (_, at) => (stays(slots[at], at) ? slots[at] : undefined));
    // Nothing comes twice in a round, and the last things do not come right back.
    const now = new Set(slots.map(({ thing }) => thing));
    const list = listOf(group);
    const others = list.filter((thing) => !now.has(thing));
    const pool = others.length >= count ? others : list.filter((thing) => !kept.some((slot) => slot?.thing === thing));
    const fresh = pickSome(pool, count, randomBelow);
    const came: string[] = [];
    let next = 0;
    setSlots(
      kept.map((slot, at) => {
        if (slot) return slot;
        const thing = fresh[next++];
        came.push(thing.name);
        return { thing, locked: false, turn: (slots[at]?.turn ?? 0) + 1, open: !cover };
      }),
    );
    setSeen([...came, ...seen].slice(0, 120));
    came.forEach((_, at) => play("tick", { after: 0.3 + at * 0.07, volume: 0.8, speed: 0.8 + at * 0.05 }));
  }
  const change = (at: number, part: Partial<Slot>) => setSlots(slots.map((slot, index) => (index === at ? { ...slot, ...part } : slot)));

  useGameKeys(board, (key, event) => {
    if (key !== " ") return false;
    if (!event.repeat) roll();
  });

  const names = slots.map(({ thing }) => thing.name);
  return (
    <GamePage
      sample={() => play("tick", { volume: 0.8 })}
      options={
        <>
          <Chips
            label="Kind of things"
            value={choice}
            onChange={(value) => {
              setChoice(value);
              roll({ group: value });
            }}
            options={groups}
            className="md:flex-1"
          />
          <div className="order-1 flex basis-full flex-wrap items-center gap-3">
            <Segmented
              label="How many"
              value={amount}
              onChange={(value) => {
                setAmount(value);
                roll({ count: Number(value) });
              }}
              options={amounts.map((value) => ({ value, label: value, name: value === "1" ? "One thing" : `${value} things` }))}
              className="max-sm:basis-full sm:w-56"
            />
            <Segmented
              label="Show the things"
              value={hidden ? "guess" : "show"}
              onChange={(value) => {
                setHidden(value === "guess");
                setSlots(slots.map((slot) => ({ ...slot, open: value === "show" })));
              }}
              options={[
                { value: "show", label: "Show" },
                { value: "guess", label: "Keep hidden" },
              ]}
              className="max-sm:basis-full sm:w-64"
            />
            <Button variant="amber" onClick={() => roll()} disabled={slots.every(({ locked }) => locked)} className="max-sm:basis-full sm:ml-auto sm:min-w-44">
              <RefreshCw strokeWidth={1.75} />
              {slots.some(({ locked }) => locked) ? "Roll the others" : "Roll"}
            </Button>
          </div>
        </>
      }
      stage={
        <ul ref={board} data-board className={cn("grid min-h-[calc(var(--side)-3.5rem)] auto-rows-fr gap-2 rounded-panel bg-brand-tint p-2 max-sm:min-h-0 sm:gap-3 sm:p-3", columns[amount])}>
          {slots.map((slot, at) => (
            <Place key={at} slot={slot} at={at} pool={listOf(choice)} large={slots.length <= 3} hiding={hidden} onChange={(part) => change(at, part)} onSwap={() => roll({ only: at })} />
          ))}
        </ul>
      }
      side={
        <>
          <Setting title="What to do with them">
            <ul className="grid gap-3 text-muted-foreground">
              <li>
                <b className="font-medium text-foreground">Draw.</b> Take one thing and two minutes.
              </li>
              <li>
                <b className="font-medium text-foreground">Tell a story.</b> All three have to be in it.
              </li>
              <li>
                <b className="font-medium text-foreground">Guess.</b> Keep them hidden. One person looks and describes it without its name.
              </li>
            </ul>
          </Setting>
          <div className="border-t pt-5 max-lg:hidden pointer-coarse:hidden">
            <Keys rows={[[["Space"], "Roll"]]} />
          </div>
        </>
      }
    >
      <Panel
        title="Everything that came up"
        actions={
          seen.length > 0 && (
            <>
              <CopyButton text={names.join(", ")} label="Copy the names of this round" />
              <ResetButton onClick={() => setSeen([])}>Clear</ResetButton>
            </>
          )
        }
      >
        {seen.length === 0 ? (
          <p className="mt-1 text-muted-foreground">There are {everything.length} things, and each has a drawing. What you have rolled is listed here until you close the page.</p>
        ) : hidden ? (
          <p className="mt-1 text-muted-foreground">The list is covered while you play with hidden things.</p>
        ) : (
          <ul tabIndex={0} aria-label="Everything that came up" className="mt-3 flex max-h-72 flex-wrap gap-2 overflow-y-auto">
            {seen.map((name, at) => (
              <li key={`${seen.length - at}-${name}`} className="flex h-9 items-center rounded-control bg-brand-tint px-3 text-sm font-medium">
                {name}
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </GamePage>
  );
}

const STEP = 55;

function Place({ slot, at, pool, large, hiding, onChange, onSwap }: { slot: Slot; at: number; pool: readonly Thing[]; large: boolean; hiding: boolean; onChange: (part: Partial<Slot>) => void; onSwap: () => void }) {
  const { thing, locked, turn, open } = slot;
  const [tick, setTick] = useState({ turn: 0, step: 0 });
  const steps = 5 + Math.round(at * 1.25);
  const still = tick.turn === turn && tick.step >= steps;
  const done = turn === 0 || still || !open;

  // Other things rush by, and then the new one stays.
  useEffect(() => {
    if (!turn) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const timer = setTimeout(() => setTick({ turn, step: Infinity }));
      return () => clearTimeout(timer);
    }
    let step = 0;
    const timer = setInterval(() => {
      setTick({ turn, step: ++step });
      if (step >= steps) clearInterval(timer);
    }, STEP);
    return () => clearInterval(timer);
  }, [turn, steps]);

  const face = done ? thing : pool[(turn * 31 + at * 17 + (tick.turn === turn ? tick.step : 0) * 7) % pool.length];
  const Icon = face.icon;
  const picture = large ? "size-24 sm:size-32 lg:size-44" : "size-14 sm:size-16 lg:size-20";
  const words = large ? "text-h3 lg:text-h2" : "text-h4";
  const small = "grid size-10 place-items-center rounded-control transition-colors duration-120";

  return (
    <li className={cn("relative grid min-w-0 rounded-control border-2 transition-colors duration-200", locked ? "border-brand-line bg-card" : "border-transparent bg-card", !open && "bg-brand")}>
      {open ? (
        <button type="button" onClick={hiding ? () => onChange({ open: false }) : onSwap} disabled={locked && !hiding} className="group grid min-h-36 place-items-center rounded-[inherit] px-3 pt-9 pb-5 sm:min-h-44">
          <span key={done ? `${turn}-there` : "rolling"} className={cn("grid justify-items-center", large ? "gap-4 lg:gap-6" : "gap-3", done && turn > 0 && "pop-in", !done && "opacity-45")}>
            <Icon aria-hidden className={cn(picture, "text-brand")} strokeWidth={large ? 1.1 : 1.35} absoluteStrokeWidth={false} />
            <span className={cn(words, "text-center leading-tight font-semibold text-balance first-letter:uppercase")}>
              {face.name}
              <span className="sr-only">{hiding ? ", cover it again" : locked ? "" : ", exchange it"}</span>
            </span>
          </span>
        </button>
      ) : (
        <button type="button" onClick={() => onChange({ open: true })} className="grid min-h-36 place-items-center rounded-[inherit] px-3 py-6 text-primary-foreground sm:min-h-44">
          <span className="grid justify-items-center gap-3 font-medium">
            <Eye aria-hidden className={large ? "size-14" : "size-9"} strokeWidth={1.35} />
            Tap to look
          </span>
          <span className="sr-only">, thing {at + 1}</span>
        </button>
      )}
      {open &&
        (hiding ? (
          <EyeOff aria-hidden className="pointer-events-none absolute top-4 right-4 size-5 text-brand-text" strokeWidth={1.75} />
        ) : (
          <button
            type="button"
            aria-pressed={locked}
            aria-label={`Hold ${thing.name}`}
            title={locked ? "Held. Click to let go." : "Hold this one"}
            onClick={() => onChange({ locked: !locked })}
            className={cn(small, "absolute top-1.5 right-1.5", locked ? "bg-brand text-primary-foreground" : "text-tertiary hover:bg-brand-soft hover:text-brand-text")}
          >
            {locked ? <Lock className="size-4.5" /> : <LockOpen className="size-4.5" strokeWidth={1.75} />}
          </button>
        ))}
    </li>
  );
}

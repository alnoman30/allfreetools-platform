"use client";

import { useMemo, useRef, useState } from "react";
import { ArrowRight, Briefcase, Check, Coffee, Laugh, Layers, Pizza, RotateCcw, Scale, ToyBrick } from "lucide-react";

import { useGameKeys } from "@/components/games/controls";
import { GamePage, Keys } from "@/components/games/frame";
import { Chips, Panel, type ChipOption } from "@/components/generators/parts";
import { Segmented, Setting } from "@/components/image/fields";
import { ResetButton } from "@/components/time/parts";
import { CopyButton } from "@/components/units/parts";
import { Button } from "@/components/ui/button";
import { dilemmas, type Dilemma, type DilemmaGroup } from "@/data/would-you-rather";
import { play } from "@/lib/games/sounds";
import { newDeck, nextCard, type Deck } from "@/lib/generators/deck";
import { randomBelow } from "@/lib/random";
import { cn } from "@/lib/utils";

type Choice = "all" | DilemmaGroup;
type Votes = readonly [number, number];

const groups: readonly ChipOption<Choice>[] = [
  { value: "all", label: "All", icon: Layers },
  { value: "funny", label: "Funny", icon: Laugh },
  { value: "food", label: "Food", icon: Pizza },
  { value: "everyday", label: "Everyday", icon: Coffee },
  { value: "kids", label: "For kids", icon: ToyBrick },
  { value: "work", label: "Work", icon: Briefcase },
  { value: "hard", label: "Hard ones", icon: Scale },
];
const everything = (Object.keys(dilemmas) as DilemmaGroup[]).flatMap((group) => dilemmas[group]);
const listOf = (choice: Choice): readonly Dilemma[] => (choice === "all" ? everything : dilemmas[choice]);

/** The first one everybody sees, before the deck is shuffled. */
const first: Dilemma = dilemmas.funny[4];
const sides = [
  { paint: "bg-brand text-primary-foreground", pale: "bg-[color-mix(in_oklab,var(--bg-brand)_72%,white)] text-primary-foreground", badge: "bg-card text-foreground" },
  { paint: "bg-amber text-on-amber", pale: "bg-[color-mix(in_oklab,var(--bg-accent)_42%,white)] text-on-amber", badge: "bg-foreground text-background" },
] as const;
const none: Votes = [0, 0];
/** A side never gets so narrow that its words do not fit. */
const kept = (share: number) => Math.min(64, Math.max(36, share));
const say = ([a, b]: Dilemma) => `Would you rather ${a} or ${b}?`;

interface Played {
  id: number;
  pair: Dilemma;
  votes: Votes;
}

/** Two choices, side by side. One person picks, or a whole group votes and sees how it is divided. */
export function WouldYouRather() {
  const [mode, setMode] = useState<"one" | "group">("one");
  const [choice, setChoice] = useState<Choice>("all");
  const [deck, setDeck] = useState<Deck>();
  const [votes, setVotes] = useState<Votes>(none);
  const [round, setRound] = useState(1);
  const [played, setPlayed] = useState<readonly Played[]>([]);
  const board = useRef<HTMLDivElement>(null);

  const cards = useMemo(() => listOf(choice), [choice]);
  const pair = deck ? cards[deck.order[deck.at]] : first;
  const total = votes[0] + votes[1];
  const share = total ? Math.round((votes[0] / total) * 100) : 50;
  const shares = [share, 100 - share] as const;

  function vote(side: 0 | 1) {
    if (mode === "one") {
      const same = votes[side] === 1;
      setVotes(same ? none : side ? [0, 1] : [1, 0]);
      play(same ? "answer" : "join", { speed: side ? 1.26 : 1 });
    } else {
      setVotes(side ? [votes[0], votes[1] + 1] : [votes[0] + 1, votes[1]]);
      play("join", { speed: side ? 1.26 : 1 });
    }
  }
  function next(to: Choice = choice) {
    if (total) setPlayed([{ id: round, pair, votes }, ...played].slice(0, 100));
    setVotes(none);
    setRound(round + 1);
    const list = listOf(to);
    if (deck && to === choice) return setDeck(nextCard(deck, randomBelow));
    let fresh = newDeck(list.length, randomBelow);
    // The one on the screen does not come up twice in a row.
    if (list[fresh.order[0]] === pair) fresh = nextCard(fresh, randomBelow);
    setChoice(to);
    setDeck(fresh);
  }

  useGameKeys(board, (key, event) => {
    if (event.repeat) return key === " " || key === "1" || key === "2" ? undefined : false;
    if (key === "1" || key === "ArrowLeft") vote(0);
    else if (key === "2" || key === "ArrowRight") vote(1);
    else if (key === " " || key === "Enter") next();
    else return false;
  });

  return (
    <GamePage
      sample={() => play("join")}
      options={
        <>
          <Chips label="Kind of question" value={choice} onChange={(value) => next(value)} options={groups} className="md:flex-1" />
          <Segmented
            label="Who is playing?"
            value={mode}
            onChange={(value) => {
              setMode(value);
              setVotes(none);
            }}
            options={[
              { value: "one", label: "Just me" },
              { value: "group", label: "A group votes" },
            ]}
            className="max-xl:order-1 max-xl:basis-full xl:w-64"
          />
        </>
      }
      stage={
        <div ref={board} data-board>
          <h2 className="mb-3 text-center text-[clamp(1.375rem,3cqw,2rem)] leading-tight font-bold tracking-[-0.02em]">Would you rather…</h2>
          <div key={round} className="relative flex min-h-[calc(var(--side)-6.75rem)] gap-2 max-md:min-h-120 max-md:flex-col">
            {([0, 1] as const).map((side) => {
              const mine = votes[side] > 0;
              const behind = total > 0 && votes[side] < votes[1 - side];
              return (
                <button
                  key={side}
                  type="button"
                  aria-pressed={mode === "one" ? mine : undefined}
                  onClick={() => vote(side)}
                  className={cn(
                    "relative grid min-h-0 min-w-0 basis-0 place-items-center overflow-hidden rounded-panel transition-[flex-grow,background-color] duration-500 ease-lift focus-visible:-outline-offset-6",
                    behind ? sides[side].pale : sides[side].paint,
                    side ? "side-in-b" : "side-in-a",
                  )}
                  style={{ flexGrow: kept(shares[side]) }}
                >
                  <span className={cn("grid justify-items-center gap-2 px-5 sm:gap-4 sm:px-14", side ? "max-md:pt-6" : "max-md:pb-6")}>
                    <span className="text-[clamp(1.375rem,3.1cqw,2.75rem)] leading-[1.14] font-bold tracking-[-0.02em] text-balance">{pair[side]}</span>
                    {mode === "one" && mine && (
                      <span className={cn("pop-in grid size-12 place-items-center rounded-full", sides[side].badge)}>
                        <Check className="size-6" strokeWidth={2.5} />
                      </span>
                    )}
                    {mode === "group" && total > 0 && (
                      <span className="flex items-baseline gap-2.5">
                        <span key={votes[side]} className="bump text-[clamp(1.75rem,4cqw,3rem)] leading-none font-bold tabular-nums">
                          {votes[side]}
                        </span>
                        <span className="text-h4 font-medium tabular-nums">{shares[side]}%</span>
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
            <Or share={kept(share)} />
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            {mode === "group" && (
              <Button variant="outline" disabled={!total} onClick={() => setVotes(none)} className="max-sm:flex-1 max-sm:px-3">
                <RotateCcw strokeWidth={1.75} />
                Vote again
              </Button>
            )}
            <Button variant="amber" onClick={() => next()} className="max-sm:flex-1 sm:min-w-52">
              Next question
              <ArrowRight strokeWidth={1.75} />
            </Button>
          </div>
          <p aria-live="polite" className="sr-only">
            {say(pair)} {mode === "group" && total > 0 && `${votes[0]} to ${votes[1]}`}
          </p>
        </div>
      }
      side={
        <>
          <Setting title="With a group">
            <p className="text-muted-foreground">Choose “A group votes” and put the page where all can see it. Everyone taps once on the side they would take, and the larger side grows.</p>
          </Setting>
          <div className="border-t pt-5 max-lg:hidden pointer-coarse:hidden">
            <Keys
              rows={[
                [["1"], "Left side"],
                [["2"], "Right side"],
                [["Space"], "Next question"],
              ]}
            />
          </div>
        </>
      }
    >
      <Panel
        title="What you chose"
        actions={
          played.length > 0 && (
            <>
              <CopyButton text={played.map(({ pair, votes }) => `${say(pair)} ${votes[0] + votes[1] > 1 ? `${votes[0]} to ${votes[1]}` : votes[0] ? pair[0] : pair[1]}`).join("\n")} label="Copy the list" />
              <ResetButton onClick={() => setPlayed([])}>Clear</ResetButton>
            </>
          )
        }
      >
        {played.length === 0 ? (
          <p className="mt-1 text-muted-foreground">Your answers gather here as you go on to the next question. They are gone when you close the page.</p>
        ) : (
          <ul tabIndex={0} aria-label="What you chose" className="mt-2 max-h-112 overflow-y-auto">
            {played.map(({ id, pair, votes }) => {
              const many = votes[0] + votes[1] > 1;
              const tie = votes[0] === votes[1];
              const best = votes[0] > votes[1] ? 0 : 1;
              return (
                <li key={id} className="flex min-h-14 items-center justify-between gap-4 border-b py-2.5 last:border-b-0">
                  <span className="min-w-0">
                    <span className="block font-medium text-pretty">{tie ? `A tie: ${pair[0]}, or ${pair[1]}` : pair[best]}</span>
                    {!tie && <span className="block text-sm text-pretty text-muted-foreground">rather than {pair[1 - best]}</span>}
                  </span>
                  {many && <span className="shrink-0 font-semibold tabular-nums">{tie ? `${votes[0]} to ${votes[1]}` : `${votes[best]} to ${votes[1 - best]}`}</span>}
                </li>
              );
            })}
          </ul>
        )}
      </Panel>
    </GamePage>
  );
}

/** The word between the two sides. It moves along with the line between them. */
function Or({ share }: { share: number }) {
  return (
    <span aria-hidden style={{ "--share": `${share}%` } as React.CSSProperties} className="pointer-events-none absolute top-1/2 left-1/2 grid size-12 -translate-1/2 place-items-center rounded-full bg-card font-bold transition-[top,left] duration-500 ease-lift max-md:top-(--share) md:size-20 md:text-h3 md:left-(--share)">
      or
    </span>
  );
}

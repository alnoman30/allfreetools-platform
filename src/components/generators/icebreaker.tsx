"use client";

import { useId, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Briefcase, Copy, Check, GraduationCap, HeartHandshake, House, Layers, PartyPopper, Timer } from "lucide-react";

import { useGameKeys, useSwipe } from "@/components/games/controls";
import { GamePage, Keys } from "@/components/games/frame";
import { Chips, type ChipOption } from "@/components/generators/parts";
import { HeartButton, KeptPanel, useFavorites } from "@/components/generators/saved";
import { Setting } from "@/components/image/fields";
import { Button } from "@/components/ui/button";
import { icebreakers, type IcebreakerGroup } from "@/data/icebreakers";
import { play } from "@/lib/games/sounds";
import { lastCard, newDeck, nextCard, type Deck } from "@/lib/generators/deck";
import { randomBelow } from "@/lib/random";
import { useSaved } from "@/lib/use-saved";
import { cn } from "@/lib/utils";

type Choice = "all" | IcebreakerGroup;

const groups: readonly ChipOption<Choice>[] = [
  { value: "all", label: "All", icon: Layers },
  { value: "work", label: "Work", icon: Briefcase },
  { value: "friends", label: "Friends", icon: PartyPopper },
  { value: "class", label: "Class", icon: GraduationCap },
  { value: "family", label: "Family", icon: House },
  { value: "quick", label: "Quick ones", icon: Timer },
  { value: "deep", label: "Go deeper", icon: HeartHandshake },
];
const nameOf = (group: Choice) => groups.find(({ value }) => value === group)!;

const everything = (Object.keys(icebreakers) as IcebreakerGroup[]).flatMap((group) => icebreakers[group].map((text) => ({ group, text })));
export const QUESTION_COUNT = everything.length;

const peopleIn = (text: string | null) =>
  (text ?? "")
    .split(/[,\n]/)
    .map((name) => name.trim())
    .filter(Boolean)
    .slice(0, 60);

/** One question at a time from a shuffled deck. A question comes back only after all the others were shown. */
export function Icebreaker() {
  const id = useId();
  const [choice, setChoice] = useState<Choice>("all");
  const [deck, setDeck] = useState<Deck>();
  const [way, setWay] = useState<"next" | "back">("next");
  const [gone, setGone] = useState<{ id: number; text: string; group: IcebreakerGroup }>();
  const [copied, setCopied] = useState<string>();
  const [names, saveNames] = useSaved("allfreetools.icebreaker.names");
  const [turn, setTurn] = useState<{ name?: string; had: readonly string[] }>({ had: [] });
  const favorites = useFavorites("allfreetools.icebreaker");
  const board = useRef<HTMLDivElement>(null);

  const cards = useMemo(() => (choice === "all" ? everything : everything.filter(({ group }) => group === choice)), [choice]);
  const card = deck && cards[deck.order[deck.at]];

  function callSomeone() {
    const people = peopleIn(names);
    if (!people.length) return setTurn({ had: [] });
    const waiting = people.filter((name) => !turn.had.includes(name));
    // Everyone had a turn: a new round, without the same person twice in a row.
    const pool = waiting.length ? waiting : people.length > 1 ? people.filter((name) => name !== turn.name) : people;
    const name = pool[randomBelow(pool.length)];
    setTurn({ name, had: waiting.length ? [...turn.had, name] : [name] });
  }
  function next() {
    if (card) setGone({ id: (gone?.id ?? 0) + 1, ...card });
    setWay("next");
    setDeck(deck ? nextCard(deck, randomBelow) : newDeck(cards.length, randomBelow));
    callSomeone();
    play("tap", { speed: 1.25 });
  }
  function back() {
    if (!deck?.at) return;
    setGone(undefined);
    setWay("back");
    setDeck(lastCard(deck));
    play("tap");
  }
  function choose(value: Choice) {
    setChoice(value);
    setGone(undefined);
    setWay("next");
    if (deck) setDeck(newDeck(value === "all" ? everything.length : icebreakers[value].length, randomBelow));
    play("tap", { speed: 1.25 });
  }

  useGameKeys(board, (key, event) => {
    if (key === "ArrowRight" || key === " ") {
      if (!event.repeat) next();
    } else if (key === "ArrowLeft") back();
    else return false;
  });
  useSwipe(board, (direction) => {
    if (direction === "left") next();
    if (direction === "right") back();
  });

  return (
    <GamePage
      sample={() => play("tap", { speed: 1.25 })}
      options={<Chips label="Kind of question" value={choice} onChange={choose} options={groups} className="md:flex-1" />}
      stage={
        <div className="flex min-h-[min(var(--side),105cqw)] flex-col items-center justify-center gap-6 overflow-hidden rounded-panel bg-brand-tint px-4 py-8 sm:px-8 lg:gap-8">
          <div ref={board} data-board className="relative w-full max-w-220 touch-pan-y">
            {/* The rest of the deck */}
            <div aria-hidden className="absolute inset-0 translate-y-3 rotate-[1.6deg] rounded-panel bg-[color-mix(in_oklab,var(--bg-brand)_22%,white)]" />
            <div aria-hidden className="absolute inset-0 translate-y-1.5 rotate-[-1.2deg] rounded-panel bg-[color-mix(in_oklab,var(--bg-brand)_38%,white)]" />
            {card ? (
              <article key={`${choice}-${deck.at}-${card.text}`} className={cn("relative flex min-h-76 flex-col rounded-panel bg-card p-4 sm:min-h-88 sm:p-6", way === "next" ? "card-up" : "card-back")}>
                <CardHead group={card.group} count={`${deck.at + 1} of ${cards.length}`} />
                <p aria-live="polite" className="my-auto px-2 py-4 text-center text-[clamp(1.625rem,5.2cqw,3.25rem)] leading-[1.14] font-bold tracking-[-0.025em] text-balance sm:px-6">
                  {card.text}
                </p>
                <div className="flex min-h-11 items-center justify-between gap-3">
                  <p className="min-w-0 truncate text-h4 font-semibold text-brand-text">{turn.name && `${turn.name} starts`}</p>
                  <div className="-mr-2 flex">
                    <button
                      type="button"
                      aria-label={copied === card.text ? "Copied" : "Copy the question"}
                      title="Copy the question"
                      onClick={() => navigator.clipboard.writeText(card.text).then(() => setCopied(card.text), () => undefined)}
                      className="grid size-11 place-items-center rounded-control text-brand-text transition-colors duration-120 hover:bg-brand-soft/70"
                    >
                      {copied === card.text ? <Check className="size-5 text-success" /> : <Copy className="size-5" strokeWidth={1.75} />}
                    </button>
                    <HeartButton item={card.text} favorites={favorites} />
                  </div>
                </div>
              </article>
            ) : (
              <button type="button" onClick={next} className="relative grid min-h-76 w-full place-items-center rounded-panel bg-brand p-6 text-primary-foreground focus-visible:outline-offset-4 sm:min-h-88">
                <span className="grid justify-items-center gap-5">
                  <Bubbles />
                  <span className="text-[clamp(1.5rem,4cqw,2.5rem)] leading-tight font-bold tracking-[-0.025em] text-balance">{cards.length} questions, shuffled</span>
                </span>
              </button>
            )}
            {gone && (
              <div key={gone.id} aria-hidden className="card-away pointer-events-none absolute inset-0 flex flex-col rounded-panel bg-brand-soft p-4 sm:p-6">
                <CardHead group={gone.group} />
                <p className="my-auto px-2 py-4 text-center text-[clamp(1.625rem,5.2cqw,3.25rem)] leading-[1.14] font-bold tracking-[-0.025em] text-balance sm:px-6">{gone.text}</p>
              </div>
            )}
          </div>
          <div className="flex w-full max-w-100 gap-3">
            <Button variant="outline" size="icon" aria-label="Back to the last question" title="Back" disabled={!deck?.at} onClick={back}>
              <ArrowLeft strokeWidth={1.75} />
            </Button>
            <Button variant="amber" onClick={next} className="flex-1">
              {card ? "Next question" : "Draw a question"}
              <ArrowRight strokeWidth={1.75} />
            </Button>
          </div>
        </div>
      }
      side={
        <>
          <Setting title="Who goes first?" hint="Type the names of your group, and each card calls on someone. Everybody gets a turn before a name comes back.">
            <label htmlFor={id} className="sr-only">
              Names, separated by commas
            </label>
            <textarea
              id={id}
              rows={3}
              value={names ?? ""}
              placeholder="Maya, Sam, Priya, Leo"
              onChange={(event) => {
                saveNames(event.target.value || null);
                setTurn({ had: [] });
              }}
              className="block w-full resize-y rounded-control border border-input bg-background px-3.5 py-2.5 transition-colors duration-120 placeholder:text-tertiary/80 hover:border-brand-line"
            />
          </Setting>
          <div className="border-t pt-5 max-lg:hidden pointer-coarse:hidden">
            <Keys
              rows={[
                [["→"], "Next question"],
                [["←"], "Back"],
              ]}
            />
          </div>
        </>
      }
    >
      <KeptPanel large title="Questions you kept" empty="Tap the heart on a card to keep it here, in this browser. That way you can prepare a meeting or an evening in advance." favorites={favorites} />
    </GamePage>
  );
}

function CardHead({ group, count }: { group: IcebreakerGroup; count?: string }) {
  const { label, icon: Icon } = nameOf(group);
  return (
    <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
      <span className="flex items-center gap-2 font-medium">
        {Icon && <Icon className="size-4.5 text-brand-text" strokeWidth={1.75} />}
        {label}
      </span>
      {count && <span className="tabular-nums">{count}</span>}
    </div>
  );
}

/** Two speech bubbles. */
function Bubbles() {
  return (
    <svg aria-hidden viewBox="0 0 120 76" className="w-28 sm:w-36">
      <path d="M8 4H70a6 6 0 0 1 6 6V40a6 6 0 0 1-6 6H30L16 58V46H8a6 6 0 0 1-6-6V10A6 6 0 0 1 8 4Z" fill="#fff" />
      <path d="M84 24h28a6 6 0 0 1 6 6V58a6 6 0 0 1-6 6h-6V74L92 64H50a6 6 0 0 1-6-6V54H70a14 14 0 0 0 14-14Z" fill="#ffc247" />
    </svg>
  );
}

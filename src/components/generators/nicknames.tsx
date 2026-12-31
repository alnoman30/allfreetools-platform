"use client";

import { useId, useState } from "react";
import { Gamepad2, Heart, Laugh, Layers, Scissors, Zap } from "lucide-react";

import { GamePage } from "@/components/games/frame";
import { NameStage } from "@/components/generators/name-stage";
import { Chips, type ChipOption } from "@/components/generators/parts";
import { KeptPanel, useFavorites } from "@/components/generators/saved";
import { Setting } from "@/components/image/fields";
import { play } from "@/lib/games/sounds";
import { shuffled } from "@/lib/generators/deck";
import { allMakers, firstOrder, nicknames, partsOf, type NicknameStyle } from "@/lib/generators/nicknames";
import { randomBelow } from "@/lib/random";

type Choice = "all" | NicknameStyle;

const styles: readonly ChipOption<Choice>[] = [
  { value: "all", label: "All", icon: Layers },
  { value: "short", label: "Short", icon: Scissors },
  { value: "cute", label: "Cute", icon: Heart },
  { value: "cool", label: "Cool", icon: Zap },
  { value: "funny", label: "Funny", icon: Laugh },
  { value: "gamer", label: "Gamer", icon: Gamepad2 },
];
const names: Record<NicknameStyle, string> = { short: "Short", cute: "Cute", cool: "Cool", funny: "Funny", gamer: "Gamer" };
const examples = ["Alexander", "Sofia", "Benjamin", "Maya"];
const COUNT = 12;

const box = "h-11 w-full min-w-0 rounded-control border border-input bg-background px-4 transition-colors duration-120 placeholder:text-tertiary/80 hover:border-brand-line";

/** Turns a name into nicknames while someone types. */
export function Nicknames() {
  const id = useId();
  const [name, setName] = useState("");
  const [like, setLike] = useState("");
  const [style, setStyle] = useState<Choice>("all");
  const [order, setOrder] = useState<readonly number[]>(firstOrder);
  const [page, setPage] = useState(0);
  const [round, setRound] = useState(0);
  const [chosen, setChosen] = useState(0);
  const favorites = useFavorites("allfreetools.nicknames");

  const parts = partsOf(name, like);
  const ideas = parts ? nicknames(parts, style, order) : [];
  const pages = Math.max(1, Math.ceil(ideas.length / COUNT));
  const start = (page % pages) * COUNT;
  // The last page is filled up from the front, so it is never nearly empty.
  const shown = [...ideas.slice(start, start + COUNT), ...ideas.slice(0, Math.max(0, start + COUNT - ideas.length))].slice(0, Math.min(COUNT, ideas.length));

  function more() {
    if (page + 1 >= pages) {
      setOrder(shuffled(allMakers.length, randomBelow));
      setPage(0);
    } else setPage(page + 1);
    setRound(round + 1);
    setChosen(0);
    play("tap", { speed: 1.25 });
  }

  return (
    <GamePage
      sample={() => play("tap", { speed: 1.25 })}
      options={
        <>
          <div className="min-w-0 flex-1 max-sm:w-0 sm:max-w-68">
            <label htmlFor={`${id}name`} className="sr-only">
              Your name
            </label>
            <input id={`${id}name`} maxLength={40} autoComplete="off" value={name} placeholder="Type a name" onChange={(event) => setName(event.target.value)} className={box} />
          </div>
          <div className="min-w-0 max-sm:order-1 max-sm:basis-full sm:max-w-68 sm:flex-1">
            <label htmlFor={`${id}like`} className="sr-only">
              Something you like
            </label>
            <input id={`${id}like`} maxLength={40} autoComplete="off" value={like} placeholder="Something you like: coffee" onChange={(event) => setLike(event.target.value)} className={box} />
          </div>
          <div className="flex min-w-0 max-xl:order-1 max-xl:basis-full">
            <Chips
              label="Kind of nickname"
              value={style}
              onChange={(value) => {
                setStyle(value);
                setPage(0);
                setRound(round + 1);
                setChosen(0);
                play("tap", { speed: 1.25 });
              }}
              options={styles}
              className="flex-1"
            />
          </div>
        </>
      }
      stage={
        <NameStage
          round={round}
          items={shown.map(({ text, style: own }) => ({ name: text, note: style === "all" ? names[own] : undefined }))}
          chosen={Math.min(chosen, Math.max(0, shown.length - 1))}
          onChoose={setChosen}
          favorites={favorites}
          more="More ideas"
          onMore={more}
          head={
            <p className="bg-brand px-4 py-4 text-center text-h3 font-bold tracking-[-0.01em] text-primary-foreground sm:py-6 sm:text-h2">
              Hello, call me
            </p>
          }
          empty={
            <div className="grid justify-items-center gap-4">
              <p className="text-[clamp(1.75rem,5cqw,3rem)] leading-tight font-bold tracking-[-0.03em] text-tertiary">Your nickname</p>
              <p className="flex flex-wrap items-center justify-center gap-2 text-muted-foreground">
                Type a name, or try
                {examples.map((example) => (
                  <button key={example} type="button" onClick={() => setName(example)} className="h-9 rounded-control bg-brand-soft px-3 text-sm font-medium text-brand-text transition-colors duration-120 hover:bg-[color-mix(in_oklab,var(--bg-brand)_24%,white)]">
                    {example}
                  </button>
                ))}
              </p>
            </div>
          }
        />
      }
      side={
        <Setting title="Better ideas">
          <p className="text-muted-foreground">Add something the person likes, such as coffee, cats or chess. Some of the ideas will use it. A last name or a middle name works too.</p>
        </Setting>
      }
    >
      <KeptPanel title="Nicknames you kept" empty="Tap the heart on the badge to keep a nickname here, in this browser." favorites={favorites} />
    </GamePage>
  );
}

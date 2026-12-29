"use client";

import { useEffect, useEffectEvent, useId, useRef, useState, useSyncExternalStore } from "react";
import { Check, RotateCcw, Share2, Trophy, Volume2, VolumeX } from "lucide-react";

import { Coin, Face, FLIGHT, type CoinHandle } from "@/components/coin/coin";
import { DotField } from "@/components/coin/dot-field";
import { WinningTail } from "@/components/coin/win";
import { NumberField, Segmented, Setting } from "@/components/image/fields";
import { Button } from "@/components/ui/button";
import {
  addFlips,
  DEFAULT_NAMES,
  emptyScore,
  matchLine,
  matchWinner,
  matchWins,
  MAX_COINS,
  NAME_LENGTH,
  setupFromHash,
  setupToHash,
  shares,
  SHOWN_COINS,
  sideNames,
  type BestOf,
  type Mode,
  type Pair,
  type Score,
  type Setup,
  type Side,
} from "@/lib/coin/game";
import { play, setSound, useSound } from "@/lib/coin/sound";
import { randomBits } from "@/lib/random";
import { cn } from "@/lib/utils";

const SIDES = [0, 1] as const;
const ideas: readonly Pair<string>[] = [DEFAULT_NAMES, ["Yes", "No"], ["You", "Me"]];
const amounts = [2, 5, 10, 100, 1000] as const;
/** Coins that are tossed together land one shortly after the other. */
const STAGGER = 55;
/** After the last flip of a match: time to see it, then time for the tail to open. */
const PAUSE = 650;
const PARTY = 900;

const number = (value: number) => value.toLocaleString("en-US");
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** The setup in the address, for people who open a shared link. */
function useSharedSetup() {
  const hash = useSyncExternalStore(
    (onChange) => {
      window.addEventListener("hashchange", onChange);
      return () => window.removeEventListener("hashchange", onChange);
    },
    () => window.location.hash,
    () => "",
  );
  return setupFromHash(hash);
}

interface Result {
  title: string;
  note?: string;
  /** The side that came up, when there is one. */
  side?: Side;
}

export function FlipACoin({ aside }: { aside: React.ReactNode }) {
  const shared = useSharedSetup();
  const [own, setOwn] = useState<Setup>();
  const setup = own ?? shared;
  const { mode, best } = setup;
  const names = sideNames(setup.names);
  const coins = mode === "many" ? setup.coins : 1;

  const [score, setScore] = useState<Score>(emptyScore);
  /** The flips of the match so far. */
  const [match, setMatch] = useState<readonly Side[]>([]);
  const [champion, setChampion] = useState<Side>();
  const [result, setResult] = useState<Result>();
  const [thrown, setThrown] = useState<Uint8Array>();
  const [busy, setBusy] = useState(false);
  const [landings, setLandings] = useState(0);

  const stage = useRef<HTMLDivElement>(null);
  const handles = useRef<(CoinHandle | null)[]>([]);
  /** Goes up when a toss is dropped, so that a late landing changes nothing. */
  const round = useRef(0);
  const lastPress = useRef(0);

  /** All flips of the match are done. The coin then rests until someone starts a new match. */
  const over = mode === "best" && match.length === Number(best);

  /** Clears the table, but not the score. */
  function clearTable() {
    round.current++;
    setBusy(false);
    setMatch([]);
    setChampion(undefined);
    setResult(undefined);
    setThrown(undefined);
  }

  function change(next: Partial<Setup>) {
    setOwn({ ...setup, ...next });
    if (!next.names) clearTable();
  }

  async function flip() {
    if (busy || over) return;
    const turn = ++round.current;
    setBusy(true);
    setResult(undefined);

    // The result is decided here. Everything after this line only shows it.
    const sides = randomBits(coins);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const asCoins = coins <= SHOWN_COINS;
    const flight = still ? 0 : FLIGHT;

    play("toss");
    if (asCoins) {
      sides.forEach((side, index) => {
        const delay = still ? 0 : index * STAGGER;
        handles.current[index]?.flip(side as Side, delay);
        play("land", { after: (flight + delay) / 1000, volume: coins === 1 ? 1 : 0.55, speed: coins === 1 ? 1 : 0.94 + ((index * 7) % 10) * 0.014 });
      });
      await wait(flight + (still ? 0 : (coins - 1) * STAGGER));
    } else {
      setThrown(sides);
      for (let i = 0; i < 9; i++) play("land", { after: 0.12 + i * 0.075, volume: 0.32, speed: 0.92 + ((i * 7) % 10) * 0.018 });
      await wait(still ? 0 : 760);
    }
    if (round.current !== turn) return;

    const total = addFlips(score, sides);
    setScore(total);
    setLandings((count) => count + 1);

    if (coins > 1) {
      setBusy(false);
      const { count } = addFlips(emptyScore, sides);
      const [first, second] = shares(count);
      const lead = count[0] === count[1] ? undefined : count[0] > count[1] ? 0 : 1;
      setResult({
        title: `${number(count[0])} ${names[0]}, ${number(count[1])} ${names[1]}`,
        note: lead === undefined ? "Exactly even" : `${lead ? second : first}% ${names[lead]}`,
      });
      return;
    }

    const side = sides[0] as Side;
    if (mode === "best") {
      const after = [...match, side];
      const won = matchWinner(after, best);
      setMatch(after);
      if (won === undefined) {
        setBusy(false);
        setResult({ side, title: names[side], note: matchLine(after, best, names) });
        return;
      }
      setResult({ side, title: names[side], note: "That was the last flip" });
      await wait(still ? 0 : PAUSE);
      if (round.current !== turn) return;
      const wins = matchWins(after);
      play("win");
      handles.current[0]?.present(won);
      setChampion(won);
      setLandings((count) => count + 1);
      setResult({ side: won, title: `${names[won]} it is`, note: `${wins[won]} to ${wins[1 - won]} in best of ${best}` });
      // A new match can only start once people have seen who won this one.
      await wait(still ? 0 : PARTY);
      if (round.current === turn) setBusy(false);
      return;
    }
    setBusy(false);
    setResult({ side, title: names[side], note: total.run.length > 2 ? `${total.run.length} times in a row` : undefined });
  }

  /** The large button: the next flip, or a clean start when the match is over. */
  function press({ timeStamp }: { timeStamp: number }) {
    const sincePress = timeStamp - lastPress.current;
    lastPress.current = timeStamp;
    if (busy) return;
    if (!over) void flip();
    // Someone who keeps tapping fast should not run past the winner into a new match.
    else if (sincePress > 500) clearTable();
  }

  // The space bar works like the button, as long as the coin is in view and nothing else needs the key.
  const onSpace = useEffectEvent((event: KeyboardEvent) => {
    if (event.key !== " " || event.repeat || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    if (event.target instanceof Element && event.target.closest("input, textarea, select, button, a, summary, [role], [contenteditable]")) return;
    const box = stage.current?.getBoundingClientRect();
    if (!box || box.bottom < 120 || box.top > window.innerHeight - 120 || document.querySelector("[role=dialog], [role=alertdialog]")) return;
    event.preventDefault();
    press(event);
  });
  useEffect(() => {
    const listener = (event: KeyboardEvent) => onSpace(event);
    document.addEventListener("keydown", listener);
    return () => document.removeEventListener("keydown", listener);
  }, []);

  const label = coins > 1 ? `Flip ${number(coins)} coins` : mode !== "best" ? "Flip the coin" : over ? "New match" : `Flip ${match.length + 1} of ${best}`;

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem] lg:grid-rows-[auto_1fr] xl:grid-cols-[minmax(0,1fr)_23.75rem] xl:gap-6">
      <div ref={stage} className="overflow-hidden rounded-panel border border-input bg-card">
        <Board names={names} count={mode === "best" ? matchWins(match) : score.count} side={result?.side} champion={champion} />

        {/* A match leaves room for the winner's tail below the row of flips. */}
        <div className={cn("relative bg-brand-tint px-4 pb-6 md:px-6 md:pb-8", mode === "best" ? "pt-20" : "pt-14")}>
          {mode === "best" && <Slots match={match} best={best} />}
          <SoundButton />
          {/* The whole table flips the coin. Keyboards and screen readers use the button below. */}
          <div onClick={flip} className={cn("relative mx-auto grid h-62 max-w-170 place-items-center", mode === "best" ? "md:h-64" : "md:h-68", !busy && !over && "cursor-pointer")}>
            {coins === 1 ? (
              <span className="relative block size-46 md:size-52">
                {champion !== undefined && <WinningTail side={champion} />}
                {landings > 0 && result?.side !== undefined && (
                  <span key={landings} aria-hidden className={cn("coin-ripple absolute inset-0 rounded-full border-4", result.side ? "border-brand-line" : "border-amber")} />
                )}
                <Coin
                  key="one"
                  ref={(handle) => {
                    handles.current[0] = handle;
                  }}
                  shadow
                />
              </span>
            ) : coins <= SHOWN_COINS ? (
              <Table key={coins} coins={coins} handles={handles} />
            ) : (
              <DotField key={coins} coins={coins} sides={thrown} label={result ? result.title : `${number(coins)} coins`} />
            )}
          </div>

          <div role="status" className="mt-5 flex min-h-19 flex-col items-center justify-center text-center md:mt-7">
            {result ? (
              <>
                <p className={cn("max-w-full font-semibold text-balance break-words", result.title.length > 14 ? "text-h3 md:text-h2" : "text-h2 md:text-h1")}>{result.title}</p>
                {result.note && <p className="mt-1 text-muted-foreground">{result.note}</p>}
              </>
            ) : (
              <p className="text-lead text-muted-foreground">{busy ? <span aria-hidden>In the air…</span> : `${names[0]} or ${names[1]}?`}</p>
            )}
          </div>

          <div className="mt-4 flex flex-col items-center gap-3">
            {/* It stays in place and keeps the focus while the coin is in the air. */}
            <Button className="h-14 w-full max-w-80 text-h4" onClick={press}>
              {label}
            </Button>
            <p className="text-sm text-tertiary pointer-coarse:hidden">or press the space bar</p>
          </div>
        </div>
      </div>

      <div className="lg:row-span-2">
        <div className="rounded-panel border border-input bg-card p-5">
          <Setting title="Name the sides">
            <div className="grid gap-2">
              {SIDES.map((side) => (
                <NameField
                  key={side}
                  side={side}
                  value={setup.names[side]}
                  onChange={(name) => change({ names: side ? [setup.names[0], name] : [name, setup.names[1]] })}
                />
              ))}
            </div>
            <div role="group" aria-label="Ready names" className="mt-3 flex flex-wrap gap-2">
              {ideas.map((idea) => {
                const chosen = idea[0] === names[0] && idea[1] === names[1];
                return (
                  <button
                    key={idea[0]}
                    type="button"
                    aria-pressed={chosen}
                    onClick={() => change({ names: idea === DEFAULT_NAMES ? ["", ""] : idea })}
                    className={cn(
                      "h-9 rounded-control border px-3 text-sm font-medium transition-colors duration-120",
                      chosen ? "border-brand-line bg-brand-tint text-brand-text" : "border-border hover:border-brand-line",
                    )}
                  >
                    {idea[0]} or {idea[1]}
                  </button>
                );
              })}
            </div>
          </Setting>

          <Setting title="How to play">
            <Segmented<Mode>
              label="How to play"
              value={mode}
              onChange={(next) => change({ mode: next })}
              options={[
                { value: "one", label: "One flip" },
                { value: "best", label: "Best of" },
                { value: "many", label: "Many", name: "Many coins" },
              ]}
            />
            {mode === "best" && (
              <div className="mt-3">
                <Segmented<BestOf>
                  label="Flips in the match"
                  value={best}
                  onChange={(next) => change({ best: next })}
                  options={(["3", "5", "7"] as const).map((value) => ({ value, label: `Best of ${value}` }))}
                />
                <p className="mt-2 text-sm text-tertiary">{best} flips. The side that comes up most wins the match.</p>
              </div>
            )}
            {mode === "many" && (
              <div className="mt-3">
                <div role="group" aria-label="Coins at once" className="grid grid-cols-5 gap-1.5">
                  {amounts.map((amount) => (
                    <button
                      key={amount}
                      type="button"
                      aria-pressed={setup.coins === amount}
                      onClick={() => change({ coins: amount })}
                      className={cn(
                        "h-10 rounded-control border text-sm font-medium transition-colors duration-120",
                        setup.coins === amount ? "border-brand-line bg-brand-tint text-brand-text" : "border-border hover:border-brand-line",
                      )}
                    >
                      {number(amount)}
                    </button>
                  ))}
                </div>
                <NumberField label={`Or your own number, up to ${number(MAX_COINS)}`} value={setup.coins} onChange={(amount) => change({ coins: amount })} min={2} max={MAX_COINS} unit="coins" className="mt-3" />
              </div>
            )}
          </Setting>

          <Setting title="Play with a friend">
            <ShareButton setup={setup} />
          </Setting>
        </div>
        <div className="mt-5 max-lg:hidden">{aside}</div>
      </div>

      <Stats
        names={names}
        score={score}
        onReset={() => {
          clearTable();
          setScore(emptyScore);
        }}
      />
      <div className="lg:hidden">{aside}</div>
    </div>
  );
}

/** Two to ten coins in one or two rows. */
function Table({ coins, handles }: { coins: number; handles: React.RefObject<(CoinHandle | null)[]> }) {
  const wide = coins <= 5 ? coins : Math.ceil(coins / 2);
  const narrow = coins <= 3 ? coins : coins === 4 ? 2 : coins <= 6 ? 3 : Math.ceil(coins / 2);
  return (
    <span
      className="grid w-full grid-cols-[repeat(var(--narrow),minmax(0,6.5rem))] justify-center gap-x-3 gap-y-5 md:grid-cols-[repeat(var(--wide),minmax(0,7rem))] md:gap-x-5"
      style={{ "--wide": wide, "--narrow": narrow } as React.CSSProperties}
    >
      {Array.from({ length: coins }, (_, index) => (
        <Coin
          key={index}
          ref={(handle) => {
            handles.current[index] = handle;
          }}
          depth={3}
          height={50}
        />
      ))}
    </span>
  );
}

/** Both sides with their score: of the match in a best of, of all flips otherwise. */
function Board({ names, count, side, champion }: { names: Pair<string>; count: Pair<number>; side?: Side; champion?: Side }) {
  return (
    <div className="grid grid-cols-2 divide-x border-b">
      {SIDES.map((each) => (
        <div
          key={each}
          className={cn("flex min-w-0 items-center gap-3 px-4 py-3 transition-colors duration-200 md:px-6", each === 1 && "flex-row-reverse text-right", side === each && (each ? "bg-brand-soft" : "bg-amber/25"))}
        >
          <Face side={each} className="size-9 shrink-0 md:size-10" />
          {/* Name above score on phones, next to it elsewhere. */}
          <div className={cn("flex min-w-0 flex-1 flex-col md:items-center md:justify-between md:gap-3", each ? "items-end md:flex-row-reverse" : "items-start md:flex-row")}>
            <span className="max-w-full truncate font-semibold md:text-h4">{names[each]}</span>
            <span className={cn("flex shrink-0 items-center gap-2 text-h3 font-semibold tabular-nums", each === 1 && "flex-row-reverse")}>
              {champion === each && <Trophy role="img" aria-label="Winner" className="winner-cup size-5 text-brand-text" strokeWidth={2} />}
              {number(count[each])}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

/** One place for every flip of the match. */
function Slots({ match, best }: { match: readonly Side[]; best: BestOf }) {
  return (
    <div className="absolute top-3 left-4 flex h-10 items-center gap-1.5 md:left-6">
      <span className="sr-only">
        {match.length} of {best} flips done
      </span>
      {Array.from({ length: Number(best) }, (_, index) =>
        index < match.length ? <Face key={index} side={match[index]} className="winner-cup size-6" /> : <span key={index} aria-hidden className="size-6 rounded-full border-2 border-dashed border-tertiary/50" />,
      )}
    </div>
  );
}

function SoundButton() {
  const on = useSound();
  const Icon = on ? Volume2 : VolumeX;
  return (
    <button
      type="button"
      onClick={() => {
        setSound(!on);
        if (!on) play("land");
      }}
      className="absolute top-3 right-3 z-1 flex h-10 items-center gap-2 rounded-control px-3 text-sm font-medium text-brand-text transition-colors duration-120 hover:bg-brand-soft"
    >
      <Icon aria-hidden className="size-5" strokeWidth={1.75} />
      <span className="max-[23rem]:sr-only">{on ? "Sound on" : "Sound off"}</span>
    </button>
  );
}

function NameField({ side, value, onChange }: { side: Side; value: string; onChange: (value: string) => void }) {
  const id = useId();
  return (
    <div className="flex h-12 items-center gap-3 rounded-control border border-input bg-background pl-2 transition-colors duration-120 focus-within:border-brand-line hover:border-brand-line has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-ring">
      <Face side={side} className="size-8 shrink-0" />
      <label htmlFor={id} className="sr-only">
        Name for {DEFAULT_NAMES[side]}
      </label>
      <input
        id={id}
        value={value}
        maxLength={NAME_LENGTH}
        placeholder={DEFAULT_NAMES[side]}
        autoComplete="off"
        spellCheck={false}
        onChange={(event) => onChange(event.target.value)}
        className="h-full w-full min-w-0 rounded-r-control bg-transparent pr-3 placeholder:text-tertiary placeholder:opacity-100 focus-visible:outline-none"
      />
    </div>
  );
}

/** Phones open their own share menu, computers copy the link. */
function ShareButton({ setup }: { setup: Setup }) {
  const [copied, setCopied] = useState<string>();
  const [manual, setManual] = useState<string>();
  const hash = setupToHash(setup);

  async function share() {
    const url = window.location.origin + window.location.pathname + hash;
    if (window.matchMedia("(pointer: coarse)").matches && navigator.share) {
      // Closing the menu without choosing is not a problem to report.
      await navigator.share({ title: "Flip a Coin", url }).catch(() => undefined);
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setManual(undefined);
      setCopied(hash);
    } catch {
      setManual(url);
    }
  }

  const done = copied === hash;
  return (
    <>
      <Button variant="outline" className="w-full" onClick={share}>
        {done ? <Check className="text-success" /> : <Share2 strokeWidth={1.75} />}
        <span aria-live="polite">{done ? "Link copied" : "Share this coin"}</span>
      </Button>
      {manual && (
        <input readOnly aria-label="Link to this coin" value={manual} onFocus={(event) => event.target.select()} className="mt-2 h-11 w-full rounded-control border border-input bg-subtle px-3 text-sm" />
      )}
      <p className="mt-2 text-sm text-tertiary">The link opens with your names and rules. Everyone who opens it flips their own coin.</p>
    </>
  );
}

function Stats({ names, score, onReset }: { names: Pair<string>; score: Score; onReset: () => void }) {
  const total = score.count[0] + score.count[1];
  const part = shares(score.count);
  return (
    <section aria-labelledby="flips-title" className="rounded-panel border border-input bg-card p-5 md:p-6">
      <div className="flex min-h-9 items-center justify-between gap-4">
        <h2 id="flips-title" className="text-h4 font-semibold">
          {total ? `${number(total)} ${total === 1 ? "flip" : "flips"}` : "Your flips"}
        </h2>
        {total > 0 && (
          <Button variant="ghost" size="sm" className="-mr-3" onClick={onReset}>
            <RotateCcw strokeWidth={1.75} />
            Start over
          </Button>
        )}
      </div>
      {total ? (
        <>
          <div aria-hidden className="mt-3 flex h-3 gap-0.5 overflow-hidden rounded-full">
            <span className="bg-amber transition-[flex-grow] duration-300" style={{ flexGrow: score.count[0] }} />
            <span className="bg-primary transition-[flex-grow] duration-300" style={{ flexGrow: score.count[1] }} />
          </div>
          <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-5 md:grid-cols-4">
            {SIDES.map((side) => (
              <Fact key={side} name={names[side]} value={`${part[side]}%`} note={number(score.count[side])} />
            ))}
            {SIDES.map((side) => (
              <Fact key={side} name={`Longest ${names[side]} run`} value={number(score.longest[side])} note="in a row" />
            ))}
          </dl>
          <div className="mt-6 border-t pt-5">
            <h3 className="text-sm leading-4.5 font-medium">Last flips, newest first</h3>
            <p className="sr-only">{score.last.map((side) => names[side]).join(", ")}</p>
            <div aria-hidden className="mt-3 flex flex-wrap gap-1.5">
              {score.last.map((side, index) => (
                <Face key={index} side={side} className="size-7" />
              ))}
            </div>
          </div>
        </>
      ) : (
        <p className="mt-1 text-muted-foreground">Flip the coin, and this shows how often each side came up and the longest run.</p>
      )}
    </section>
  );
}

function Fact({ name, value, note }: { name: string; value: string; note: string }) {
  return (
    <div className="flex min-w-0 flex-col justify-between">
      <dt className="text-sm break-words text-muted-foreground">{name}</dt>
      <dd className="mt-1">
        <span className="text-h3 font-semibold tabular-nums">{value}</span> <span className="text-sm text-tertiary">{note}</span>
      </dd>
    </div>
  );
}

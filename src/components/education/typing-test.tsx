"use client";

import { useEffect, useEffectEvent, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import localFont from "next/font/local";
import { ToggleGroup } from "radix-ui";
import { Flag, Keyboard, Maximize, Minimize, PencilLine, RotateCcw, RotateCw, Target, X } from "lucide-react";

import { KeyMap, keyName, sayKey } from "@/components/education/keymap";
import { SpeedChart } from "@/components/education/speed-chart";
import { TypingText } from "@/components/education/typing-text";
import { Confetti, type Burst } from "@/components/games/confetti";
import { useBests } from "@/components/games/controls";
import { CountUp } from "@/components/games/frame";
import { Button } from "@/components/ui/button";
import { SoundButton } from "@/components/ui/sound-button";
import { atEnd, AVERAGE, evenness, hardKeys, keyFor, makeWords, measure, ownWords, readField, speedLine, untyped, wordsWith, type Kind, type Result, type Typed } from "@/lib/education/typing";
import { play } from "@/lib/games/sounds";
import { keyDown } from "@/lib/keyboard/sounds";
import { randomBelow } from "@/lib/random";
import { useFullscreen } from "@/lib/use-fullscreen";
import { useSaved } from "@/lib/use-saved";
import { cn } from "@/lib/utils";

/** All letters are equally wide, so the cursor moves in even steps. Only this page loads it. */
const typeface = localFont({ src: "../../app/fonts/jetbrains-mono.woff2", weight: "100 800", variable: "--font-type", display: "swap" });

const times = [15, 30, 60, 120, 300] as const;
const kinds: readonly { value: Kind; label: string }[] = [
  { value: "words", label: "Words" },
  { value: "sentences", label: "Sentences" },
  { value: "numbers", label: "Numbers" },
  { value: "own", label: "My text" },
];
const races = ["average", "best", "off"] as const;
type Race = (typeof races)[number];
const clock = (seconds: number) => (seconds < 60 ? String(seconds) : `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`);

// The first text has to be another one for each visitor, but the server cannot know which.
let first = 0;
const firstSeed = () => (first ||= 1 + randomBelow(1_000_000));
const never = () => () => {};

/**
 * How fast and how exactly someone types. There is nothing to click: the test waits for the
 * first letter, and while people type, everything but the text steps back.
 */
export function TypingTest() {
  const id = useId();
  const start = useSyncExternalStore(never, firstSeed, () => 0);
  const [changed, setChanged] = useState<number>();
  const seed = changed ?? start;
  const [kind, setKind] = useState<Kind>("words");
  const [time, setTime] = useState<(typeof times)[number]>(60);
  const [mine, setMine] = useState("");
  const [writing, setWriting] = useState(true);
  /** The letters of a practice round. */
  const [drill, setDrill] = useState<readonly string[]>();
  const [race, setRace] = useState<Race>("average");
  const [saved, save] = useSaved("allfreetools.typing-keys");
  const keys = saved === "on";
  const [state, setState] = useState<Typed>(untyped);
  const [now, setNow] = useState(0);
  const [result, setResult] = useState<Result & { line: ReturnType<typeof speedLine>; record: boolean; pace?: { speed: number; name: string } }>();
  const [active, setActive] = useState(false);
  const [caps, setCaps] = useState(false);
  const [moved, setMoved] = useState(false);
  const [burst, setBurst] = useState<Burst>();
  const [bests, keep] = useBests("allfreetools.typing");
  const stage = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const report = useRef<HTMLDivElement>(null);
  const full = useFullscreen(stage);

  const own = kind === "own";
  const text = useMemo(() => (own ? ownWords(mine) : drill ? wordsWith(drill, seed, 1600) : makeWords(kind, seed, 1600)), [own, drill, kind, mine, seed]);
  const limit = own ? undefined : time * 1000;
  const name = `${kind}-${time}`;
  const best = own || drill ? undefined : bests[name];
  const pace = race === "average" ? { speed: AVERAGE, name: "average" } : race === "best" && best ? { speed: best, name: "your best" } : undefined;
  const running = state.begun !== undefined && !result;
  const passed = running ? Math.max(0, now - state.begun!) : 0;
  const live = running && passed > 2000 ? measure(state, text, passed) : undefined;
  const typing = !(own && (writing || !text.length));
  const quiet = running && active && !moved;

  useEffect(() => {
    document.documentElement.toggleAttribute("data-quiet", quiet);
    return () => document.documentElement.removeAttribute("data-quiet");
  }, [quiet]);
  useEffect(() => {
    if (!quiet) return;
    // A mouse that is pushed a little by the hand on the keyboard does not count.
    let way = 0;
    const move = (event: PointerEvent) => {
      if (event.pointerType === "mouse" && (way += Math.abs(event.movementX) + Math.abs(event.movementY)) > 24) setMoved(true);
    };
    document.addEventListener("pointermove", move);
    return () => document.removeEventListener("pointermove", move);
  }, [quiet]);

  function finish(last: Typed, milliseconds: number) {
    const numbers = measure(last, text, milliseconds);
    const counts = !own && !drill && numbers.exact >= 80;
    const record = counts && numbers.speed > (bests[name] ?? 0);
    const beaten = record && bests[name] !== undefined;
    if (record) keep(name, numbers.speed);
    setResult({ ...numbers, line: speedLine(last.hits, milliseconds / 1000), record: beaten, pace });
    play(beaten ? "win" : "join");
    if (beaten) setBurst({ id: numbers.letters + numbers.speed * 1000, colors: ["#ffc247", "#9b34c4", "#d9a8ee", "#007a74", "#f59ab9"], y: 0.4, count: 140 });
    // Not a button: people are still typing when the time is up, and a space would press it.
    requestAnimationFrame(() => report.current?.focus({ preventScroll: true }));
  }

  const tick = useEffectEvent(() => {
    const at = performance.now();
    if (limit !== undefined && at - state.begun! >= limit) finish(state, limit);
    else setNow(at);
  });
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(tick, 100);
    return () => clearInterval(timer);
  }, [running]);

  function renew({ other = true, focus = true }: { other?: boolean; focus?: boolean } = {}) {
    if (other) setChanged(1 + randomBelow(1_000_000));
    setState(untyped);
    setResult(undefined);
    setMoved(false);
    if (focus) requestAnimationFrame(() => field.current?.focus({ preventScroll: true }));
  }

  function change(value: string, at: number) {
    if (result || !text.length) return;
    if (limit !== undefined && state.begun !== undefined && at - state.begun >= limit) return finish(state, limit);
    const next = readField(state, value, text, at);
    const wrong = next.hits.length > state.hits.length && !next.hits.at(-1)!.ok;
    if (wrong) play("answer", { volume: 0.45 });
    else if (next !== state) keyDown(next.done.length > state.done.length ? 4 : 1);
    setNow(at);
    setState(next);
    setMoved(false);
    if (atEnd(next, text)) finish(next, Math.max(1, at - next.begun!));
  }

  // Any letter starts the test, wherever the focus is. The letter itself then goes into the field.
  const wake = useEffectEvent((event: KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented || !typing) return;
    const target = event.target instanceof Element ? event.target : null;
    if (target?.closest("input, textarea, select, [contenteditable], [role=dialog]") || document.querySelector("[role=dialog]")) return;
    const box = stage.current?.getBoundingClientRect();
    if (!box || box.bottom < 200 || box.top > innerHeight - 200) return;
    const button = target?.closest("button, a, [role=radio]");
    if (event.key === "Enter" && !button) {
      event.preventDefault();
      renew({ other: !own });
    } else if (!result && event.key.length === 1 && event.key !== " ") field.current?.focus({ preventScroll: true });
  });
  useEffect(() => {
    const key = (event: KeyboardEvent) => wake(event);
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, []);

  const goal = text[state.done.length];
  /** What has to be typed next: the letter, or the way back after a wrong one. */
  const next = !goal ? undefined : goal.startsWith(state.now) ? keyFor(goal[state.now.length] ?? " ") : { code: "Backspace", shift: false };
  const hard = useMemo(() => hardKeys(state.hits), [state.hits]);
  const heat = useMemo(() => {
    const map = new Map(state.hits.flatMap((hit) => keyFor(hit.expected)?.code ?? []).map((code) => [code, 0]));
    for (const key of hard) map.set(key.code, key.missed);
    return map;
  }, [state.hits, hard]);
  const letters = hard.filter((key) => key.code.startsWith("Key")).slice(0, 5).map((key) => key.code.slice(3));
  const ahead = result?.pace && Math.round(((result.speed - result.pace.speed) * result.seconds) / 60);

  return (
    <div
      ref={stage}
      data-stage
      data-typing={running || undefined}
      className={cn(typeface.variable, "@container relative flex min-h-[max(27rem,calc(100svh-20rem))] flex-col overflow-hidden bg-background max-md:min-h-96 [&:fullscreen]:overflow-y-auto [&:fullscreen]:px-[5vw] [&:fullscreen]:py-8")}
    >
      <div data-hush className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-y py-1.5 md:gap-x-6">
        {drill ? (
          <span className="flex h-11 items-center gap-2 pl-2 font-medium">
            <Target aria-hidden className="size-4.5 text-brand-text" strokeWidth={1.75} />
            Practice: {drill.join(", ")}
            <button
              type="button"
              aria-label="Back to all words"
              onClick={() => {
                setDrill(undefined);
                renew();
              }}
              className="grid size-9 place-items-center rounded-control text-muted-foreground transition-colors duration-120 hover:bg-subtle hover:text-foreground"
            >
              <X aria-hidden className="size-4.5" />
            </button>
          </span>
        ) : (
          <Pick<Kind>
            label="What to type"
            value={kind}
            onChange={(value) => {
              setKind(value);
              renew({ other: false, focus: value !== "own" || !writing });
            }}
            options={kinds}
          />
        )}
        {!own && (
          <>
            <span aria-hidden className="h-5 w-px bg-border max-md:hidden" />
            <Pick
              label="How long"
              value={String(time)}
              onChange={(value) => {
                setTime(Number(value) as typeof time);
                renew({ other: false });
              }}
              options={times.map((seconds) => ({ value: String(seconds), label: seconds < 60 ? `${seconds}s` : `${seconds / 60} min`, name: seconds < 60 ? `${seconds} seconds` : `${seconds / 60} ${seconds === 60 ? "minute" : "minutes"}` }))}
            />
          </>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-center py-6 md:py-8">
        {result ? (
          <div ref={report} tabIndex={-1} role="group" aria-label="Your result" onKeyDown={(event) => event.key === " " && event.target === event.currentTarget && event.preventDefault()} className="rise-in mx-auto w-full max-w-300 focus-visible:outline-none">
            <div className="grid items-center gap-x-12 gap-y-8 lg:grid-cols-[auto_minmax(0,1fr)]">
              <div role="status" className="flex gap-x-12 gap-y-5 max-lg:justify-center lg:flex-col">
                <Big value={result.speed} unit="" name={result.record ? "words a minute, a new best!" : "words a minute"} />
                <Big value={result.exact} digits={result.exact % 1 ? 1 : 0} unit="%" name="right at once" />
              </div>
              <SpeedChart points={result.line} pace={result.pace} />
            </div>
            <dl className="mt-7 grid grid-cols-2 border-y md:grid-cols-4 md:divide-x">
              {(
                [
                  ["With mistakes counted in", `${result.raw} a minute`],
                  ["Letters", `${result.letters}, ${result.wrong} wrong`],
                  ["Even pace", `${evenness(result.line)}%`],
                  result.pace ? [`Against ${result.pace.name === "average" ? "the average" : "your best"}`, ahead === 0 ? "a tie" : `${Math.abs(ahead!)} ${Math.abs(ahead!) === 1 ? "word" : "words"} ${ahead! > 0 ? "ahead" : "behind"}`] : ["Words", `${result.wordsRight} right, ${result.wordsWrong} wrong`],
                ] as const
              ).map(([term, value]) => (
                <div key={term} className="px-2 py-3.5 text-center">
                  <dt className="text-sm text-muted-foreground">{term}</dt>
                  <dd className="mt-0.5 text-h4 font-semibold tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-7 grid items-center gap-x-12 gap-y-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
              <KeyMap heat={heat} numbers={kind === "numbers"} />
              <div className="max-lg:text-center">
                <p className="text-h4 font-semibold">{hard.length ? "Keys that need practice" : "Not a single wrong letter"}</p>
                <p className="mt-1 text-pretty text-muted-foreground">{hard.length ? `You missed ${hard.slice(0, 4).map((key) => `${keyName(key.code)} ${key.missed === 1 ? "once" : `${key.missed} times`}`).join(", ")}.` : "Every key you used was right at once."}</p>
                <div className="mt-4 flex flex-wrap gap-2.5 max-lg:justify-center">
                  <Button variant="amber" onClick={() => renew({ other: !own })}>
                    <RotateCw strokeWidth={1.75} />
                    {own ? "Once more" : "New text"}
                  </Button>
                  {letters.length > 0 && (
                    <Button
                      variant="outline"
                      onClick={() => {
                        setKind("words");
                        setDrill(letters);
                        renew();
                      }}
                    >
                      <Target strokeWidth={1.75} />
                      Practice {letters.join(", ")}
                    </Button>
                  )}
                  {!own && (
                    <Button variant="outline" onClick={() => renew({ other: false })}>
                      <RotateCcw strokeWidth={1.75} />
                      Same text
                    </Button>
                  )}
                </div>
                <p className="mt-3 text-sm text-muted-foreground pointer-coarse:hidden">
                  <Cap>Enter</Cap> starts a new one.
                </p>
              </div>
            </div>
          </div>
        ) : !typing ? (
          <div className="mx-auto w-full max-w-200">
            <label htmlFor={id} className="block text-center text-h3 font-semibold">
              What do you want to type?
            </label>
            <textarea
              id={id}
              rows={6}
              maxLength={10_000}
              value={mine}
              placeholder="Paste your notes, a speech or a page from a book. It stays on this page."
              onChange={(event) => setMine(event.target.value)}
              className="mt-4 block w-full resize-y rounded-control border border-input bg-background px-4 py-3 leading-7 transition-colors duration-120 placeholder:text-tertiary hover:border-brand-line"
            />
            <div className="mt-4 flex justify-center">
              <Button
                variant="amber"
                disabled={!ownWords(mine).length}
                onClick={() => {
                  setWriting(false);
                  renew({ other: false });
                }}
              >
                Use this text
              </Button>
            </div>
          </div>
        ) : (
          <div className="relative mx-auto w-full max-w-312">
            <div className="flex h-10 items-baseline gap-5 font-(family-name:--font-type) text-[1.5rem] leading-10 tabular-nums md:text-[1.75rem]">
              <p className="font-semibold text-brand-text">
                <span className="sr-only">Seconds </span>
                {limit === undefined ? clock(Math.floor(passed / 1000)) : clock(Math.ceil((limit - passed) / 1000))}
              </p>
              {caps ? (
                <p className="font-sans text-base font-medium text-error">Caps Lock is on</p>
              ) : running && !active ? (
                <p className="font-sans text-base text-muted-foreground">Click the text to go on</p>
              ) : live ? (
                <p className="font-sans text-base text-muted-foreground">
                  <b className="font-semibold text-foreground">{live.speed}</b> a minute<span className="ml-4">
                    <b className="font-semibold text-foreground">{Math.round(live.exact)}%</b> right
                  </span>
                </p>
              ) : (
                !running && <p className="font-sans text-base text-muted-foreground"><span className="pointer-coarse:hidden">Just start to type</span><span className="hidden pointer-coarse:inline">Tap the text and type</span></p>
              )}
            </div>
            <div className={cn("transition-opacity duration-200", !seed && "opacity-0", running && !active && "opacity-35")}>
              <TypingText key={`${seed}-${kind}-${drill?.join("")}-${state.begun === undefined}`} text={text} state={state} active={active || !running} pace={pace} />
            </div>
            <p id={`${id}-text`} className="sr-only">
              {text.slice(0, 60).join(" ")}
            </p>
            <input
              ref={field}
              aria-label="Type the text here"
              aria-describedby={`${id}-text`}
              value={` ${state.now}`}
              autoCapitalize="off"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="next"
              onFocus={() => setActive(true)}
              onBlur={() => setActive(false)}
              // The cursor of the field stays behind the last letter, wherever people click.
              onSelect={(event) => {
                const end = event.currentTarget.value.length;
                if (event.currentTarget.selectionStart !== end) event.currentTarget.setSelectionRange(end, end);
              }}
              onPaste={(event) => event.preventDefault()}
              onDrop={(event) => event.preventDefault()}
              onKeyDown={(event) => {
                setCaps(event.getModifierState("CapsLock"));
                if (event.key === "Escape" && state !== untyped) renew({ other: false });
                if (event.key === "Enter") {
                  event.preventDefault();
                  renew({ other: !own });
                }
              }}
              onChange={(event) => change(event.target.value, performance.now())}
              className="absolute inset-0 size-full cursor-text bg-transparent text-transparent opacity-0"
            />
          </div>
        )}
        {!result && typing && keys && (
          <div className="mt-7 pointer-coarse:hidden max-md:hidden">
            <KeyMap next={next} numbers={kind === "numbers"} />
            <p className="mt-3 h-6 text-center text-sm text-muted-foreground">{next && sayKey(next)}</p>
          </div>
        )}
      </div>

      {!result && typing && (
        <div data-hush className="flex flex-wrap items-center justify-center gap-x-1 gap-y-1 text-sm">
          <Tool icon={RotateCw} onClick={() => renew({ other: !own })}>
            {own ? "From the start" : "New text"}
            <Cap className="ml-1 pointer-coarse:hidden">Enter</Cap>
          </Tool>
          {own && (
            <Tool icon={PencilLine} onClick={() => (setWriting(true), renew({ other: false, focus: false }))}>
              Change the text
            </Tool>
          )}
          <Tool
            icon={Flag}
            on={!!pace}
            onClick={() => {
              const all = races.filter((value) => value !== "best" || best);
              setRace(all[(all.indexOf(pace || race === "off" ? race : "average") + 1) % all.length]);
              field.current?.focus({ preventScroll: true });
            }}
          >
            {pace ? (pace.name === "average" ? `Race the average, ${AVERAGE}` : `Race your best, ${pace.speed}`) : "Race off"}
          </Tool>
          <Tool icon={Keyboard} on={keys} onClick={() => (save(keys ? null : "on"), field.current?.focus({ preventScroll: true }))} className="max-md:hidden pointer-coarse:hidden">
            {keys ? "Hide the keys" : "Show the keys"}
          </Tool>
          <SoundButton compact sample={() => keyDown(1)} />
          {full.able && (
            <button type="button" aria-label={full.on ? "Leave full screen" : "Full screen"} title={full.on ? "Leave full screen" : "Full screen"} onClick={full.toggle} className="grid size-11 place-items-center max-sm:hidden rounded-control text-brand-text transition-colors duration-120 hover:bg-brand-soft">
              {full.on ? <Minimize aria-hidden className="size-5" strokeWidth={1.75} /> : <Maximize aria-hidden className="size-5" strokeWidth={1.75} />}
            </button>
          )}
        </div>
      )}
      <Confetti burst={burst} />
    </div>
  );
}

/** A choice in plain words. The chosen one has a yellow line under it. */
function Pick<T extends string>({ label, value, onChange, options }: { label: string; value: T; onChange: (value: T) => void; options: readonly { value: T; label: string; name?: string }[] }) {
  return (
    <ToggleGroup.Root type="single" aria-label={label} value={value} onValueChange={(next) => next && onChange(next as T)} className="flex">
      {options.map((option) => (
        <ToggleGroup.Item key={option.value} value={option.value} aria-label={option.name} className="group h-11 px-2.5 font-medium max-[23rem]:px-1 whitespace-nowrap text-muted-foreground transition-colors duration-120 hover:text-foreground data-[state=on]:text-foreground md:px-3.5">
          <span className="relative">
            {option.label}
            <span aria-hidden className="absolute inset-x-0 -bottom-1.5 h-[3px] origin-center scale-x-0 rounded-full bg-amber transition-transform duration-200 ease-lift group-data-[state=on]:scale-x-100" />
          </span>
        </ToggleGroup.Item>
      ))}
    </ToggleGroup.Root>
  );
}

function Tool({ icon: Icon, on, onClick, className, children }: { icon: typeof Flag; on?: boolean; onClick: () => void; className?: string; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick} className={cn("flex h-11 items-center gap-2 rounded-control px-3 font-medium text-muted-foreground transition-colors duration-120 hover:bg-brand-tint hover:text-foreground", className)}>
      <Icon aria-hidden className="size-4.5 text-brand-text" strokeWidth={1.75} />
      {children}
    </button>
  );
}

const Cap = ({ className, children }: { className?: string; children: string }) => <kbd className={cn("rounded-chip border border-input bg-subtle px-1.5 py-0.5 font-sans text-[0.8125rem] font-medium text-muted-foreground", className)}>{children}</kbd>;

function Big({ value, digits, unit, name }: { value: number; digits?: number; unit: string; name: string }) {
  return (
    <p>
      <span className="block text-[clamp(3.5rem,9vw,5.75rem)] leading-none font-semibold tracking-[-0.05em] text-brand-text">
        <CountUp value={value} digits={digits} />
        {unit && <span className="text-[0.5em]">{unit}</span>}
      </span>
      <span className="mt-1.5 block text-muted-foreground">{name}</span>
    </p>
  );
}

"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { Bird, MousePointerClick, Rabbit, Rocket, Snail, Turtle, type LucideIcon } from "lucide-react";

import type { Burst } from "@/components/games/confetti";
import { useBests } from "@/components/games/controls";
import { Chip, CountUp, GamePage, Verdict } from "@/components/games/frame";
import { Segmented, Setting } from "@/components/image/fields";
import { Row } from "@/components/units/parts";
import { Button } from "@/components/ui/button";
import { count, DURATIONS, paceOf, paces, type ClickResult, type Duration, type Pace } from "@/lib/games/clicks";
import { play } from "@/lib/games/sounds";
import { cn } from "@/lib/utils";

const icons: Record<Pace, LucideIcon> = { Snail, Turtle, Rabbit, Hummingbird: Bird, Rocket };
const options = DURATIONS.map((duration) => ({ value: String(duration), label: `${duration} s`, name: `${duration} ${duration === 1 ? "second" : "seconds"}` }));
const rate = (value: number) => value.toFixed(1);
/** Fast clickers go on for a moment. Those clicks should not start a new test. */
const REST = 1100;

interface Spot {
  id: number;
  x: number;
  y: number;
}

/** Counts clicks for a few seconds: mouse, finger or space bar. */
export function CpsTest({ aside }: { aside: React.ReactNode }) {
  const [bests, keepBest] = useBests("allfreetools.cps.best");
  const [duration, setDuration] = useState<Duration>(5);
  const [clicks, setClicks] = useState(0);
  /** When the test began, on the clock of the page. */
  const [begun, setBegun] = useState<number>();
  const [results, setResults] = useState<readonly (ClickResult & { id: number; record: boolean })[]>([]);
  const [ended, setEnded] = useState(false);
  const [spots, setSpots] = useState<readonly Spot[]>([]);
  const [burst, setBurst] = useState<Burst>();
  const times = useRef<number[]>([]);
  const pad = useRef<HTMLButtonElement>(null);
  const time = useRef<HTMLSpanElement>(null);
  const live = useRef<HTMLSpanElement>(null);
  const running = begun !== undefined;
  const last = results[0];

  const finish = useEffectEvent(() => {
    const result = count(times.current, duration);
    const best = bests[duration] ?? 0;
    const record = result.clicks > best;
    const id = (last?.id ?? 0) + 1;
    keepBest(String(duration), result.clicks);
    setResults([{ ...result, id, record: record && best > 0 }, ...results].slice(0, 8));
    setBegun(undefined);
    setEnded(true);
    play(record ? "win" : "eat", { after: 0.15 });
    // The first test is always the best one so far. That is no reason for a party.
    if (record && best > 0) setBurst({ id, colors: ["#ffc247", "#e5533a", "#ff9f45", "#007a74", "#8ad6d0"], y: 0.6, count: 140 });
  });

  useEffect(() => {
    if (begun === undefined) return;
    let frame = 0;
    const tick = (now: number) => {
      const passed = Math.min(duration * 1000, Math.max(0, now - begun));
      time.current!.textContent = rate(duration - passed / 1000);
      // In the first moments the number would jump about.
      live.current!.textContent = passed < 300 ? "–" : rate(times.current.length / (passed / 1000));
      if (passed >= duration * 1000) finish();
      else frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [begun, duration]);

  function press(at: number, x = 0.5, y = 0.5) {
    if (ended) return;
    const start = begun ?? at;
    if (at - start >= duration * 1000) return;
    if (begun === undefined) {
      times.current = [];
      setBegun(at);
    }
    times.current.push(at - start);
    const id = times.current.length;
    setClicks(id);
    setSpots((now) => [...now.slice(-9), { id: at + id, x, y }]);
    play("tap", { volume: 0.4, speed: 1.2 + Math.min(0.8, id * 0.008) });
    pad.current?.animate([{ transform: "translateY(5px)" }, { transform: "none" }], { duration: 110, easing: "ease-out" });
  }

  function clear() {
    setClicks(0);
    setEnded(false);
    setSpots([]);
    if (time.current) time.current.textContent = rate(duration);
    if (live.current) live.current.textContent = "–";
  }

  return (
    <GamePage
      aside={aside}
      burst={burst}
      sample={() => play("tap")}
      options={
        <>
          <Segmented
            label="How long"
            value={String(duration)}
            onChange={(value) => {
              const next = DURATIONS.find((option) => String(option) === value)!;
              setBegun(undefined);
              setDuration(next);
              clear();
              if (time.current) time.current.textContent = rate(next);
            }}
            options={options}
            className="flex-1 *:px-0 sm:max-w-88"
          />
          <div className="grid grid-cols-3 gap-2 max-lg:order-last max-lg:basis-full sm:gap-3 lg:flex">
            <Chip name="Time left" value="" tone="amber" live={<span ref={time}>{rate(duration)}</span>} />
            <Chip name="Clicks" value={clicks} />
            <Chip name="Per second" value="" live={<span ref={live}>–</span>} />
          </div>
        </>
      }
      stage={
        <div data-board className="relative h-88 rounded-panel bg-[#e39a12] shadow-[0_10px_22px_-10px_rgb(122_82_0/0.55)] select-none group-data-full/game:h-(--side) md:h-[min(30rem,var(--side))]">
          <button
            ref={pad}
            type="button"
            onContextMenu={(event) => event.preventDefault()}
            onPointerDown={(event) => {
              const box = event.currentTarget.getBoundingClientRect();
              press(event.timeStamp, (event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height);
            }}
            onKeyDown={(event) => {
              if (event.key !== " " && event.key !== "Enter") return;
              event.preventDefault();
              if (!event.repeat) press(event.timeStamp);
            }}
            // Screen readers click without a pointer.
            onClick={(event) => !event.detail && press(event.timeStamp)}
            className="absolute inset-x-0 top-0 bottom-3 grid touch-none place-items-center overflow-hidden rounded-panel bg-[linear-gradient(165deg,#ffd676,#ffc247_45%,#ffb52b)] text-on-amber shadow-[inset_0_2px_0_rgb(255_255_255/0.6)]"
          >
            {spots.map((spot) => (
              <span key={spot.id} aria-hidden className="pointer-events-none absolute size-0" style={{ left: `${spot.x * 100}%`, top: `${spot.y * 100}%` }}>
                <span className="ripple absolute -top-18 -left-18 size-36 rounded-full border-[5px] border-white" />
                <span className="float-up absolute -top-7 left-4 text-h4 font-semibold">+1</span>
              </span>
            ))}
            {running || ended ? (
              <span className="pointer-events-none">
                <span key={clicks} className="bump block text-[clamp(6rem,20vw,11rem)] leading-none font-semibold tracking-[-0.05em] tabular-nums">
                  {clicks}
                </span>
                <span className="mt-2 block text-h4 font-medium">{clicks === 1 ? "click" : "clicks"}</span>
              </span>
            ) : (
              <span className="pointer-events-none flex flex-col items-center gap-4 px-6">
                <span className="grid size-20 place-items-center rounded-full bg-white/55">
                  <MousePointerClick aria-hidden className="size-10" strokeWidth={1.75} />
                </span>
                <span className="text-h2 font-semibold">Click here to start</span>
                <span className="text-lead">As often as you can in {duration} {duration === 1 ? "second" : "seconds"}.<span className="pointer-coarse:hidden"> The space bar works too.</span></span>
              </span>
            )}
          </button>
          {ended && last && <Outcome result={last} best={bests[duration] ?? 0} onAgain={clear} />}
        </div>
      }
      side={
        <Setting title="Your best">
          <dl className="-my-3">
            {DURATIONS.map((option) => (
              <Row key={option} name={`${option} ${option === 1 ? "second" : "seconds"}`} value={bests[option] ? rate(bests[option] / option) : "–"} />
            ))}
          </dl>
          <p className="mt-4 text-sm text-tertiary">Clicks per second.</p>
        </Setting>
      }
    >
      <Details result={last} results={results} />
    </GamePage>
  );
}

function Outcome({ result, best, onAgain }: { result: ClickResult & { record: boolean }; best: number; onAgain: () => void }) {
  const pace = paceOf(result.rate);
  const Icon = icons[pace];
  const [rested, setRested] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setRested(true), REST);
    return () => clearTimeout(timer);
  }, []);
  return (
    <Verdict tone={result.record ? "won" : "calm"} title={result.record ? "New best!" : pace} delay={350} className="bottom-3 bg-[#fff6e0]/70">
      <span aria-hidden className="absolute -top-9 left-1/2 grid size-16 -translate-x-1/2 place-items-center rounded-full border-4 border-card bg-brand text-amber">
        <Icon className="winner-cup size-8 [animation-delay:650ms]" strokeWidth={1.75} />
      </span>
      <p className="mt-1 text-[3.25rem] leading-14 font-semibold text-brand-text">
        <CountUp value={result.rate} digits={1} delay={500} />
      </p>
      <p className="text-muted-foreground">
        clicks per second, {result.clicks} in all
        {!result.record && best > result.clicks && `. Your best is ${rate(best / result.duration)}.`}
      </p>
      <Button className="mt-5 w-full" disabled={!rested} onClick={onAgain}>
        Try again
      </Button>
    </Verdict>
  );
}

/** The last test second by second, the ones before it, and the scale. */
function Details({ result, results }: { result?: ClickResult; results: readonly (ClickResult & { id: number })[] }) {
  // A minute has too many seconds for a phone, so it is shown in steps of five.
  const step = result && result.duration > 10 ? 5 : 1;
  const bars = result ? Array.from({ length: result.duration / step }, (_, index) => result.seconds.slice(index * step, (index + 1) * step).reduce((sum, value) => sum + value, 0) / step) : [];
  const most = Math.max(1, ...bars);
  return (
    <>
      {result && result.duration > 1 && (
        <section aria-labelledby="pace-title" className="rounded-panel border border-input bg-card p-4 pt-5 md:p-6">
          <h2 id="pace-title" className="text-h4 font-semibold">
            Your pace
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Clicks {step > 1 ? "per second, in steps of five seconds" : "in every second"}. Your fastest second had {result.peak}.
          </p>
          <ol className="mt-5 flex h-44 items-end gap-1.5 sm:gap-2.5">
            {bars.map((value, index) => (
              <li key={`${results[0].id}-${index}`} className="flex h-full min-w-0 flex-1 flex-col justify-end text-center text-sm tabular-nums">
                <span className="font-semibold max-sm:text-xs">{step > 1 ? rate(value) : value}</span>
                <span aria-hidden className={cn("grow-up mt-1 w-full origin-bottom rounded-t-chip", value === most ? "bg-amber" : "bg-brand-line/35")} style={{ height: `${(value / most) * 70}%`, minHeight: 3, animationDelay: `${index * 40}ms` }} />
                <span className="mt-1.5 text-muted-foreground max-sm:text-xs">
                  {(index + 1) * step}
                  <span className="sr-only"> seconds</span>
                </span>
              </li>
            ))}
          </ol>
        </section>
      )}
      {results.length > 1 && (
        <section aria-labelledby="tests-title" className="rounded-panel border border-input bg-card p-4 pt-5 md:p-6">
          <h2 id="tests-title" className="text-h4 font-semibold">
            Your last tests
          </h2>
          <ul className="mt-2">
            {results.map((test) => (
              <li key={test.id} className="grid min-h-12 grid-cols-[4rem_1fr_auto] items-center gap-3 border-b py-2 last:border-b-0">
                <span className="text-sm text-muted-foreground">{test.duration} s</span>
                <span className="text-sm text-muted-foreground">
                  {test.clicks} {test.clicks === 1 ? "click" : "clicks"}
                </span>
                <span className="font-semibold tabular-nums">{rate(test.rate)} per second</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section aria-labelledby="scale-title" className="rounded-panel border border-input bg-card p-4 pt-5 md:p-6">
        <h2 id="scale-title" className="text-h4 font-semibold">
          How fast is that?
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">Our own scale, just for fun. It counts clicks per second.</p>
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
          {paces.map(({ name, from }, index) => {
            const Icon = icons[name];
            const here = result && paceOf(result.rate) === name;
            return (
              <li key={name} className={cn("flex items-center gap-3 rounded-control border px-3 py-3 transition-colors duration-200 sm:flex-col sm:items-start sm:gap-2", here ? "border-amber bg-amber/15" : "border-border", index === 4 && "max-sm:col-span-2")}>
                <Icon aria-hidden className={cn("size-7 shrink-0", here ? "text-foreground" : "text-brand-text")} strokeWidth={1.5} />
                <span>
                  <span className="block font-semibold">{name}</span>
                  <span className="block text-sm text-muted-foreground tabular-nums">{index === 0 ? `Under ${paces[1].from}` : index === 4 ? `${from} and more` : `${from} to ${paces[index + 1].from}`}</span>
                </span>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}

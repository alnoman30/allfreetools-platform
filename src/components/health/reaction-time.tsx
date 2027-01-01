"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Hand, MousePointerClick, TriangleAlert, Zap } from "lucide-react";

import type { Burst } from "@/components/games/confetti";
import { Chip, CountUp, GamePage, Verdict } from "@/components/games/frame";
import { Setting } from "@/components/image/fields";
import { Panel } from "@/components/money/parts";
import { Row } from "@/components/units/parts";
import { Button } from "@/components/ui/button";
import { play } from "@/lib/games/sounds";
import { average, GUESS, LAB, readBest, ROUNDS, sayPace, wait } from "@/lib/health/reaction";
import { useSaved } from "@/lib/use-saved";
import { cn } from "@/lib/utils";

type Phase = "start" | "wait" | "go" | "early" | "seen" | "done";

const looks: Record<Phase, string> = {
  start: "bg-brand-soft text-foreground",
  wait: "bg-[#8f1f49] text-white",
  go: "bg-amber text-on-amber",
  early: "bg-error-soft text-foreground",
  seen: "bg-brand-soft text-foreground",
  done: "bg-brand-soft text-foreground",
};

/** How long it takes from a new color to a click, five times in a row. */
export function ReactionTime() {
  const [saved, save] = useSaved("allfreetools.reaction");
  const best = readBest(saved);
  const [phase, setPhase] = useState<Phase>("start");
  /** Counts the tries, so that a new wait begins each time. */
  const [turn, setTurn] = useState(0);
  const [times, setTimes] = useState<readonly number[]>([]);
  const [record, setRecord] = useState(false);
  const [burst, setBurst] = useState<Burst>();
  /** When the color changed, on the clock of the page. */
  const shown = useRef(0);
  const last = times.at(-1);

  const show = useEffectEvent((now: number) => {
    // Right away, so the color is in the very next picture the screen draws.
    flushSync(() => setPhase("go"));
    shown.current = now;
  });
  useEffect(() => {
    if (phase !== "wait") return;
    let frame = 0;
    const timer = setTimeout(() => (frame = requestAnimationFrame(show)), wait());
    const hide = () => document.hidden && setPhase("start");
    document.addEventListener("visibilitychange", hide);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", hide);
    };
  }, [phase, turn]);

  function begin(fresh = false) {
    if (fresh) setTimes([]);
    setTurn(turn + 1);
    setPhase("wait");
  }

  function press(at: number) {
    if (phase === "done") return;
    if (phase === "wait") {
      play("lose", { volume: 0.7 });
      return setPhase("early");
    }
    if (phase !== "go") return begin();
    const time = Math.round(at - shown.current);
    if (time < GUESS) return setPhase("early");
    const all = [...times, time];
    setTimes(all);
    if (all.length < ROUNDS) {
      play("eat", { volume: 0.7 });
      return setPhase("seen");
    }
    const result = average(all);
    const better = best === undefined || result < best;
    if (better) save(String(result));
    setRecord(better && best !== undefined);
    if (better && best !== undefined) setBurst({ id: turn, colors: ["#ffc247", "#d62f6e", "#f59ab9", "#007a74", "#8ad6d0"], y: 0.6, count: 140 });
    play(better && best !== undefined ? "win" : "join", { after: 0.1 });
    setPhase("done");
  }

  const round = Math.min(ROUNDS, times.length + 1);
  return (
    <GamePage
      burst={burst}
      sample={() => play("tap")}
      options={
        <div className="grid grid-cols-3 gap-2 max-sm:order-last max-sm:basis-full sm:flex sm:gap-3">
          <Chip name="Round" value={`${round} of ${ROUNDS}`} tone="amber" />
          <Chip name="Last" value={last === undefined ? "–" : `${last} ms`} />
          <Chip name="Average" value={times.length ? `${average(times)} ms` : "–"} />
        </div>
      }
      stage={
        <div data-board className="relative h-88 overflow-hidden rounded-panel select-none group-data-full/game:h-(--side) md:h-[min(30rem,var(--side))]">
          <button
            type="button"
            data-phase={phase}
            onContextMenu={(event) => event.preventDefault()}
            onPointerDown={(event) => press(event.timeStamp)}
            onKeyDown={(event) => {
              if (event.key !== " " && event.key !== "Enter") return;
              event.preventDefault();
              if (!event.repeat) press(event.timeStamp);
            }}
            // Screen readers click without a pointer.
            onClick={(event) => !event.detail && press(event.timeStamp)}
            className={cn("grid size-full touch-none place-items-center px-6 text-center", looks[phase])}
          >
            <span aria-live="assertive" className="pointer-events-none flex flex-col items-center gap-3">
              {phase === "start" && <Say icon={MousePointerClick} title="Click here to start">Wait for yellow, then click as fast as you can.<span className="pointer-coarse:hidden"> The space bar works too.</span></Say>}
              {phase === "wait" && <Say icon={Hand} title="Wait for yellow" />}
              {phase === "go" && <Say icon={Zap} title="Click!" big />}
              {phase === "early" && <Say icon={TriangleAlert} title="Too early">This one does not count. Click to try the round again.</Say>}
              {phase === "done" && <span className="sr-only">The test is over.</span>}
              {phase === "seen" && (
                <>
                  <span className="bump text-[clamp(4.5rem,15vw,8rem)] leading-none font-semibold tracking-[-0.045em] tabular-nums">
                    {last}
                    <span className="ml-2 text-h2 font-medium tracking-normal">ms</span>
                  </span>
                  <span className="text-lead text-muted-foreground">Click for round {round}</span>
                </>
              )}
            </span>
          </button>
          {phase === "done" && (
            <Verdict tone={record ? "won" : "calm"} title={record ? "New best!" : "Your average"} delay={250}>
              <p className="mt-1 text-[3.25rem] leading-14 font-semibold text-brand-text">
                <CountUp value={average(times)} delay={350} />
                <span className="ml-1.5 text-h3 font-medium">ms</span>
              </p>
              <p className="mt-1 text-muted-foreground text-pretty">{sayPace(average(times))}</p>
              <Button className="mt-5 w-full" onClick={() => begin(true)}>
                Try again
              </Button>
            </Verdict>
          )}
        </div>
      }
      side={
        <Setting title="Your best">
          <p className="text-[2.25rem] leading-10 font-semibold tabular-nums">{best === undefined ? "–" : `${best} ms`}</p>
          <p className="mt-1 text-sm text-muted-foreground">The average of five rounds, kept in this browser.</p>
          {best !== undefined && (
            <button type="button" onClick={() => save(null)} className="mt-3 text-sm font-medium text-brand-text underline-offset-4 hover:underline">
              Forget it
            </button>
          )}
        </Setting>
      }
    >
      <Panel id="rounds" title="Your rounds" hint={times.length ? "Each dot is one click. Further left is faster." : "Each click gets a dot on this line."}>
        <Line times={times} />
        <dl className="mt-2">
          <Row name="Fastest" value={times.length ? `${Math.min(...times)} ms` : "–"} />
          <Row name="Slowest" value={times.length ? `${Math.max(...times)} ms` : "–"} />
          <Row name="Your average" value={times.length ? `${average(times)} ms` : "–"} />
        </dl>
      </Panel>
    </GamePage>
  );
}

function Say({ icon: Icon, title, big, children }: { icon: typeof Zap; title: string; big?: boolean; children?: React.ReactNode }) {
  return (
    <>
      <Icon aria-hidden className={big ? "size-16" : "size-12"} strokeWidth={1.5} />
      <span className={cn("font-semibold", big ? "text-[clamp(3.5rem,12vw,6rem)] leading-none tracking-[-0.03em]" : "text-h2")}>{title}</span>
      {children && <span className="max-w-112 text-lead text-balance">{children}</span>}
    </>
  );
}

const LEAST = 100;
const MOST = 500;
const place = (time: number) => ((Math.min(MOST, Math.max(LEAST, time)) - LEAST) / (MOST - LEAST)) * 100;

/** All clicks on one line, with the average of the lab study. */
function Line({ times }: { times: readonly number[] }) {
  return (
    <div className="mt-4 px-3 pb-1">
      <div className="relative h-28">
        <div className="absolute inset-x-0 top-18 h-1 rounded-full bg-muted" />
        <div className="absolute top-8 h-13 w-0.5 -translate-x-1/2 bg-foreground/70" style={{ left: `${place(LAB)}%` }} />
        <p className="absolute top-0 -translate-x-1/2 text-center text-sm whitespace-nowrap text-muted-foreground" style={{ left: `${place(LAB)}%` }}>
          Lab average {LAB} ms
        </p>
        {times.map((time, index) => (
          <span key={index} title={`Round ${index + 1}: ${time} ms`} className="pop-in absolute top-18 -mt-2 -ml-2.5 size-5 rounded-full border-2 border-card bg-brand" style={{ left: `${place(time)}%` }}>
            <span className="sr-only">
              Round {index + 1}: {time} ms
            </span>
          </span>
        ))}
        {[100, 200, 300, 400, 500].map((time) => (
          <span key={time} aria-hidden className="absolute top-22 -translate-x-1/2 text-sm text-tertiary tabular-nums" style={{ left: `${place(time)}%` }}>
            {time === MOST ? "500+" : time}
          </span>
        ))}
      </div>
    </div>
  );
}

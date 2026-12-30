"use client";

import { useEffect, useEffectEvent, useId, useRef, useState, useSyncExternalStore } from "react";
import { Sparkles } from "lucide-react";

import type { Burst } from "@/components/games/confetti";
import { useGameKeys } from "@/components/games/controls";
import { GamePage } from "@/components/games/frame";
import { Setting, ToggleRow } from "@/components/image/fields";
import { ResetButton } from "@/components/time/parts";
import { Row } from "@/components/units/parts";
import { Button } from "@/components/ui/button";
import { answers, ask, type Mood } from "@/lib/games/eight-ball";
import { play } from "@/lib/games/sounds";
import { randomBelow } from "@/lib/random";
import { cn } from "@/lib/utils";

const SHAKE = 1000;
const glow: Record<Mood, string> = { yes: "#7ce0b8", maybe: "#ffd076", no: "#ff9d8c" };
const chips: Record<Mood, string> = { yes: "bg-success-soft text-success", maybe: "bg-amber/20 text-on-amber", no: "bg-error-soft text-error" };
/** It nods, shakes its head, or cannot decide. */
const sways: Record<Mood, string> = { yes: "ball-yes [animation-delay:750ms]", maybe: "ball-maybe [animation-delay:750ms]", no: "ball-no [animation-delay:750ms]" };
const kinds: readonly [Mood, string][] = [
  ["yes", "Yes"],
  ["maybe", "Undecided"],
  ["no", "No"],
];

interface Reply {
  id: number;
  question: string;
  text: string;
  mood: Mood;
}

/** Ask a yes or no question, shake the ball, and read what comes up. */
export function MagicBall({ aside }: { aside: React.ReactNode }) {
  const id = useId();
  const [question, setQuestion] = useState("");
  const [replies, setReplies] = useState<readonly Reply[]>([]);
  const [shaking, setShaking] = useState(false);
  const [byHand, setByHand] = useState(false);
  const [burst, setBurst] = useState<Burst>();
  const ball = useRef<HTMLDivElement>(null);
  const last = shaking ? undefined : replies[0];

  const reveal = useEffectEvent(() => {
    const reply = { ...ask(randomBelow), id: (replies[0]?.id ?? 0) + 1, question: question.trim() };
    setReplies([reply, ...replies].slice(0, 30));
    setShaking(false);
    play(reply.mood === "yes" ? "win" : reply.mood === "no" ? "lose" : "draw", { after: 0.25, volume: 0.75 });
    if (reply.mood === "yes") setBurst({ id: reply.id, colors: ["#8247d6", "#b99cf0", "#ffc247", "#7ce0b8"], y: 0.5, count: 60 });
  });
  useEffect(() => {
    if (!shaking) return;
    const timer = setTimeout(reveal, SHAKE);
    return () => clearTimeout(timer);
  }, [shaking]);

  function shake() {
    if (shaking) return;
    setShaking(true);
    play("shake");
    navigator.vibrate?.([30, 60, 30, 60, 30]);
  }

  const onMotion = useEffectEvent(shake);
  useEffect(() => {
    if (!byHand) return;
    let last = 0;
    const moved = ({ acceleration }: DeviceMotionEvent) => {
      const force = Math.hypot(acceleration?.x ?? 0, acceleration?.y ?? 0, acceleration?.z ?? 0);
      if (force < 14 || Date.now() - last < 1500) return;
      last = Date.now();
      onMotion();
    };
    window.addEventListener("devicemotion", moved);
    return () => window.removeEventListener("devicemotion", moved);
  }, [byHand]);

  useGameKeys(ball, (key, event) => {
    if (key !== " ") return false;
    if (!event.repeat) shake();
  });

  return (
    <GamePage
      aside={aside}
      burst={burst}
      sample={() => play("shake")}
      options={
        <form
          className="contents sm:flex sm:min-w-0 sm:flex-1 sm:gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            shake();
          }}
        >
          <label htmlFor={id} className="sr-only">
            Your question
          </label>
          <input
            id={id}
            maxLength={160}
            autoComplete="off"
            enterKeyHint="go"
            value={question}
            placeholder="Ask a yes or no question, or just think of one"
            onChange={(event) => setQuestion(event.target.value)}
            className="h-11 min-w-0 rounded-control max-sm:basis-full sm:flex-1 border border-input bg-background px-4 transition-colors duration-120 placeholder:text-tertiary/80 hover:border-brand-line"
          />
          <Button type="submit" aria-disabled={shaking} className="max-sm:flex-1">
            <Sparkles strokeWidth={1.75} />
            Shake the ball
          </Button>
        </form>
      }
      stage={
        <div className="relative grid place-items-center overflow-hidden rounded-panel bg-[radial-gradient(circle_at_50%_38%,#f8f4ff,#e2d5f9)] py-9 group-data-full/game:min-h-(--side) md:py-12">
          <Stars />
          <div ref={ball} data-board className="relative w-[min(74%,24rem)] group-data-full/game:w-[min(74%,calc(var(--side)*0.8))]">
            <div aria-hidden className={cn("absolute -bottom-[5%] left-[14%] h-[9%] w-[72%] rounded-[50%] bg-[#2a1550]/30 blur-md transition-transform duration-300", shaking && "scale-90")} />
            <button type="button" onClick={shake} className="block w-full cursor-pointer rounded-full focus-visible:outline-offset-4">
              <span className="sr-only">Shake the ball</span>
              <span aria-hidden key={shaking ? "shaking" : (last?.id ?? "still")} className={cn("block", shaking ? "ball-shake" : last && sways[last.mood])}>
                <Ball reply={last} />
              </span>
            </button>
          </div>
          <p aria-live="polite" className="sr-only">
            {last && `The ball says: ${last.text}`}
          </p>
        </div>
      }
      side={
        <>
          <Setting title="What the ball can say">
            <dl className="-my-3">
              {kinds.map(([mood, name]) => (
                <Row key={mood} name={name} value={`${answers.filter((answer) => answer.mood === mood).length} answers`} />
              ))}
            </dl>
            <p className="mt-4 text-sm text-tertiary">All 20 are equally likely, every time.</p>
          </Setting>
          <Motion on={byHand} onChange={setByHand} />
        </>
      }
    >
      <section aria-labelledby="asked-title" className="rounded-panel border border-input bg-card p-4 pt-5 md:p-6">
        <div className="flex min-h-9 items-center justify-between gap-4">
          <h2 id="asked-title" className="text-h4 font-semibold">
            What you asked
          </h2>
          {replies.length > 0 && <ResetButton onClick={() => setReplies([])}>Clear</ResetButton>}
        </div>
        {replies.length === 0 ? (
          <p className="mt-1 text-muted-foreground">Your questions and the answers gather here. They are gone when you close the page.</p>
        ) : (
          <ul className="mt-2">
            {replies.map((reply) => (
              <li key={reply.id} className="flex min-h-13 flex-wrap items-center justify-between gap-x-4 gap-y-1.5 border-b py-2.5 last:border-b-0">
                <span className={cn("min-w-0 break-words", !reply.question && "text-tertiary")}>{reply.question || "A question you kept to yourself"}</span>
                <span className={cn("rounded-chip px-2 py-0.5 text-sm font-medium", chips[reply.mood])}>{reply.text}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </GamePage>
  );
}

const stars = [
  { x: 7, y: 24, size: 26 },
  { x: 14, y: 68, size: 16 },
  { x: 22, y: 38, size: 12 },
  { x: 25, y: 82, size: 24 },
  { x: 76, y: 20, size: 15 },
  { x: 81, y: 72, size: 28 },
  { x: 88, y: 42, size: 18 },
  { x: 94, y: 80, size: 13 },
];

/** Quiet stars beside the ball. A phone has no room for them. */
function Stars() {
  return stars.map(({ x, y, size }, index) => (
    <svg key={x} aria-hidden viewBox="-10 -10 20 20" className="twinkle absolute max-md:hidden" style={{ left: `${x}%`, top: `${y}%`, width: size, height: size, animationDelay: `${index * -740}ms` }}>
      <path d="M0-10Q1.5-1.5 10 0 1.5 1.5 0 10-1.5 1.5-10 0-1.5-1.5 0-10Z" fill="#a988e6" />
    </svg>
  ));
}

const bubbles = [
  { x: 34, size: 5, delay: 0 },
  { x: 62, size: 7, delay: 900 },
  { x: 47, size: 4, delay: 1700 },
  { x: 71, size: 4, delay: 2300 },
  { x: 28, size: 6, delay: 2700 },
];

/** A dark ball with an eight. When it answers, the eight turns away and a round window opens. */
function Ball({ reply }: { reply?: Reply }) {
  return (
    <span className="relative block aspect-square rounded-full bg-[radial-gradient(circle_at_34%_26%,#6c4bb8_0%,#3a2275_26%,#1d1140_58%,#0e0723_100%)] shadow-[inset_0_-10px_26px_rgb(130_71_214/0.35),0_18px_30px_-14px_rgb(29_17_64/0.7)]">
      {/* The light of the room */}
      <span className="absolute top-[7%] left-[19%] h-[15%] w-[30%] -rotate-[28deg] rounded-[50%] bg-white/28 blur-[5px]" />
      <span className="absolute right-[17%] bottom-[9%] h-[7%] w-[22%] -rotate-[32deg] rounded-[50%] bg-[#b99cf0]/35 blur-[6px]" />
      {reply ? (
        <span className="rise-in absolute inset-[17%] grid place-items-center overflow-hidden rounded-full bg-[radial-gradient(circle_at_50%_30%,#4a2f94,#23134f_62%,#150a33)] shadow-[inset_0_7px_16px_rgb(0_0_0/0.6),0_0_0_4px_rgb(255_255_255/0.13)]">
          <span className="absolute inset-[12%] rounded-full opacity-30 blur-2xl" style={{ background: glow[reply.mood] }} />
          {bubbles.map(({ x, size, delay }) => (
            <span key={x} className="bubble absolute bottom-[8%] rounded-full bg-white/35 [--rise:9rem] motion-reduce:hidden" style={{ left: `${x}%`, width: size, height: size, animationDelay: `${delay}ms` }} />
          ))}
          <span className="surface relative max-w-[82%] text-center text-[clamp(1.25rem,5.6vw,1.75rem)] leading-tight font-semibold text-balance text-white xl:text-[1.75rem]" style={{ textShadow: `0 0 22px ${glow[reply.mood]}`, animationDelay: "120ms" }}>
            {reply.text}
          </span>
        </span>
      ) : (
        <span className="absolute top-[21%] left-[27%] grid size-[46%] place-items-center rounded-full bg-[radial-gradient(circle_at_40%_32%,#ffffff,#f1ebfb_62%,#d3c6ec)] text-[clamp(4rem,19vw,6.5rem)] leading-none font-semibold text-[#1d1140] xl:text-[6.5rem]">8</span>
      )}
    </span>
  );
}

type WithPermission = typeof DeviceMotionEvent & { requestPermission?: () => Promise<"granted" | "denied"> };
const never = () => () => undefined;
const canMove = () => "DeviceMotionEvent" in window && matchMedia("(pointer: coarse)").matches;

/** Phones can be shaken for real. An iPhone asks for permission first. */
function Motion({ on, onChange }: { on: boolean; onChange: (on: boolean) => void }) {
  const able = useSyncExternalStore(never, canMove, () => false);
  const [refused, setRefused] = useState(false);
  if (!able) return null;
  return (
    <Setting title="Shake for real">
      <ToggleRow
        label="Shake your phone"
        note={refused ? "Your phone did not allow it. You can still tap the ball." : "Ask, and give the phone a good shake."}
        checked={on}
        onChange={async (next) => {
          const { requestPermission } = DeviceMotionEvent as WithPermission;
          const fine = !next || !requestPermission || (await requestPermission.call(DeviceMotionEvent).catch(() => "denied")) === "granted";
          setRefused(!fine);
          onChange(next && fine);
        }}
      />
    </Setting>
  );
}

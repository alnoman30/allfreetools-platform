"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { Delete, Download, Eraser, Play, Square } from "lucide-react";

import { Range, Setting } from "@/components/image/fields";
import { Panel } from "@/components/money/parts";
import { Action, card, TextBox } from "@/components/text/parts";
import { Button } from "@/components/ui/button";
import { CopyButton, layout } from "@/components/units/parts";
import { save } from "@/lib/save-file";
import { dotLength, fromMorse, letterOf, morse, schedule, toSigns, writeMorse, type Sign } from "@/lib/text/morse";
import { morseSamples, playSamples, toWav } from "@/lib/text/morse-sound";
import { cn } from "@/lib/utils";

/** So many words can be drawn at once without making the page slow. */
const DRAWN = 40;
/** Letters first, then numbers. */
const chart = Object.entries(morse).sort(([a], [b]) => Number(/\w/.test(b)) - Number(/\w/.test(a)) || Number(/\d/.test(a)) - Number(/\d/.test(b)));

/** Translates while someone types into either box, plays it, and listens to taps. */
export function MorseCode() {
  const [typed, setTyped] = useState<{ side: "text" | "code"; value: string }>({ side: "text", value: "" });
  const [speed, setSpeed] = useState(15);
  const [pitch, setPitch] = useState(600);
  /** What is heard right now: the word, the letter, and whether there is a sound. */
  const [now, setNow] = useState<{ word: number; sign: number; on: boolean }>();
  const stop = useRef<(() => void) | undefined>(undefined);
  useEffect(() => () => stop.current?.(), []);

  const read = typed.side === "code" ? fromMorse(typed.value) : undefined;
  const text = read ? read.text : typed.value;
  const words = toSigns(text);
  const code = typed.side === "code" ? typed.value : writeMorse(words);
  const missing = typed.side === "text" ? [...new Set(words.flat().flatMap((sign) => (sign.code ? [] : sign.letter)))] : [];
  const plan = schedule(words);
  const dot = dotLength(speed);
  const playing = now !== undefined;

  function change(side: "text" | "code", value: string) {
    stop.current?.();
    setTyped({ side, value });
  }

  function start() {
    if (playing) return stop.current?.();
    let last = "";
    setNow({ word: 0, sign: 0, on: false });
    stop.current = playSamples(
      (rate) => morseSamples(plan.beeps, plan.length, { dot, pitch }, rate),
      (seconds) => {
        const at = (seconds * 1000) / dot - 0.5;
        const beep = plan.beeps.findLast((one) => one.at <= at) ?? plan.beeps[0];
        const on = at >= beep.at && at < beep.at + beep.length;
        const key = `${beep.word} ${beep.sign} ${on}`;
        if (key !== last) setNow({ word: beep.word, sign: beep.sign, on });
        last = key;
      },
      () => setNow(undefined),
    );
  }

  return (
    <div className={layout.page}>
      <div className={card}>
        <div className="grid gap-5 md:grid-cols-2">
          <TextBox
            label="Text"
            value={text}
            onChange={(value) => change("text", value)}
            placeholder="Type text here"
            large
            boxClass="min-h-40"
            problem={missing.length ? `Morse code has no sign for ${missing.slice(0, 5).join(" ")}` : undefined}
            actions={
              <>
                {!text && <Action onClick={() => change("text", "SOS")}>Try SOS</Action>}
                <CopyButton text={text || undefined} label="Copy the text" />
              </>
            }
          />
          <TextBox
            label="Morse code"
            value={code}
            onChange={(value) => change("code", value)}
            placeholder="Or type dots and dashes here"
            mono
            spaced
            boxClass="min-h-40 bg-brand-tint"
            problem={read?.unknown.length ? `No letter has this code: ${[...new Set(read.unknown)].slice(0, 3).join("  ")}` : undefined}
            note="A space between letters, and a slash between words."
            actions={
              <>
                <Action icon={Eraser} disabled={!typed.value} onClick={() => change("text", "")}>
                  Clear
                </Action>
                <CopyButton text={code || undefined} label="Copy the Morse code" />
              </>
            }
          />
        </div>
        <div className="mt-5 grid gap-4 rounded-panel bg-[#10261b] p-4 text-white sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center sm:gap-6 sm:p-6">
          <Lamp on={Boolean(now?.on)} />
          <Tape words={words} now={now} />
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          <Button variant="amber" disabled={!plan.beeps.length} onClick={start}>
            {playing ? <Square className="fill-current" /> : <Play className="fill-current" />}
            {playing ? "Stop" : "Play"}
          </Button>
          <Button variant="outline" disabled={!plan.beeps.length || plan.length * dot > 600_000} onClick={() => save(toWav(morseSamples(plan.beeps, plan.length, { dot, pitch }, 11_025), 11_025), "morse-code.wav")}>
            <Download strokeWidth={1.75} />
            Save the sound
          </Button>
        </div>
      </div>

      <div className="grid gap-5 xl:gap-6">
        <div className="rounded-panel border border-input bg-card p-5">
          <Setting title="Sound">
            <div className="grid gap-5">
              <Range label="Speed" value={speed} onChange={(value) => { stop.current?.(); setSpeed(value); }} min={5} max={30} format={(value) => `${value} words a minute`} />
              <Range label="Pitch" value={pitch} onChange={(value) => { stop.current?.(); setPitch(value); }} min={300} max={1000} step={50} format={(value) => `${value} Hz`} />
            </div>
          </Setting>
        </div>
        <TapPad onLetter={(letter) => change("text", text + letter)} onDelete={() => change("text", text.slice(0, -1))} empty={!text} />
      </div>

      <div className="min-w-0 lg:col-span-2">
        <Panel id="chart" title="The Morse alphabet" hint="Tap a sign to add it to your text.">
          <ul className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-2">
            {chart.map(([letter, own]) => (
              <li key={letter}>
                <button type="button" aria-label={`${letter}, ${own.replaceAll(".", "dot ").replaceAll("-", "dash ")}`} onClick={() => change("text", text + letter)} className="flex h-12 w-full items-center justify-between gap-2 rounded-control border border-border px-3 transition-colors duration-120 hover:border-brand-line hover:bg-brand-tint">
                  <span className="text-h4 font-semibold">{letter}</span>
                  <Marks code={own} className="bg-brand" />
                </button>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}

/** Dots and dashes, drawn to scale: a dash is three dots long. */
function Marks({ code, className, large }: { code: string; className?: string; large?: boolean }) {
  return (
    <span aria-hidden className={cn("flex", large ? "gap-1" : "gap-[3px]")}>
      {Array.from(code, (mark, index) => (
        <span key={index} className={cn("rounded-full", large ? (mark === "-" ? "h-2.5 w-7.5" : "size-2.5") : mark === "-" ? "h-1.25 w-3.75" : "size-1.25", className)} />
      ))}
    </span>
  );
}

function Lamp({ on }: { on: boolean }) {
  return (
    <span aria-hidden className="relative mx-auto grid size-24 place-items-center rounded-full bg-white/8 sm:size-32">
      <span className={cn("absolute inset-0 rounded-full bg-amber/30 transition-opacity duration-75", on ? "opacity-100" : "opacity-0")} />
      <span className={cn("size-14 rounded-full transition-colors duration-75 sm:size-18", on ? "bg-amber" : "bg-white/14")} />
    </span>
  );
}

function Tape({ words, now }: { words: readonly (readonly Sign[])[]; now?: { word: number; sign: number; on: boolean } }) {
  const tape = useRef<HTMLDivElement>(null);
  const place = now ? `${now.word}-${now.sign}` : undefined;
  // Follows the letter that is heard, and only inside the tape.
  useEffect(() => {
    const box = tape.current;
    const sign = place && box?.querySelector<HTMLElement>(`[data-sign="${place}"]`);
    if (box && sign) box.scrollTo({ top: sign.offsetTop - box.clientHeight / 2 + sign.clientHeight / 2, behavior: "smooth" });
  }, [place]);
  if (!words.length) return <p className="text-center text-white/75 sm:text-left">Your message appears here, and the lamp sends it.</p>;
  return (
    <div ref={tape} tabIndex={0} role="group" aria-label="Your message in dots and dashes" className="relative flex max-h-44 flex-wrap gap-x-8 gap-y-4 overflow-y-auto">
      {words.slice(0, DRAWN).map((word, wordIndex) => (
        <span key={wordIndex} className="flex flex-wrap gap-x-4 gap-y-3">
          {word.map((sign, signIndex) => {
            const here = now?.word === wordIndex && now.sign === signIndex;
            return (
              <span key={signIndex} data-sign={`${wordIndex}-${signIndex}`} className="flex flex-col items-start gap-2">
                <span className={cn("text-h4 leading-5 font-semibold transition-colors duration-120", here ? "text-amber" : "text-white")}>{sign.letter}</span>
                {sign.code ? <Marks large code={sign.code} className={here ? "bg-amber" : "bg-white/60"} /> : <span className="text-sm leading-2.5 text-white/60">–</span>}
              </span>
            );
          })}
        </span>
      ))}
      {words.length > DRAWN && <span className="self-end text-sm text-white/75">and {words.length - DRAWN} more words</span>}
    </div>
  );
}

/** Taps shorter than this are dots. */
const DOT = 200;
const LETTER = 650;
const WORD = 1500;

/** Hold for a dash and tap for a dot. A short rest ends the letter, and a long one ends the word. */
function TapPad({ onLetter, onDelete, empty }: { onLetter: (letter: string) => void; onDelete: () => void; empty: boolean }) {
  const [taps, setTaps] = useState("");
  const [down, setDown] = useState(false);
  const since = useRef(0);
  const rest = useRef<ReturnType<typeof setTimeout>>(undefined);
  const tone = useRef<{ context: AudioContext; level: GainNode }>(undefined);
  const add = useEffectEvent(onLetter);

  useEffect(
    () => () => {
      clearTimeout(rest.current);
      void tone.current?.context.close();
    },
    [],
  );
  useEffect(() => {
    if (!taps || down) return;
    const timer = setTimeout(() => {
      const letter = letterOf(taps);
      setTaps("");
      if (!letter) return;
      add(letter);
      clearTimeout(rest.current);
      rest.current = setTimeout(() => add(" "), WORD - LETTER);
    }, LETTER);
    return () => clearTimeout(timer);
  }, [taps, down]);

  function sound(on: boolean) {
    try {
      if (!tone.current) {
        const context = new AudioContext();
        const wave = context.createOscillator();
        const level = context.createGain();
        wave.frequency.value = 600;
        level.gain.value = 0;
        wave.connect(level).connect(context.destination);
        wave.start();
        tone.current = { context, level };
      }
      tone.current.level.gain.setTargetAtTime(on ? 0.25 : 0, tone.current.context.currentTime, 0.004);
    } catch {
      // The pad works without a sound.
    }
  }
  function press(at: number) {
    if (down) return;
    clearTimeout(rest.current);
    since.current = at;
    setDown(true);
    sound(true);
  }
  function release(at: number) {
    if (!down) return;
    setDown(false);
    sound(false);
    setTaps((now) => (now + (at - since.current < DOT ? "." : "-")).slice(-7));
  }

  return (
    <section aria-labelledby="tap-title" className="rounded-panel border border-input bg-card p-5">
      <div className="flex min-h-9 items-center justify-between gap-2">
        <h2 id="tap-title" className="text-sm font-medium">
          Tap it yourself
        </h2>
        <Action icon={Delete} disabled={empty} onClick={onDelete} className="-mr-2">
          Delete
        </Action>
      </div>
      <button
        type="button"
        aria-label="Tap here: Morse key, tap for a dot, hold for a dash"
        onContextMenu={(event) => event.preventDefault()}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          press(event.timeStamp);
        }}
        onPointerUp={(event) => release(event.timeStamp)}
        onPointerCancel={(event) => release(event.timeStamp)}
        onKeyDown={(event) => {
          if (event.key !== " " && event.key !== "Enter") return;
          event.preventDefault();
          if (!event.repeat) press(event.timeStamp);
        }}
        onKeyUp={(event) => (event.key === " " || event.key === "Enter") && release(event.timeStamp)}
        onBlur={(event) => release(event.timeStamp)}
        className={cn("mt-2 grid h-28 w-full touch-none place-items-center rounded-panel transition-colors duration-75 select-none", down ? "bg-amber text-on-amber" : "bg-brand-soft text-brand-text")}
      >
        <span className="grid justify-items-center gap-3">
          <span className="flex h-3 items-center">{taps ? <Marks large code={taps} className="bg-current" /> : null}</span>
          <span className="text-h4 font-semibold">{taps ? (letterOf(taps) ?? "?") : "Tap here"}</span>
        </span>
      </button>
      <p className="mt-3 text-sm text-tertiary">Tap for a dot, hold for a dash. Wait a moment, and the letter goes into your text.</p>
    </section>
  );
}

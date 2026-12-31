"use client";

import { useId, useMemo, useRef, useState } from "react";

import type { Burst } from "@/components/games/confetti";
import { useGameKeys } from "@/components/games/controls";
import { GamePage } from "@/components/games/frame";
import { Panel, Stepper } from "@/components/generators/parts";
import { answerText, Counts, Wheel, type Slice, type Spin } from "@/components/generators/wheel";
import { Segmented, Setting, ToggleRow } from "@/components/image/fields";
import { ResetButton } from "@/components/time/parts";
import { Button } from "@/components/ui/button";
import { play } from "@/lib/games/sounds";
import { spread } from "@/lib/generators/wheel";
import { randomBelow } from "@/lib/random";
import { cn } from "@/lib/utils";

type Answer = "yes" | "no" | "maybe";
type Slices = Record<Answer, number>;

const looks: Record<Answer, Slice & { text: string; chip: string; sway: string }> = {
  yes: { label: "Yes", fill: "#2a9d68", ink: "#ffffff", text: "#1a7a4d", chip: "bg-success-soft text-success", sway: "ball-yes" },
  no: { label: "No", fill: "#e5573b", ink: "#ffffff", text: "#c03a20", chip: "bg-error-soft text-error", sway: "ball-no" },
  maybe: { label: "Maybe", fill: "#ffc247", ink: "#33260a", text: "#7d5400", chip: "bg-amber/20 text-on-amber", sway: "ball-maybe" },
};
const kinds = Object.keys(looks) as Answer[];
const presets: Record<"two" | "three", Slices> = { two: { yes: 5, no: 5, maybe: 0 }, three: { yes: 4, no: 4, maybe: 4 } };

interface Result {
  id: number;
  question: string;
  answer: Answer;
}

/** Ask, spin, and the wheel stops on yes or no, or on maybe for those who want it. */
export function YesOrNoWheel() {
  const id = useId();
  const [counts, setCounts] = useState<Slices>(presets.two);
  const [question, setQuestion] = useState("");
  const [spin, setSpin] = useState<Spin>();
  const [won, setWon] = useState<number>();
  const [results, setResults] = useState<readonly Result[]>([]);
  const [quick, setQuick] = useState(false);
  const [burst, setBurst] = useState<Burst>();
  const board = useRef<HTMLDivElement>(null);
  /** The words that change while the wheel turns. They are written past React. */
  const live = useRef<HTMLSpanElement>(null);

  const answers = useMemo(() => spread(counts), [counts]);
  const slices = useMemo(() => answers.map((answer) => looks[answer]), [answers]);
  const last = won === undefined || spin ? undefined : results[0];
  const preset = counts.maybe ? "three" : "two";

  function start(direction: 1 | -1 = 1) {
    if (spin) return;
    setWon(undefined);
    setSpin({ id: (results[0]?.id ?? 0) + 1, at: randomBelow(answers.length), direction });
  }
  function end() {
    if (!spin) return;
    const answer = answers[spin.at];
    setWon(spin.at);
    setSpin(undefined);
    setResults([{ id: spin.id, question: question.trim(), answer }, ...results].slice(0, 100));
    play(answer === "yes" ? "win" : answer === "no" ? "lose" : "draw", { volume: 0.7 });
    if (answer === "yes") setBurst({ id: spin.id, colors: ["#2a9d68", "#8fd6b4", "#ffc247", "#4a52e0"], y: 0.75, count: 70 });
  }
  function change(next: Slices) {
    setCounts(next);
    setSpin(undefined);
    setWon(undefined);
  }

  useGameKeys(board, (key, event) => {
    if (key !== " ") return false;
    if (!event.repeat) start();
  });

  const tally = kinds.filter((kind) => counts[kind] || results.some(({ answer }) => answer === kind)).map((kind) => ({ name: looks[kind].label, value: results.filter(({ answer }) => answer === kind).length, dot: looks[kind].fill }));
  const total = answers.length;

  return (
    <GamePage
      burst={burst}
      sample={() => play("win", { volume: 0.7 })}
      options={
        <>
          <Segmented
            label="Answers"
            value={preset}
            onChange={(value) => change(presets[value])}
            options={[
              { value: "two", label: "Yes or no" },
              { value: "three", label: "Or maybe" },
            ]}
            className="w-60 max-sm:flex-1"
          />
          <label htmlFor={id} className="sr-only">
            Your question
          </label>
          <input
            id={id}
            maxLength={160}
            autoComplete="off"
            enterKeyHint="go"
            value={question}
            placeholder="Your question, if you like"
            onChange={(event) => setQuestion(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") start();
            }}
            className="h-11 min-w-0 rounded-control border border-input bg-background px-4 transition-colors duration-120 placeholder:text-tertiary/80 hover:border-brand-line max-sm:order-last max-sm:basis-full sm:flex-1"
          />
        </>
      }
      stage={
        <>
          <Wheel
            board={board}
            onPass={(label) => {
              if (live.current) live.current.textContent = label;
            }}
            slices={slices}
            spin={spin}
            won={won}
            quick={quick}
            onSpin={start}
            onEnd={end}
            middle={
              <>
                <p className={cn(answerText, !spin && !last && "text-[calc(var(--r)*0.105)] text-brand-text")}>
                  {spin ? (
                    <span ref={live} aria-hidden className="text-tertiary" />
                  ) : last ? (
                    <span key={last.id} className={cn("inline-block", looks[last.answer].sway)} style={{ color: looks[last.answer].text }}>
                      {looks[last.answer].label}
                    </span>
                  ) : (
                    "Yes or no?"
                  )}
                </p>
                <Button variant="amber" aria-disabled={Boolean(spin)} onClick={() => start()} className="min-w-28 sm:min-w-36">
                  {last ? "Spin again" : "Spin"}
                </Button>
              </>
            }
          >
            <Counts inside rows={tally} />
          </Wheel>
          <Counts rows={tally} />
          <p aria-live="polite" className="sr-only">
            {last && `The wheel says ${looks[last.answer].label}`}
          </p>
        </>
      }
      side={
        <>
          <Setting title="Slices on the wheel" hint={`Every slice is equally likely. Yes comes up ${Math.round((counts.yes / total) * 100)}% of the time.`}>
            <div className="grid gap-2">
              {kinds.map((kind) => (
                <Stepper key={kind} label={looks[kind].label} dot={looks[kind].fill} value={counts[kind]} min={kind === "maybe" ? 0 : 1} max={12} onChange={(value) => change({ ...counts, [kind]: value })} />
              ))}
            </div>
          </Setting>
          <Setting title="Speed">
            <ToggleRow label="Quick spin" note="Two seconds instead of five." checked={quick} onChange={setQuick} />
          </Setting>
        </>
      }
    >
      <Panel title="Your spins" actions={results.length > 0 && <ResetButton onClick={() => setResults([])}>Clear</ResetButton>}>
        {results.length === 0 ? (
          <p className="mt-1 text-muted-foreground">Every answer lands in this list, with the question you typed. It is gone when you close the page.</p>
        ) : (
          <ol tabIndex={0} aria-label="Your spins" className="mt-2 max-h-96 overflow-y-auto">
            {results.map((result) => (
              <li key={result.id} className="flex min-h-13 items-center justify-between gap-x-4 border-b py-2.5 last:border-b-0">
                <span className={cn("min-w-0 break-words", !result.question && "text-tertiary")}>{result.question || `Spin ${result.id}`}</span>
                <span className={cn("shrink-0 rounded-chip px-2 py-0.5 text-sm font-medium", looks[result.answer].chip)}>{looks[result.answer].label}</span>
              </li>
            ))}
          </ol>
        )}
      </Panel>
    </GamePage>
  );
}

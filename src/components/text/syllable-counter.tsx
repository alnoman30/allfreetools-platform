"use client";

import { useDeferredValue, useState } from "react";
import { Eraser, Minus, Plus } from "lucide-react";

import { Callout, Panel } from "@/components/money/parts";
import { Action, card, Numbers, TextBox } from "@/components/text/parts";
import { layout } from "@/components/units/parts";
import { countText } from "@/lib/text/count";
import { countLines, readingEase, sayEase } from "@/lib/text/syllables";
import { cn } from "@/lib/utils";

/** By Matsuo Basho, in our own translation. */
const haiku = "An old silent pond\nA frog jumps into the pond\nSplash! Silence again";
const keyOf = (word: string) => word.toLowerCase().replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");
const MOST = 12;

/** Shows a small arc under each syllable, like the ones that children draw in school. */
export function SyllableCounter() {
  const [text, setText] = useState("");
  /** What people put right, by word. */
  const [fixed, setFixed] = useState<Readonly<Record<string, number>>>({});
  const [chosen, setChosen] = useState<string>();
  const counted = useDeferredValue(text);
  const lines = countLines(counted).map((line) => line.map((word) => ({ ...word, count: fixed[keyOf(word.text)] ?? word.count })));
  const sums = lines.map((line) => line.reduce((sum, word) => sum + word.count, 0));
  const words = lines.flat();
  const total = sums.reduce((sum, value) => sum + value, 0);
  const full = sums.filter(Boolean);
  const isHaiku = full.join() === "5,7,5";
  const ease = words.length ? readingEase(total, words.length, countText(counted).sentences) : undefined;
  const current = words.find((word) => keyOf(word.text) === chosen);
  const byLength = [1, 2, 3, 4].map((count) => words.filter((word) => (count < 4 ? word.count === count : word.count >= 4)).length);

  return (
    <div className={layout.page}>
      <div className={card}>
        <div className="grid gap-5 xl:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] xl:gap-6">
          <TextBox
            label="Your text"
            value={text}
            onChange={(next) => {
              setText(next);
              setChosen(undefined);
            }}
            placeholder={"Type a word, a poem\nor a song"}
            spellCheck
            boxClass="min-h-44 xl:min-h-88"
            actions={
              <>
                {!text && <Action onClick={() => setText(haiku)}>Try a haiku</Action>}
                <Action icon={Eraser} disabled={!text} onClick={() => setText("")}>
                  Clear
                </Action>
              </>
            }
          />
          <div className="flex min-w-0 flex-col">
            <p className="mb-2 flex min-h-9 items-center text-sm font-medium">Syllables in each line</p>
            <div className="flex min-h-44 flex-1 flex-col rounded-control bg-brand-tint xl:min-h-88">
              {words.length ? (
                <ol className="max-h-120 flex-1 overflow-y-auto px-4 py-3">
                  {lines.map((line, index) =>
                    line.length ? (
                      <li key={index} className="flex items-start gap-4 border-b border-brand-line/12 py-2.5 last:border-b-0">
                        <p className="flex min-w-0 flex-1 flex-wrap gap-x-1 gap-y-1.5">
                          {line.map((word, place) => (
                            <button
                              key={place}
                              type="button"
                              aria-pressed={keyOf(word.text) === chosen}
                              aria-label={`${word.text}, ${word.count} ${word.count === 1 ? "syllable" : "syllables"}. Change it`}
                              onClick={() => setChosen(keyOf(word.text) === chosen ? undefined : keyOf(word.text))}
                              className="max-w-full rounded-chip px-1 pt-0.5 text-h4 leading-6 font-medium break-all transition-colors duration-120 hover:bg-brand-soft aria-pressed:bg-amber/35"
                            >
                              {word.text}
                              <Arcs count={word.count} />
                            </button>
                          ))}
                        </p>
                        <span className="mt-0.5 grid h-8 min-w-8 shrink-0 place-items-center rounded-full bg-brand px-2 text-sm font-semibold text-white tabular-nums">{sums[index]}</span>
                      </li>
                    ) : (
                      <li key={index} aria-hidden className="h-4" />
                    ),
                  )}
                </ol>
              ) : (
                <div className="grid flex-1 place-items-center p-6 text-center text-muted-foreground">
                  <div>
                    <p aria-hidden className="flex justify-center gap-2 text-h2 leading-10 font-semibold text-tertiary">
                      <span>
                        syllable
                        <Arcs count={3} />
                      </span>
                    </p>
                    <p className="mt-4">Each arc is one syllable.</p>
                  </div>
                </div>
              )}
              {words.length > 0 && (
                <div className="flex min-h-13 items-center justify-between gap-3 border-t border-brand-line/15 px-4 py-1.5 text-sm">
                  {current && chosen !== undefined ? (
                    <>
                      <span className="min-w-0 truncate font-medium">{chosen}</span>
                      <span className="flex items-center gap-1">
                        {([[-1, Minus, "One less"], [1, Plus, "One more"]] as const).map(([step, Icon, name], index) => (
                          <button
                            key={name}
                            type="button"
                            aria-label={name}
                            disabled={current.count + step < 1 || current.count + step > MOST}
                            onClick={() => setFixed({ ...fixed, [chosen]: current.count + step })}
                            className={cn("grid size-10 place-items-center rounded-control bg-card text-brand-text transition-colors duration-120 hover:bg-brand-soft disabled:text-tertiary/50", index && "order-last")}
                          >
                            <Icon className="size-4.5" />
                          </button>
                        ))}
                        <output className="w-7 text-center text-h4 font-semibold tabular-nums">{current.count}</output>
                      </span>
                    </>
                  ) : (
                    <span className="text-muted-foreground">Do you say it differently? Tap a word to change it.</span>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
        {isHaiku && (
          <p role="status" className="pop-in mt-4 flex items-center gap-3 rounded-control bg-amber/20 px-4 py-3 font-medium">
            This is a haiku: 5, 7 and 5 syllables.
          </p>
        )}
      </div>

      <div className="rounded-panel border border-input bg-card p-5">
        <Numbers
          main={["Syllables", total.toLocaleString("en-US")]}
          rows={[
            ["Words", words.length.toLocaleString("en-US")],
            ["Lines", String(full.length)],
            ["Syllables in a word", words.length ? (total / words.length).toFixed(1) : "–"],
            ["Syllables in a line", full.length ? (total / full.length).toFixed(1) : "–"],
          ]}
        />
        <Callout title={ease === undefined ? "How easy it is to read" : `${sayEase(ease)}: ${Math.round(Math.max(0, Math.min(100, ease)))} of 100`} good={ease !== undefined && ease >= 60}>
          {ease === undefined ? "Appears when you type a few sentences." : "Flesch reading ease. Short words and short sentences raise it."}
        </Callout>
      </div>

      <div className="min-w-0 lg:col-span-2">
        <Panel id="length" title="Short and long words" hint="How many syllables your words have.">
          <ul className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
            {byLength.map((count, index) => (
              <li key={index} className="rounded-control border border-border px-4 py-3">
                <span aria-hidden className="block w-16">
                  <Arcs count={index + 1} />
                </span>
                <p className="mt-2 text-h3 font-semibold tabular-nums">{count}</p>
                <p className="text-sm text-muted-foreground">
                  {index === 3 ? "4 or more syllables" : index ? `${index + 1} syllables` : "1 syllable"}
                </p>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}

function Arcs({ count }: { count: number }) {
  const path = Array.from({ length: count }, (_, index) => `M${index * 20 + 2} 2Q${index * 20 + 10} 12 ${index * 20 + 18} 2`).join("");
  return (
    <svg aria-hidden viewBox={`0 0 ${count * 20} 10`} preserveAspectRatio="none" className="block h-2 w-full text-[#e09a10]">
      <path d={path} fill="none" stroke="currentColor" strokeWidth={2.25} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

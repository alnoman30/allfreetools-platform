"use client";

import { useDeferredValue, useRef, useState } from "react";
import { Eraser, FileText } from "lucide-react";

import { Chips } from "@/components/generators/parts";
import { Panel } from "@/components/money/parts";
import { Action, card, CopyCta, Numbers, TextBox } from "@/components/text/parts";
import { layout } from "@/components/units/parts";
import { against, countText, limits, READING, SPEAKING, textMessages, topWords, writeMinutes } from "@/lib/text/count";
import { cn } from "@/lib/utils";

const write = (value: number) => value.toLocaleString("en-US");
const example = "Good writing is short. Say what you mean, and then stop. A short text is easier to read, easier to share and harder to misunderstand.\n\nCut every word that does no work.";
const options = [{ value: "none", label: "No limit" }, ...limits.map(({ id, name }) => ({ value: id, label: name }))];

/** Counts while someone types, and colors what is too long for a post. */
export function CharacterCounter() {
  const [text, setText] = useState("");
  const [chosen, setChosen] = useState("none");
  const file = useRef<HTMLInputElement>(null);
  // Long texts take a moment to count. Typing goes first.
  const counted = useDeferredValue(text);
  const counts = countText(counted);
  const limit = limits.find(({ id }) => id === chosen);
  const { used, cut } = limit ? against(text, limit) : { used: 0, cut: undefined };
  const sms = textMessages(counted);
  const words = topWords(counted, 8);

  return (
    <div className={layout.page}>
      <div className={card}>
        <div className="flex">
          <Chips label="Limit" value={chosen} onChange={setChosen} options={options} className="flex-1" />
        </div>
        <TextBox
          label="Your text"
          hideLabel
          value={text}
          onChange={setText}
          placeholder="Type or paste your text here"
          spellCheck
          boxClass="min-h-64 md:min-h-80"
          className="mt-4"
          marks={
            cut !== undefined && (
              <>
                {text.slice(0, cut)}
                <mark className="rounded-[2px] bg-[#f8c5be] text-transparent">{text.slice(cut)}</mark>
              </>
            )
          }
        />
        {limit && (
          <div className="mt-3">
            <div aria-hidden className="h-2 overflow-hidden rounded-full bg-muted">
              <div className={cn("h-full rounded-full transition-[width] duration-200", used > limit.max ? "bg-error" : "bg-brand")} style={{ width: `${Math.min(100, (used / limit.max) * 100)}%` }} />
            </div>
            <p role="status" className="mt-2 flex flex-wrap justify-between gap-x-6 text-sm tabular-nums">
              <span className={cn("font-medium", used > limit.max && "text-error")}>
                {used > limit.max ? `${write(used - limit.max)} too many. ${limit.soft ? "Google may cut the red part." : "The red part does not fit."}` : `${write(limit.max - used)} left`}
              </span>
              <span className="text-muted-foreground">
                {write(used)} of {write(limit.max)}
                {limit.weighted && ", as X counts them"}
              </span>
            </p>
          </div>
        )}
        <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-3">
          <CopyCta text={text || undefined}>Copy text</CopyCta>
          <span className="ml-auto flex flex-wrap max-sm:-ml-2">
            {!text && <Action onClick={() => setText(example)}>Try an example</Action>}
            <Action icon={FileText} onClick={() => file.current?.click()}>
              Open a file
            </Action>
            <Action icon={Eraser} disabled={!text} onClick={() => setText("")}>
              Clear
            </Action>
          </span>
          <input
            ref={file}
            type="file"
            accept=".txt,.md,text/plain"
            aria-label="Text file"
            tabIndex={-1}
            className="sr-only"
            onChange={(event) => {
              void event.target.files?.[0]?.text().then(setText);
              event.target.value = "";
            }}
          />
        </div>
      </div>

      <div className="rounded-panel border border-input bg-card p-5">
        <Numbers
          main={["Characters", write(counts.characters)]}
          rows={[
            ["Without spaces", write(counts.withoutSpaces)],
            ["Words", write(counts.words)],
            ["Sentences", write(counts.sentences)],
            ["Paragraphs", write(counts.paragraphs)],
            ["Lines", write(counts.lines)],
            ["Time to read", counts.words ? writeMinutes(counts.words, READING) : "–"],
            ["Time to say it", counts.words ? writeMinutes(counts.words, SPEAKING) : "–"],
          ]}
        />
      </div>

      <div className="grid min-w-0 gap-5 lg:col-span-2 lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_23.75rem] xl:gap-6">
        <Panel id="limits" title="Where does it fit?" hint="Tap a line to see the limit in your text.">
          <ul className="mt-3 grid gap-x-10 md:grid-cols-2">
            {limits.map((one) => {
              const { used: own } = against(counted, one);
              const over = own > one.max;
              return (
                <li key={one.id}>
                  <button type="button" aria-pressed={one.id === chosen} onClick={() => setChosen(one.id === chosen ? "none" : one.id)} className="group w-full border-b py-3 text-left">
                    <span className="flex justify-between gap-3 text-sm">
                      <span className="font-medium group-hover:text-brand-text group-aria-pressed:text-brand-text">{one.name}</span>
                      <span className={cn("tabular-nums", over ? "font-medium text-error" : "text-muted-foreground")}>
                        {write(own)} of {write(one.max)}
                      </span>
                    </span>
                    <span aria-hidden className="mt-2 block h-1.5 overflow-hidden rounded-full bg-muted">
                      <span className={cn("block h-full rounded-full transition-[width] duration-200", over ? "bg-error" : "bg-brand")} style={{ width: `${Math.min(100, (own / one.max) * 100)}%` }} />
                    </span>
                  </button>
                </li>
              );
            })}
            <li className="border-b py-3 text-sm">
              <p className="flex justify-between gap-3">
                <span className="font-medium">Text messages</span>
                <span className="text-muted-foreground tabular-nums">{sms.count || "–"}</span>
              </p>
              <p className="mt-1 text-tertiary">{sms.simple ? "160 characters fit into one." : "With an emoji or a special letter, only 70 fit into one."}</p>
            </li>
          </ul>
        </Panel>
        <Panel id="words" title="Words you use most" hint="Without small ones, such as “the” and “and”.">
          {words.length ? (
            <ol className="mt-3">
              {words.map(({ word, times }) => (
                <li key={word} className="flex min-h-9 items-center gap-3 text-sm">
                  <span className="min-w-0 flex-1 truncate font-medium">{word}</span>
                  <span aria-hidden className="h-1.5 w-24 overflow-hidden rounded-full">
                    <span className="block h-full rounded-full bg-brand" style={{ width: `${(times / words[0].times) * 100}%` }} />
                  </span>
                  <span className="min-w-7 text-right text-muted-foreground tabular-nums">{times}</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-4 text-sm text-tertiary">They appear here when you type.</p>
          )}
        </Panel>
      </div>
    </div>
  );
}

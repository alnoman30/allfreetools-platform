"use client";

import { useState } from "react";
import { Eraser, Plus } from "lucide-react";

import { Segmented, Setting, ToggleRow } from "@/components/image/fields";
import { Panel } from "@/components/money/parts";
import { Action, card, TextBox } from "@/components/text/parts";
import { Button } from "@/components/ui/button";
import { CopyButton, layout } from "@/components/units/parts";
import { bytesOf, decode, encode, nameByte, writeByte, type Base } from "@/lib/text/binary";
import { splitLetters } from "@/lib/text/count";
import { cn } from "@/lib/utils";

const bases: Record<Base, { name: string; placeholder: string }> = {
  "2": { name: "Binary", placeholder: "Or type 0 and 1 here" },
  "16": { name: "Hex", placeholder: "Or type hex here, such as 48 69" },
  "10": { name: "Decimal", placeholder: "Or type numbers here, such as 72 105" },
  "8": { name: "Octal", placeholder: "Or type octal here, such as 110 151" },
};
const values = [128, 64, 32, 16, 8, 4, 2, 1] as const;
const SHOWN = 60;

/** Translates while someone types into either box, and lets people switch the bits of a letter. */
export function BinaryCode() {
  const [typed, setTyped] = useState<{ side: "text" | "code"; value: string }>({ side: "text", value: "" });
  const [base, setBase] = useState<Base>("2");
  const [spaces, setSpaces] = useState(true);
  const [byte, setByte] = useState(65);

  const read = typed.side === "code" ? decode(typed.value, base) : undefined;
  const text = read ? (read.text ?? "") : typed.value;
  const code = typed.side === "code" ? typed.value : encode(typed.value, base, spaces ? " " : "");
  const letters = splitLetters(text);
  const name = nameByte(byte);
  const letter = name ? undefined : String.fromCharCode(byte);
  const on = values.filter((value) => byte & value);
  const change = (value: string) => setTyped({ side: "text", value });

  return (
    <div className={layout.page}>
      <div className={card}>
        <div className="grid gap-5 md:grid-cols-2">
          <TextBox
            label="Text"
            value={text}
            onChange={change}
            placeholder="Type text here"
            large
            boxClass="min-h-44"
            actions={
              <>
                {!typed.value && <Action onClick={() => change("Hello!")}>Try Hello!</Action>}
                <CopyButton text={text || undefined} label="Copy the text" />
              </>
            }
          />
          <TextBox
            label={bases[base].name}
            value={code}
            onChange={(value) => setTyped({ side: "code", value })}
            placeholder={bases[base].placeholder}
            mono
            boxClass="min-h-44 bg-brand-tint"
            problem={read?.problem}
            actions={
              <>
                <Action icon={Eraser} disabled={!typed.value} onClick={() => change("")}>
                  Clear
                </Action>
                <CopyButton text={code || undefined} label={`Copy the ${bases[base].name.toLowerCase()}`} />
              </>
            }
          />
        </div>

        <section aria-labelledby="bits-title" className="mt-6 rounded-panel bg-brand-tint p-4 pt-5 md:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 id="bits-title" className="text-h4 font-semibold">
                Eight switches make a letter
              </h2>
              <p className="mt-0.5 text-sm text-muted-foreground">Turn them on and off, and watch the letter change.</p>
            </div>
            <Button variant="outline" size="sm" disabled={!letter && byte !== 32} onClick={() => change(text + String.fromCharCode(byte))}>
              <Plus strokeWidth={1.75} />
              Add to the text
            </Button>
          </div>
          <div className="mt-5 grid items-center gap-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-8">
            <div role="group" aria-label="Bits" className="grid grid-cols-8 gap-1.5 sm:gap-3">
              {values.map((value) => {
                const lit = Boolean(byte & value);
                return (
                  <button key={value} type="button" aria-pressed={lit} onClick={() => setByte(byte ^ value)} className="group grid justify-items-center gap-2">
                    <span aria-hidden className={cn("relative h-16 w-full max-w-14 rounded-full p-1 transition-colors duration-200 sm:h-20 sm:p-1.5", lit ? "bg-brand" : "bg-[color-mix(in_oklab,var(--tone)_22%,white)]")}>
                      <span className={cn("grid aspect-square w-full place-items-center rounded-full bg-card text-h4 font-semibold transition-transform duration-200 ease-lift", lit ? "translate-y-0 text-brand-text" : "translate-y-[calc(4rem-0.5rem-100%)] text-tertiary sm:translate-y-[calc(5rem-0.75rem-100%)]")}>{lit ? 1 : 0}</span>
                    </span>
                    <span className={cn("text-sm tabular-nums max-[23rem]:text-xs", lit ? "font-semibold" : "text-tertiary")}>{value}</span>
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-4 lg:w-56">
              <span className="grid size-24 shrink-0 place-items-center overflow-hidden rounded-panel bg-amber text-on-amber">
                <span className={cn("max-w-full px-1 text-center font-semibold", letter ? "text-[3.5rem] leading-none" : "text-sm")}>{letter ?? name}</span>
              </span>
              <p aria-live="polite" className="min-w-0 text-sm text-muted-foreground tabular-nums">
                {on.length ? on.join(" + ") : "All off"}
                <span className="block text-h3 font-semibold text-foreground">= {byte}</span>
              </p>
            </div>
          </div>
        </section>
      </div>

      <div className="rounded-panel border border-input bg-card p-5">
        <Setting title="Write it as">
          <Segmented<Base>
            label="Write it as"
            value={base}
            onChange={(next) => {
              // What was typed as binary cannot be read as hex, so the text stays and the numbers change.
              change(text);
              setBase(next);
            }}
            options={(["2", "16", "10", "8"] as const).map((value) => ({ value, label: bases[value].name }))}
            className="*:px-1"
          />
        </Setting>
        <Setting title="Spaces">
          <ToggleRow
            label="A space after each letter"
            note="Easier to read. Without it, all digits stand in one row."
            checked={spaces || base === "10"}
            onChange={(next) => {
              change(text);
              setSpaces(next);
            }}
          />
        </Setting>
        <Setting title="Emoji and accents">
          <p className="text-sm text-muted-foreground">They work too, and take two to four groups each. This is how the web stores text, and it is called UTF-8.</p>
        </Setting>
      </div>

      <div className="min-w-0 lg:col-span-2">
        <Panel id="letters" title="Letter by letter" hint={text ? "Tap a letter to put it on the switches." : "Your letters appear here with their numbers."}>
          <ul className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(9.5rem,1fr))] gap-2">
            {(text ? letters.slice(0, SHOWN) : Array.from("ABCabc123")).map((own, index) => {
              const bytes = bytesOf(own);
              const single = bytes.length === 1;
              return (
                <li key={index}>
                  <button type="button" disabled={!single} onClick={() => setByte(bytes[0])} className="flex min-h-14 w-full items-center gap-3 rounded-control border border-border px-3 py-2 text-left transition-colors duration-120 enabled:hover:border-brand-line enabled:hover:bg-brand-tint">
                    <span className="min-w-7 text-center text-h3 font-semibold">{own === " " ? "␣" : own === "\n" ? "↵" : own}</span>
                    <span className="min-w-0 text-sm leading-5 break-words text-muted-foreground tabular-nums">{bytes.map((one) => writeByte(one, base)).join(" ")}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          {letters.length > SHOWN && <p className="mt-3 text-sm text-tertiary">The first {SHOWN} of {letters.length.toLocaleString("en-US")} letters.</p>}
        </Panel>
      </div>
    </div>
  );
}

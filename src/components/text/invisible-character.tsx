"use client";

import { useState } from "react";
import { Eraser } from "lucide-react";

import { Setting } from "@/components/image/fields";
import { Panel, Stepper } from "@/components/money/parts";
import { Action, card, CopyCta, TextBox } from "@/components/text/parts";
import { CopyButton, layout } from "@/components/units/parts";
import { blanks, clean, inspect, writeCode } from "@/lib/text/blanks";
import { cn } from "@/lib/utils";

/** Copies something that nobody can see, and finds such things in other texts. */
export function InvisibleCharacter() {
  const [chosen, setChosen] = useState(blanks[0].id);
  const [amount, setAmount] = useState(1);
  const [copies, setCopies] = useState(0);
  const [text, setText] = useState("");
  const blank = blanks.find(({ id }) => id === chosen)!;
  const letter = String.fromCodePoint(blank.code);
  const pieces = inspect(text);
  const found = pieces.filter((piece) => piece.hidden);
  const kinds = [...new Map(found.map((piece) => [piece.hidden!.code, piece.hidden!.name])).entries()];

  return (
    <div className={layout.page}>
      <div className={card}>
        <div className="grid min-h-72 place-items-center rounded-panel bg-brand-tint px-4 py-10 text-center">
          <div className="grid justify-items-center">
            <div className="relative grid h-32 w-48 place-items-center rounded-panel border-2 border-dashed border-brand-line/45 bg-card">
              {/* The ghost shows up for a moment when something was copied. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {copies > 0 && <img key={copies} src="/assets/text/ghost.svg" alt="" className="ghost absolute h-24" />}
              <span className="sr-only">An invisible character</span>
            </div>
            <CopyCta text={letter.repeat(amount)} onCopied={() => setCopies(copies + 1)} className="mt-6 h-13 px-7 text-h4">
              {amount > 1 ? `Copy ${amount} blank characters` : "Copy blank character"}
            </CopyCta>
            <p className="mt-3 text-sm text-muted-foreground">
              {blank.name}, {writeCode(blank.code)}
            </p>
          </div>
        </div>
        <h2 className="mt-6 text-h4 font-semibold">Not accepted? Try another one</h2>
        <ul className="mt-3 grid gap-2.5 md:grid-cols-2">
          {blanks.map((one) => (
            <li key={one.id} className={cn("flex items-start rounded-control border transition-colors duration-120", one.id === chosen ? "border-brand-line bg-brand-tint" : "border-border hover:border-brand-line")}>
              <button type="button" aria-pressed={one.id === chosen} onClick={() => setChosen(one.id)} className="min-w-0 flex-1 py-3 pl-4 text-left">
                <span className="flex flex-wrap items-baseline gap-x-2">
                  <span className="font-medium">{one.name}</span>
                  <span className="text-sm text-tertiary">{writeCode(one.code)}</span>
                </span>
                <span className="mt-0.5 block text-sm text-muted-foreground">{one.use}</span>
              </button>
              <span className="mt-1.5 mr-1">
                <CopyButton text={String.fromCodePoint(one.code)} label={`Copy: ${one.name}`} />
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-panel border border-input bg-card p-5">
        <Setting title="How many">
          <Stepper small label="Characters to copy" name="character" value={amount} max={200} onChange={setAmount} />
        </Setting>
        <Setting title="Test it here">
          <label htmlFor="blank-test" className="mb-1.5 block text-sm text-muted-foreground">
            Paste it into this field
          </label>
          <BlankTest />
        </Setting>
        <Setting title="Every app is different">
          <p className="text-sm text-muted-foreground">Some apps refuse blank names, and they change their rules now and then. A blank name can also break the rules of a game or a chat.</p>
        </Setting>
      </div>

      <div className="min-w-0 lg:col-span-2">
        <Panel id="find" title="Is something hidden in your text?" hint="Paste a text from anywhere. Hidden characters can break passwords, links and code.">
          <div className="mt-4 grid gap-5 lg:grid-cols-2">
            <TextBox
              label="Text to check"
              value={text}
              onChange={setText}
              placeholder="Paste a text here"
              boxClass="min-h-40"
              actions={
                <>
                  {!text && <Action onClick={() => setText("My pass\u200bword\u00a0is \u2063not what it seems.\u200e")}>Try an example</Action>}
                  <Action icon={Eraser} disabled={!text} onClick={() => setText("")}>
                    Clear
                  </Action>
                </>
              }
            />
            <div className="flex min-w-0 flex-col">
              <p className="mb-2 flex min-h-9 items-center text-sm font-medium">What is in it</p>
              <div className="min-h-40 flex-1 rounded-control bg-brand-tint px-4 py-3.5">
                {text ? (
                  <p className="max-h-80 overflow-y-auto leading-8 break-words whitespace-pre-wrap">
                    {pieces.map((piece, index) =>
                      piece.hidden ? (
                        <mark key={index} title={piece.hidden.name} className="mx-0.5 rounded-chip bg-amber px-1.5 py-0.5 text-sm font-medium whitespace-nowrap text-on-amber">
                          {piece.hidden.code}
                        </mark>
                      ) : (
                        <span key={index}>{piece.text}</span>
                      ),
                    )}
                  </p>
                ) : (
                  <p className="text-tertiary">Hidden characters appear here in yellow.</p>
                )}
              </div>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
            <CopyCta text={found.length ? clean(pieces) : undefined}>Copy clean text</CopyCta>
            <p role="status" className="min-w-0 text-sm text-muted-foreground">
              {!text ? "" : found.length ? `${found.length} hidden: ${kinds.map(([, name]) => name.toLowerCase()).join(", ")}.` : "Nothing hidden in this text."}
            </p>
          </div>
        </Panel>
      </div>
    </div>
  );
}

function BlankTest() {
  const [value, setValue] = useState("");
  const count = Array.from(value).length;
  const hidden = inspect(value).filter((piece) => piece.hidden).length;
  return (
    <>
      <input id="blank-test" value={value} autoComplete="off" onChange={(event) => setValue(event.target.value)} className="h-11 w-full rounded-control border border-input bg-background px-3 transition-colors duration-120 hover:border-brand-line" />
      <p role="status" className={cn("mt-2 text-sm", hidden ? "font-medium text-success" : "text-tertiary")}>
        {hidden ? `It is there: ${hidden} blank ${hidden === 1 ? "character" : "characters"}.` : count ? "This text has nothing hidden in it." : "The field is empty."}
      </p>
    </>
  );
}

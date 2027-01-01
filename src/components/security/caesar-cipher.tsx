"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Check, Eraser, KeyRound, Minus, Plus, Printer } from "lucide-react";

import { ToggleRow } from "@/components/image/fields";
import { Panel } from "@/components/money/parts";
import { CipherWheel } from "@/components/security/cipher-wheel";
import { Action, card, CopyCta, TextBox } from "@/components/text/parts";
import { Button } from "@/components/ui/button";
import { CopyButton, layout } from "@/components/units/parts";
import { save } from "@/lib/save-file";
import { ALPHABET, ENGLISH, findKey, shares, shift, turnBy } from "@/lib/text/caesar";
import { wheelPdf } from "@/lib/text/wheel-pdf";
import { cn } from "@/lib/utils";

const famous = [
  { key: 3, label: "Caesar’s own, 3" },
  { key: 13, label: "ROT13" },
] as const;

/** Writes and reads while someone types into either box, and finds the key of a secret text. */
export function CaesarCipher() {
  const [typed, setTyped] = useState<{ side: "plain" | "secret"; value: string }>({ side: "plain", value: "" });
  const [spin, setSpin] = useState(3);
  /** Whether the key was chosen, or found here. A chosen key is never changed. */
  const [by, setBy] = useState<"start" | "person" | "found">("start");
  const [numbers, setNumbers] = useState(false);
  const [groups, setGroups] = useState(false);

  const key = turnBy(spin);
  const secretSide = typed.side === "secret";
  const plain = secretSide ? shift(typed.value, -key, { numbers }) : typed.value;
  const secret = secretSide ? typed.value : shift(typed.value, key, { numbers, groups });
  const guess = useMemo(() => (secretSide ? findKey(typed.value) : undefined), [secretSide, typed.value]);

  /** The ring turns the short way. */
  const near = (next: number) => spin + ((((next - key) % 26) + 39) % 26) - 13;
  function choose(next: number) {
    setSpin(next);
    setBy("person");
  }
  function typeSecret(value: string) {
    setTyped({ side: "secret", value });
    const found = by === "person" ? undefined : findKey(value);
    if (found?.sure && found.key !== key) setSpin(near(found.key));
    if (by !== "person") setBy(found?.sure ? "found" : "start");
  }
  const clear = () => {
    setTyped({ side: "plain", value: "" });
    if (by === "found") setBy("start");
  };
  const better = guess?.sure && guess.key !== key ? guess.key : undefined;

  return (
    <div className={layout.page}>
      <div className={card}>
        <div className="grid gap-5 md:grid-cols-2">
          <TextBox
            label="Message"
            value={plain}
            onChange={(value) => setTyped({ side: "plain", value })}
            placeholder="Type your message here"
            large
            boxClass="min-h-56"
            actions={
              <>
                {!typed.value && <Action onClick={() => setTyped({ side: "plain", value: "Meet me at the old bridge at noon." })}>Try an example</Action>}
                <CopyButton text={plain || undefined} label="Copy the message" />
              </>
            }
          />
          <TextBox
            label="Secret text"
            value={secret}
            onChange={typeSecret}
            placeholder="Or paste a secret text here to read it"
            large
            boxClass="min-h-56 bg-brand-tint"
            actions={
              <>
                <Action icon={Eraser} disabled={!typed.value} onClick={clear}>
                  Clear
                </Action>
                <CopyButton text={secret || undefined} label="Copy the secret text" />
              </>
            }
          />
        </div>
        <div aria-live="polite">
          {better !== undefined ? (
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-control bg-warning-soft px-4 py-3 text-sm">
              <p className="min-w-0 flex-1 basis-60">With key {key} this is not English. With key {better} it is.</p>
              <Button size="sm" variant="outline" onClick={() => choose(near(better))}>
                <KeyRound strokeWidth={1.75} />
                Use key {better}
              </Button>
            </div>
          ) : (
            secretSide &&
            by === "found" && (
              <p className="mt-4 flex items-start gap-2 rounded-control bg-success-soft px-4 py-3 text-sm">
                <KeyRound aria-hidden className="mt-0.5 size-4.5 shrink-0 text-success" strokeWidth={1.75} />
                The key is {key}. We tried all 25, and only this one gives English.
              </p>
            )
          )}
        </div>
        <div className="mt-5 flex flex-wrap items-start gap-x-10 gap-y-4 border-t pt-5">
          <div className="grid min-w-0 flex-1 basis-64 gap-4 sm:max-w-96">
            <ToggleRow label="Shift numbers too" note="With key 3, 2 becomes 5." checked={numbers} onChange={setNumbers} />
            <ToggleRow label="Groups of five" note="Capitals without gaps and signs, so nobody sees where words end." checked={groups} onChange={setGroups} />
          </div>
          <div className="flex flex-wrap gap-3 sm:ml-auto">
            <CopyCta text={(secretSide ? plain : secret) || undefined}>{secretSide ? "Copy the message" : "Copy the secret text"}</CopyCta>
          </div>
        </div>
      </div>

      <div className="rounded-panel border border-input bg-card p-4 pt-5 md:p-6">
        <CipherWheel spin={spin} onSpin={choose} />
        <div className="mt-5 flex items-center justify-between gap-3">
          <Button variant="outline" size="icon" aria-label="Key one lower" onClick={() => choose(spin - 1)} className="[&_svg]:size-5">
            <Minus />
          </Button>
          <p className="text-center leading-5.5">
            <b className="font-semibold">A</b> becomes <b className="font-semibold">{ALPHABET[key]}</b>
            <span className="block text-sm text-muted-foreground">{key === 0 ? "Key 0 changes nothing" : key === 13 ? "The same key writes and reads" : `To read it, go back ${key}`}</span>
          </p>
          <Button variant="outline" size="icon" aria-label="Key one higher" onClick={() => choose(spin + 1)} className="[&_svg]:size-5">
            <Plus />
          </Button>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 border-t pt-4">
          {famous.map((one) => (
            <button
              key={one.key}
              type="button"
              aria-pressed={key === one.key}
              onClick={() => choose(near(one.key))}
              className="h-10 rounded-control border border-input px-2 text-sm font-medium transition-colors duration-120 hover:border-brand-line hover:bg-brand-tint aria-pressed:border-brand-line aria-pressed:bg-brand-soft aria-pressed:text-brand-text"
            >
              {one.label}
            </button>
          ))}
          <Button variant="outline" className="col-span-2" onClick={() => save(wheelPdf(), "caesar-cipher-wheel.pdf")}>
            <Printer strokeWidth={1.75} />
            Print a wheel to cut out
          </Button>
        </div>
      </div>

      <div className="grid min-w-0 gap-5 lg:col-span-2 xl:gap-6">
        <AllKeys secret={secret} current={key} best={secret ? (guess ?? undefined) : undefined} onChoose={(next) => choose(near(next))} />
        <Frequencies plain={plain} fits={Boolean(plain)} />
      </div>
    </div>
  );
}

const PREVIEW = 90;

/** What the secret text says with every key, for texts that are not English too. */
function AllKeys({ secret, current, best, onChoose }: { secret: string; current: number; best?: { key: number; sure: boolean }; onChoose: (key: number) => void }) {
  const start = secret.trim().slice(0, PREVIEW).replace(/\s+/g, " ") || shift("This is how your text will look", current);
  return (
    <Panel id="keys" title="All 25 keys at once" hint={secret ? "One of them makes sense. Tap it to read the whole text." : "Paste a secret text, and the line that makes sense shows you the key."}>
      <ul className="mt-4 grid gap-0.5 md:grid-flow-col md:grid-cols-2 md:grid-rows-[repeat(13,auto)] md:gap-x-6">
        {Array.from({ length: 25 }, (_, index) => index + 1).map((key) => {
          const chosen = key === current;
          return (
            <li key={key} className="min-w-0">
              <button
                type="button"
                aria-current={chosen || undefined}
                onClick={() => onChoose(key)}
                className={cn("flex h-9 w-full items-center gap-3 rounded-chip px-2.5 text-left transition-colors duration-120 hover:bg-brand-tint", chosen && "bg-brand-soft hover:bg-brand-soft")}
              >
                <span className={cn("w-5 shrink-0 text-right text-sm tabular-nums", chosen ? "font-semibold text-brand-text" : "text-muted-foreground")}>{key}</span>
                <span className={cn("min-w-0 flex-1 truncate", chosen ? "font-medium" : !secret && "text-tertiary")}>{shift(start, -key)}</span>
                {best?.sure && best.key === key && <Check aria-label="Reads as English" className="size-4.5 shrink-0 text-success" strokeWidth={2.25} />}
              </button>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}

const TOP = 16;

/** Why the cipher is easy to break: the letters keep their habits. */
function Frequencies({ plain, fits }: { plain: string; fits: boolean }) {
  const text = useDeferredValue(plain);
  const own = useMemo(() => shares(text.slice(0, 200_000)), [text]);
  return (
    <Panel id="letters" title="Why it is easy to break" hint="E, T and A are common in English, whatever key was used. Turn the wheel, and with the right key the bars meet the marks.">
      <div className="mt-6 flex h-64 items-end gap-[2px] sm:gap-1 lg:gap-2" role="img" aria-label={fits ? `How often each letter is in the message: ${own.flatMap((share, index) => (share ? `${ALPHABET[index]} ${Math.round(share)}%` : [])).join(", ")}` : "How often each letter is used in English"}>
        {places(own).map(({ letter, share, usual }) => (
          <div key={letter} className="flex h-full min-w-0 flex-1 flex-col">
            <div className="relative flex-1 border-b border-input">
              <div className="absolute inset-x-0 bottom-0 rounded-t-[2px] bg-brand transition-[height] duration-200 motion-reduce:transition-none" style={{ height: `${Math.min(100, (share / TOP) * 100)}%` }} />
              {/* The usual share in English. */}
              <div className="absolute inset-x-0 h-[3px] bg-amber outline outline-white" style={{ bottom: `calc(${(usual / TOP) * 100}% - 1.5px)` }} />
            </div>
            <span className="pt-1.5 text-center text-xs text-muted-foreground max-sm:text-[0.625rem]">{letter}</span>
          </div>
        ))}
      </div>
      <p className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted-foreground">
        <span className="flex items-center gap-2">
          <span aria-hidden className="size-3 rounded-[2px] bg-brand" />
          Your message
        </span>
        <span className="flex items-center gap-2">
          <span aria-hidden className="h-[3px] w-4 bg-amber" />
          English in general
        </span>
      </p>
    </Panel>
  );
}

const places = (own: readonly number[]) => own.map((share, index) => ({ letter: ALPHABET[index], share, usual: ENGLISH[index] }));

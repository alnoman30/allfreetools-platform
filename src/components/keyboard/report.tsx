"use client";

import { useState, useSyncExternalStore } from "react";
import { Check, Minus, Plus, TriangleAlert, X } from "lucide-react";

import { MiniKeys } from "@/components/keyboard/deck";
import { ResetButton } from "@/components/time/parts";
import { Button } from "@/components/ui/button";
import { Row } from "@/components/units/parts";
import type { System } from "@/lib/keyboard/layouts";
import { nameOf } from "@/lib/keyboard/names";
import { groups, type Press, type TestState } from "@/lib/keyboard/test";
import { cn } from "@/lib/utils";

const card = "rounded-panel border border-input bg-card p-4 pt-5 md:p-6";
/** So many names can be read at a glance. */
const FEW = 12;

const count = (amount: number, one: string) => `${amount} ${amount === 1 ? one : `${one}s`}`;
const list = (words: readonly string[]) => (words.length < 2 ? words.join("") : `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`);

/** What was found: keys without an answer, keys that hang, and keys that type twice. */
export function Checks({
  test,
  system,
  wanted,
  missing,
  stuck,
  out,
  ended,
  onEnd,
  onOut,
  onReset,
}: {
  test: TestState;
  system: System;
  wanted: readonly string[];
  missing: readonly string[];
  stuck: readonly string[];
  out: readonly string[];
  ended: boolean;
  onEnd: (ended: boolean) => void;
  onOut: (code: string) => void;
  onReset: () => void;
}) {
  const [copied, setCopied] = useState<string>();
  const begun = Object.keys(test.keys).length > 0;
  const name = (code: string) => nameOf(code, system).name;
  const twice = Object.entries(test.keys).filter(([, record]) => record.twice > 0);
  const working = wanted.length - missing.length;
  const all = missing.length === 0;
  const over = ended && !all;

  const report = [
    `Keyboard test: ${working} of ${wanted.length} keys work.`,
    missing.length > 0 && `${ended ? "No answer" : "Not pressed"}: ${missing.map(name).join(", ")}`,
    twice.length > 0 && `Typed twice: ${twice.map(([code, record]) => `${name(code)} (${count(record.twice, "time")})`).join(", ")}`,
    stuck.length > 0 && `Stayed down: ${stuck.map(name).join(", ")}`,
    `Most keys at once: ${test.most}`,
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <section aria-labelledby="checks-title" className={card}>
      <div className="flex items-center justify-between gap-3">
        <h2 id="checks-title" className="text-h4 font-semibold">
          {all ? "Every key works" : over ? `${count(missing.length, "key")} gave no answer` : "Your keyboard so far"}
        </h2>
        <div className="-my-2 -mr-3">
          <ResetButton disabled={!begun && !out.length && !ended} onClick={onReset}>
            Start again
          </ResetButton>
        </div>
      </div>
      <ul className="mt-3">
        <Finding
          tone={all ? "good" : over ? "bad" : "open"}
          title="Keys that work"
          value={`${working} of ${wanted.length}`}
          note={over ? "Press the red ones again, slowly and one at a time. If nothing happens, try another USB port or another computer." : begun && !all ? `${count(missing.length, "key")} to go.` : undefined}
        >
          {(over || (begun && missing.length <= FEW)) && missing.length > 0 && <Names codes={missing} name={name} label="I do not have this key" icon={<X aria-hidden />} onPick={onOut} />}
        </Finding>
        <Finding
          tone={twice.length ? "bad" : begun ? "good" : "open"}
          title="Keys that type twice"
          value={twice.length ? String(twice.length) : begun ? "None" : "–"}
          note={twice.length ? `${list(twice.map(([code, record]) => `${name(code)} (${count(record.twice, "time")})`))} came twice faster than a finger can press. Clean under the key. If it goes on, the switch may be worn.` : undefined}
        />
        <Finding
          tone={stuck.length ? "bad" : begun ? "good" : "open"}
          title="Keys that stay down"
          value={stuck.length ? String(stuck.length) : begun ? "None" : "–"}
          note={stuck.length ? `${list(stuck.map(name))} has been down for 8 seconds. Let go of all keys. What stays red is stuck.` : undefined}
        />
      </ul>
      {out.length > 0 && (
        <div className="mt-4">
          <p className="text-sm text-muted-foreground">Left out, because your keyboard does not have them:</p>
          <Names codes={out} name={name} label="Put it back" icon={<Plus aria-hidden />} onPick={onOut} />
        </div>
      )}
      <div className="mt-5 flex flex-wrap gap-3">
        {!all && (
          <Button variant="amber" disabled={!begun} onClick={() => onEnd(!ended)}>
            {ended ? "Keep testing" : "I pressed them all"}
          </Button>
        )}
        <Button variant="outline" disabled={!begun} onClick={() => navigator.clipboard.writeText(report).then(() => setCopied(report), () => undefined)}>
          {copied === report ? "Copied" : "Copy the result"}
        </Button>
      </div>
    </section>
  );
}

function Finding({ tone, title, value, note, children }: { tone: "open" | "good" | "bad"; title: string; value: string; note?: string; children?: React.ReactNode }) {
  const Icon = tone === "good" ? Check : tone === "bad" ? TriangleAlert : Minus;
  return (
    <li className="flex gap-3 border-b py-3.5 last:border-b-0">
      <span aria-hidden className={cn("mt-px grid size-6 shrink-0 place-items-center rounded-full [&_svg]:size-3.5", tone === "good" ? "bg-success-soft text-success" : tone === "bad" ? "bg-error-soft text-error" : "bg-muted text-tertiary")}>
        <Icon strokeWidth={2.5} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex justify-between gap-4 leading-6">
          <span className="font-medium">{title}</span>
          <span className="shrink-0 font-semibold tabular-nums">{value}</span>
        </p>
        {note && <p className="mt-0.5 text-sm text-muted-foreground">{note}</p>}
        {children}
      </div>
    </li>
  );
}

/** Keys that can be left out, for keyboards that do not have them. */
function Names({ codes, name, label, icon, onPick }: { codes: readonly string[]; name: (code: string) => string; label: string; icon: React.ReactNode; onPick: (code: string) => void }) {
  return (
    <ul className="mt-2.5 flex flex-wrap gap-2">
      {codes.map((code) => (
        <li key={code}>
          <button type="button" title={label} aria-label={`${name(code)}. ${label}`} onClick={() => onPick(code)} className="flex h-8 items-center gap-1.5 rounded-chip border border-input pr-1.5 pl-2.5 text-sm font-medium transition-colors duration-120 hover:border-brand-line hover:bg-brand-tint [&_svg]:size-3.5 [&_svg]:text-tertiary">
            {name(code)}
            {icon}
          </button>
        </li>
      ))}
    </ul>
  );
}

/** Which keys the keyboard sees at the same time. */
export function Together({ test, system }: { test: TestState; system: System }) {
  const { mostPlain, down, passed } = test;
  const verdict =
    mostPlain < 2
      ? "Hold all keys of one line together. No check mark means that your keyboard cannot see them all at once, which is normal for simple ones."
      : mostPlain < 6
        ? `${mostPlain} keys at once so far. Hold more to find the limit.`
        : mostPlain === 6
          ? "Six keys at once. Many USB keyboards stop here. Shift, Ctrl, Alt and Win do not count."
          : `${mostPlain} keys at once. Your keyboard does not stop at six.`;
  return (
    <section aria-labelledby="together-title" className={card}>
      <h2 id="together-title" className="text-h4 font-semibold">
        Keys at the same time
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">{verdict}</p>
      <ul className="mt-3">
        {groups.map((group) => {
          const done = passed.includes(group.id);
          return (
            <li key={group.id} className="grid min-h-14 grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 border-b py-3 last:border-b-0 sm:grid-cols-[11rem_1fr_auto]">
              <span className="font-medium">{group.name}</span>
              <span className="max-sm:order-last max-sm:col-span-2">
                <MiniKeys codes={group.keys} system={system} down={down} done={done} />
              </span>
              <span className={cn("grid size-6 place-items-center rounded-full [&_svg]:size-3.5", done ? "pop-in bg-success-soft text-success" : "bg-muted text-tertiary")}>
                {done ? <Check aria-hidden strokeWidth={2.5} /> : <Minus aria-hidden strokeWidth={2.5} />}
                <span className="sr-only">{done ? "Seen together" : "Not tried yet"}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

const never = () => () => undefined;
interface KeyboardLock {
  lock?: () => Promise<void>;
}
const canLock = () => document.fullscreenEnabled === true && typeof (navigator as Navigator & { keyboard?: KeyboardLock }).keyboard?.lock === "function";

/** Some keys only reach a page on the whole screen, and only when the browser may pass them on. */
export function SystemKeys({ system }: { system: System }) {
  const able = useSyncExternalStore(never, canLock, () => false);
  if (!able) return null;
  return (
    <section aria-labelledby="system-title" className={cn(card, "flex flex-wrap items-center pointer-coarse:hidden justify-between gap-x-8 gap-y-4")}>
      <div className="max-w-[60ch]">
        <h2 id="system-title" className="text-h4 font-semibold">
          Keys that your computer keeps for itself
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">{system === "mac" ? "Esc and some shortcuts" : "Esc, the Windows key and Alt + Tab"} usually do something else. On the full screen, your browser can pass them on to the test. It may ask you first. Hold Esc to leave.</p>
      </div>
      <Button
        variant="outline"
        onClick={(event) => {
          const game = event.currentTarget.closest("main")?.querySelector("[data-stage]");
          game
            ?.requestFullscreen()
            .then(() => (navigator as Navigator & { keyboard?: KeyboardLock }).keyboard?.lock?.())
            .catch(() => undefined);
        }}
      >
        Test them too
      </Button>
    </section>
  );
}

/** The last key, with what a program gets to know about it. */
export function LastKey({ press, recent, system, down }: { press?: Press; recent: readonly Press[]; system: System; down: readonly string[] }) {
  const cap = press && nameOf(press.code, system);
  const isDown = press && down.includes(press.code);
  return (
    <>
      <h2 className="text-sm font-medium">Last key</h2>
      <div className="mt-3 flex items-center gap-4">
        <span aria-hidden className={cn("grid size-18 shrink-0 place-items-center rounded-panel text-h2 font-semibold transition-colors duration-200", isDown ? "bg-amber text-on-amber" : press ? "bg-brand text-white" : "bg-brand-soft", cap && cap.label.length > 2 && "px-1 text-sm")}>
          <span className="max-w-full truncate">{cap && (cap.label.length > 9 ? (cap.short ?? cap.label) : cap.label)}</span>
        </span>
        <p className="min-w-0 text-h4 font-semibold break-words">{cap ? (cap.name.length === 1 ? `The ${cap.name} key` : cap.name) : <span className="font-normal text-muted-foreground">Nothing yet</span>}</p>
      </div>
      <dl className="mt-3">
        <Row name="Types" value={!press || press.key < " " || press.key === "\u007f" ? "–" : press.key === " " ? "A space" : press.key} />
        <Row name="Code" value={press?.code ?? "–"} />
        <Row name="Key code" value={press ? String(press.keyCode) : "–"} />
        <Row name="Was down for" value={press?.held === undefined ? "–" : time(press.held)} />
      </dl>
      {recent.length > 1 && (
        <div className="mt-2 border-t pt-5">
          <h2 className="text-sm font-medium">Before that</h2>
          <ol className="mt-2 text-sm">
            {recent.slice(1).map((one) => (
              <li key={one.id} className="flex min-h-8 items-center justify-between gap-3">
                <span className="truncate">{nameOf(one.code, system).name}</span>
                <span className="shrink-0 text-tertiary tabular-nums">{one.held === undefined ? "–" : time(one.held)}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </>
  );
}

const time = (held: number) => (held < 1000 ? `${Math.round(held)} ms` : `${(held / 1000).toFixed(1)} s`);

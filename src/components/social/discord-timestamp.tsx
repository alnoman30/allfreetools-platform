"use client";

import { useRef, useState } from "react";
import { Check, Copy, Eraser, Moon, X } from "lucide-react";

import { Segmented, Setting } from "@/components/image/fields";
import { Panel } from "@/components/money/parts";
import { ZoneSelect } from "@/components/social/zone-select";
import { Action, CopyCta, TextBox, useCopy } from "@/components/text/parts";
import { DateField, readDate, TimeField, typedDate } from "@/components/time/parts";
import { layout } from "@/components/units/parts";
import { codeFor, MESSAGE_LIMIT, readMessage, showStamp, stamps, type Stamp, type Writing } from "@/lib/social/discord";
import { fromSerial, toSerial, weekday, writeShortDay, type Day } from "@/lib/time/calendar";
import { readTime, typedTime, writeTime, type ClockStyle } from "@/lib/time/clock";
import { cityOf, instantOf, isZone, ownZone, wallAt } from "@/lib/time/zones";
import { useNow } from "@/lib/use-now";
import { useSaved } from "@/lib/use-saved";
import { cn } from "@/lib/utils";

const HOUR = 3_600_000;
const EVENING = 20 * 60;
const MAX_PLACES = 8;
const firstPlaces = ["America/Los_Angeles", "America/New_York", "Europe/London", "Asia/Tokyo"];

/** The clock of the reader is only known in the browser, so the page waits for it. */
export function DiscordTimestamp() {
  const now = useNow(1000);
  if (now === undefined) {
    return (
      <div className={layout.page}>
        <div className={cn(layout.card, "min-h-200")} />
        <div className="min-h-120 rounded-panel border border-input bg-card" />
      </div>
    );
  }
  return <Maker now={now} own={ownZone()} />;
}

function Maker({ now, own }: { now: number; own: string }) {
  const [zone, setZone] = useState(own);
  const [writing, setWriting] = useState<Writing>("en-US");
  const style: ClockStyle = writing === "en-US" ? "12" : "24";
  // It starts with the next full hour.
  const [{ date, time }, setFields] = useState(() => {
    const at = wallAt(Math.ceil(now / HOUR) * HOUR, own);
    return { date: typedDate(at.day), time: typedTime(at.minutes, "12") };
  });
  /** Whose clock the texts are written for. */
  const [reader, setReader] = useState(own);

  const day = readDate(date).day;
  const minutes = readTime(time, style)?.minutes;
  const moment = day && minutes !== undefined ? instantOf(day, minutes, zone) : undefined;
  const ms = moment?.ms;
  const look = { zone: reader, writing, now };

  const show = (next: Day, at: number) => setFields({ date: typedDate(next), time: typedTime(at, style) });
  const jump = (to: number) => {
    const wall = wallAt(to, zone);
    show(wall.day, wall.minutes);
  };
  const later = (days: number) => day && minutes !== undefined && show(fromSerial(toSerial(day) + days), minutes);
  const today = wallAt(now, zone).day;
  const jumps: readonly { name: string; go: () => void; needs?: boolean }[] = [
    { name: "Now", go: () => jump(now) },
    { name: `Today, ${writeTime(EVENING, style)}`, go: () => show(today, EVENING) },
    { name: `Tomorrow, ${writeTime(EVENING, style)}`, go: () => show(fromSerial(toSerial(today) + 1), EVENING) },
    { name: "+ 1 hour", go: () => ms !== undefined && jump(ms + HOUR), needs: true },
    { name: "+ 1 day", go: () => later(1), needs: true },
    { name: "+ 1 week", go: () => later(7), needs: true },
  ];

  return (
    <div className={layout.page}>
      <div className="grid min-w-0 gap-5">
        <div className={layout.card}>
          <div className="grid gap-x-5 gap-y-1 sm:grid-cols-2 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,0.95fr)_minmax(0,1.15fr)]">
            <div className="sm:max-xl:col-span-2">
              <DateField label="Date" value={date} onChange={(next) => setFields({ date: next, time })} />
            </div>
            <TimeField label="Time" value={time} style={style} onChange={(next) => setFields({ date, time: next })} />
            <div className="min-w-0 max-sm:mt-4">
              <p className="mb-2 text-sm leading-5 font-medium">In the time zone of</p>
              <ZoneSelect label="Time zone" value={zone} own={own} at={ms ?? now} onChange={setZone} className="[&_select]:h-12 [&_select]:pl-3 [&_select]:text-base" />
            </div>
          </div>
          {moment?.change && (
            <p role="status" className="mt-3 rounded-control bg-brand-tint px-3.5 py-2.5 text-sm">
              {moment.change === "twice" ? "The clocks go back that night, so this time comes twice. The code takes the first one." : `The clocks go forward that night, and this time is skipped. The code takes ${writeTime(wallAt(moment.ms, zone).minutes, style)}.`}
            </p>
          )}
          <div role="group" aria-label="Change the time" className="mt-4 flex flex-wrap gap-2 xl:mt-1">
            {jumps.map(({ name, go, needs }) => (
              <button key={name} type="button" disabled={needs && ms === undefined} onClick={go} className="h-9 rounded-control border border-border px-3 text-sm font-medium transition-colors duration-120 hover:border-brand-line hover:bg-brand-tint hover:text-brand-text disabled:pointer-events-none disabled:text-tertiary/70">
                {name}
              </button>
            ))}
          </div>

          <div className="mt-7 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h2 className="text-h4 font-semibold">{reader === own ? "What you see" : `What people in ${cityOf(reader)} see`}</h2>
            <p className="text-sm text-muted-foreground">Pick a line to copy its code.</p>
          </div>
          <ul aria-label="Styles" className="mt-3 border-t">
            {stamps.map((stamp) => (
              <StampRow key={stamp.style} name={stamp.name} text={ms === undefined ? undefined : showStamp(ms, stamp.style, look)} code={ms === undefined ? undefined : codeFor(ms, stamp.style)} />
            ))}
          </ul>
        </div>
        <Message ms={ms} look={look} place={reader === own ? "you" : cityOf(reader)} />
      </div>
      <Readers ms={ms ?? now} known={ms !== undefined} own={own} reader={reader} onReader={setReader} writing={writing} onWriting={(next) => {
        setWriting(next);
        const read = readTime(time, style);
        if (read) setFields({ date, time: typedTime(read.minutes, next === "en-US" ? "12" : "24") });
      }} />
    </div>
  );
}

/** One way to write the time. All of the line copies the code. */
function StampRow({ name, text, code }: { name: string; text?: string; code?: string }) {
  const { done, copy } = useCopy(code);
  return (
    <li className="border-b">
      <button type="button" disabled={!code} onClick={copy} className={cn("-mx-2 flex w-[calc(100%+1rem)] items-center gap-4 rounded-control px-2 py-2.5 text-left transition-colors duration-120 hover:bg-brand-tint disabled:pointer-events-none", done && "bg-brand-tint")}>
        <span className="min-w-0 flex-1">
          <span className="block text-sm leading-5 text-muted-foreground">{name}</span>
          <span className={cn("block text-[1.0625rem] leading-6.5 font-semibold tabular-nums", !text && "text-tertiary")}>{text ?? "–"}</span>
          <span className="block font-mono text-[0.8125rem] leading-5 text-muted-foreground md:hidden">{code}</span>
        </span>
        <span className="font-mono text-sm text-muted-foreground max-md:hidden">{code}</span>
        <span className={cn("flex h-9 shrink-0 items-center gap-2 text-sm font-medium sm:w-19 [&_svg]:size-4.5", done ? "text-success" : code ? "text-brand-text" : "text-tertiary")}>
          {done ? <Check aria-hidden strokeWidth={2.25} /> : <Copy aria-hidden strokeWidth={1.75} />}
          <span aria-live="polite" className="max-sm:sr-only">
            {done ? "Copied" : "Copy"}
          </span>
        </span>
      </button>
    </li>
  );
}

interface Look {
  zone: string;
  writing: Writing;
  now: number;
}

const insertable: readonly { style: Stamp; name: string }[] = [
  { style: "F", name: "Day and time" },
  { style: "R", name: "Time left" },
  { style: "t", name: "Time" },
  { style: "D", name: "Date" },
];

/** A whole message with times in it. It also reads codes that somebody else wrote. */
function Message({ ms, look, place }: { ms?: number; look: Look; place: string }) {
  const [message, setMessage] = useState("");
  const box = useRef<HTMLTextAreaElement>(null);
  const pieces = readMessage(message);
  const over = message.length > MESSAGE_LIMIT;

  function put(style: Stamp) {
    if (ms === undefined || !box.current) return;
    const { selectionStart: from, selectionEnd: to } = box.current;
    const code = codeFor(ms, style);
    const gap = from && !/\s$/.test(message.slice(0, from)) ? " " : "";
    setMessage(message.slice(0, from) + gap + code + message.slice(to));
    const end = from + gap.length + code.length;
    requestAnimationFrame(() => {
      box.current?.focus();
      box.current?.setSelectionRange(end, end);
    });
  }

  return (
    <Panel
      id="message"
      title="Write the whole message"
      hint="Or paste a code that you got, to see what it says."
      actions={
        <div className="-mr-2 flex max-sm:-ml-2">
          {!message && (
            <Action disabled={ms === undefined} onClick={() => setMessage(`Game night on ${codeFor(ms!, "F")}.\nWe start ${codeFor(ms!, "R")}. See you there!`)}>
              Try an example
            </Action>
          )}
          <Action icon={Eraser} disabled={!message} onClick={() => setMessage("")}>
            Clear
          </Action>
        </div>
      }
    >
      <div className="mt-4 grid gap-x-6 gap-y-5 xl:grid-cols-2">
        <div className="min-w-0">
          <TextBox ref={box} label="Your message" value={message} onChange={setMessage} placeholder="Game night on …" boxClass="min-h-32" problem={over ? `Discord takes ${MESSAGE_LIMIT.toLocaleString("en-US")} characters. This has ${message.length.toLocaleString("en-US")}.` : undefined} />
          <div role="group" aria-label="Put the time into your message" className="mt-3 flex flex-wrap items-center gap-2">
            <span aria-hidden className="text-sm text-muted-foreground">
              Put in
            </span>
            {insertable.map(({ style, name }) => (
              <button key={style} type="button" disabled={ms === undefined} onPointerDown={(event) => event.preventDefault()} onClick={() => put(style)} className="h-9 rounded-control bg-brand-soft px-3 text-sm font-medium text-brand-text transition-colors duration-120 hover:bg-brand hover:text-primary-foreground disabled:pointer-events-none disabled:bg-muted disabled:text-tertiary">
                {name}
              </button>
            ))}
          </div>
        </div>
        <div className="flex min-w-0 flex-col">
          <p className="mb-2 flex min-h-9 items-center text-sm leading-5 font-medium">{place === "you" ? "What you see" : `What people in ${place} see`}</p>
          <div className="flex min-h-32 flex-1 gap-3 rounded-control bg-brand-tint p-4">
            <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full bg-brand text-sm font-semibold text-primary-foreground">
              You
            </span>
            <div className="min-w-0">
              <p aria-hidden className="text-sm leading-5 font-semibold">
                You
              </p>
              <p className={cn("mt-0.5 leading-7 wrap-anywhere whitespace-pre-wrap", !message && "text-tertiary")}>
                {message
                  ? pieces.map((piece, index) =>
                      "text" in piece ? (
                        piece.text
                      ) : (
                        <span key={index} className="rounded-[0.25rem] bg-brand-soft box-decoration-clone px-1 py-0.5 font-medium text-foreground tabular-nums">
                          {showStamp(piece.ms, piece.style, look)}
                        </span>
                      ),
                    )
                  : "Your message shows up here."}
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className="mt-5">
        <CopyCta text={message && !over ? message : undefined}>Copy message</CopyCta>
      </div>
    </Panel>
  );
}

const isNight = (minutes: number) => minutes < 7 * 60 || minutes >= 22 * 60;

/** The same moment on the clocks of other places. One of them can be chosen, and the texts follow. */
function Readers({ ms, known, own, reader, onReader, writing, onWriting }: { ms: number; known: boolean; own: string; reader: string; onReader: (zone: string) => void; writing: Writing; onWriting: (writing: Writing) => void }) {
  const [saved, save] = useSaved("allfreetools.places");
  const places = readPlaces(saved).filter((zone) => zone !== own);
  const keep = (next: readonly string[]) => save(JSON.stringify(next));
  const clock: ClockStyle = writing === "en-US" ? "12" : "24";

  return (
    <div className="rounded-panel border border-input bg-card p-5">
      <Setting title="When it is for others">
        <ul className="-mx-2.5 -my-1 grid gap-1">
          {[own, ...places].map((zone) => {
            const { day, minutes } = wallAt(ms, zone);
            const chosen = zone === reader;
            return (
              <li key={zone} className={cn("group relative rounded-control transition-colors duration-120", chosen ? "bg-brand-tint" : "hover:bg-subtle")}>
                <button type="button" aria-pressed={chosen} onClick={() => onReader(zone)} className="block w-full rounded-control px-2.5 pt-2 pb-3 text-left">
                  <span className={cn("flex items-baseline justify-between gap-3", zone !== own && "pr-8")}>
                    <span className="truncate font-medium">
                      {cityOf(zone)}
                      {zone === own && <span className="font-normal text-muted-foreground">, you</span>}
                    </span>
                    <span className={cn("shrink-0 font-semibold tabular-nums", !known && "text-tertiary")}>{known ? writeTime(minutes, clock) : "–"}</span>
                  </span>
                  <span className={cn("flex items-center justify-between gap-3 text-sm text-muted-foreground", zone !== own && "pr-8", !known && "invisible")}>
                    <span>
                      {weekday(day).slice(0, 3)}, {writeShortDay(day).split(",")[0]}
                    </span>
                    {isNight(minutes) && (
                      <span className="flex items-center gap-1">
                        <Moon aria-hidden className="size-3.5" strokeWidth={2} />
                        Night
                      </span>
                    )}
                  </span>
                  <DayLine minutes={known ? minutes : undefined} />
                </button>
                {zone !== own && (
                  <button
                    type="button"
                    aria-label={`Remove ${cityOf(zone)}`}
                    title="Remove"
                    onClick={() => {
                      keep(places.filter((place) => place !== zone));
                      if (chosen) onReader(own);
                    }}
                    className="absolute top-2 right-1 grid size-8 place-items-center rounded-control text-tertiary transition-colors duration-120 hover:bg-brand-soft hover:text-brand-text"
                  >
                    <X aria-hidden className="size-4" />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
        {places.length < MAX_PLACES && <ZoneSelect label="Add a place" value="" first="Add a place" own={own} at={ms} onChange={(zone) => zone !== own && !places.includes(zone) && keep([...places, zone])} className="mt-4" />}
      </Setting>
      <Setting title="How the previews are written" hint="Each reader sees the time in the language of their own Discord. Your codes stay the same.">
        <Segmented<Writing>
          label="How the previews are written"
          value={writing}
          onChange={onWriting}
          options={[
            { value: "en-US", label: "US, 8:00 PM" },
            { value: "en-GB", label: "UK, 20:00" },
          ]}
        />
      </Setting>
    </div>
  );
}

function readPlaces(saved: string | null): readonly string[] {
  if (!saved) return firstPlaces;
  try {
    const list: unknown = JSON.parse(saved);
    return Array.isArray(list) ? [...new Set(list.filter((zone): zone is string => typeof zone === "string" && isZone(zone)))].slice(0, MAX_PLACES) : firstPlaces;
  } catch {
    return firstPlaces;
  }
}

/** A day from midnight to midnight. The night is darker, and the dot is the time. */
function DayLine({ minutes }: { minutes?: number }) {
  return (
    <span aria-hidden className="relative mt-2 block h-1.5 rounded-full bg-brand/12">
      <span className="absolute inset-y-0 left-0 w-[29.17%] rounded-l-full bg-brand/35" />
      <span className="absolute inset-y-0 right-0 w-[8.33%] rounded-r-full bg-brand/35" />
      {minutes !== undefined && <span className="absolute top-1/2 size-3.5 -translate-1/2 rounded-full border-[3px] border-brand bg-background transition-[left] duration-350 ease-lift" style={{ left: `${(minutes / 1440) * 100}%` }} />}
    </span>
  );
}

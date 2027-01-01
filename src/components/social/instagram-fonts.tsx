"use client";

import { useRef, useState } from "react";
import { Eraser, RemoveFormatting, UserRound } from "lucide-react";

import { Segmented, Setting } from "@/components/image/fields";
import { Action, card, CopyCta, TextBox } from "@/components/text/parts";
import { CopyButton, layout } from "@/components/units/parts";
import { CAPTION_FOLD, dress, fonts, limits, measure, toPlain, withoutLines, type Font } from "@/lib/social/fonts";
import { cn } from "@/lib/utils";

type Place = "bio" | "caption" | "name";
const places: readonly { value: Place; label: string }[] = [
  { value: "bio", label: "Bio" },
  { value: "caption", label: "Caption" },
  { value: "name", label: "Name" },
];
const hints: Record<Place, string> = { bio: "Coffee, film and long walks\nBooks open for March", caption: "Three days, one backpack and no plan.\nWhere should we go next?", name: "Your name" };
const examples: Record<Place, string> = {
  bio: "Film photos from small towns\nNew prints every Friday\n@sunday.market",
  caption: "We left before sunrise and had the whole beach to ourselves. Best decision of the year, and the coffee was still warm when we got there. #morningwalk",
  name: "Mia Lane",
};
const symbols = ["✦", "✧", "★", "☆", "♡", "♥", "❀", "✿", "☾", "☼", "♪", "♫", "➤", "➳", "→", "↓", "↳", "•", "│", "✓", "∞", "❝", "❞", "◦"];

/** Styled letters for a profile, with the profile next to them. Single words can have a look of their own. */
export function InstagramFonts() {
  const [place, setPlace] = useState<Place>("bio");
  const [texts, setTexts] = useState<Record<Place, string>>({ bio: "", caption: "", name: "" });
  const [selected, setSelected] = useState(false);
  const box = useRef<HTMLTextAreaElement>(null);
  /** What the letters were before they lost their size, as in bubbles that are all capitals. */
  const [before, setBefore] = useState<ReadonlyMap<string, string>>(new Map());
  const text = texts[place];
  const setText = (next: string) => setTexts({ ...texts, [place]: place === "name" ? next.replace(/\n/g, " ") : next });

  const plain = (styled: string) => {
    let result = styled;
    for (const [own, old] of [...before].sort((a, b) => b[0].length - a[0].length)) result = result.replaceAll(own, old);
    return toPlain(result);
  };

  /** Changes what is selected, or all of it when nothing is. */
  function change(turn: (old: string) => string) {
    const { selectionStart, selectionEnd } = box.current!;
    const some = selectionEnd > selectionStart;
    const [from, to] = some ? [selectionStart, selectionEnd] : [0, text.length];
    const next = turn(text.slice(from, to));
    setText(text.slice(0, from) + next + text.slice(to));
    if (!some) return;
    // The browser drops the selection when the text changes.
    requestAnimationFrame(() => {
      box.current?.focus();
      box.current?.setSelectionRange(from, from + next.length);
    });
  }

  const wear = (font: Font) =>
    change((old) => {
      // A second press takes it off again.
      if (dress(font, old) === old && (!font.line || withoutLines(old) !== old)) return font.line ? withoutLines(old) : plain(old);
      const own = font.line ? old : plain(old);
      const next = dress(font, own);
      if (font.oneCase) setBefore(new Map(before).set(next, own));
      return next;
    });

  function put(symbol: string) {
    const { selectionStart: from, selectionEnd: to } = box.current!;
    setText(text.slice(0, from) + symbol + text.slice(to));
    requestAnimationFrame(() => {
      box.current?.focus();
      box.current?.setSelectionRange(from + symbol.length, from + symbol.length);
    });
  }

  const { letters, units } = measure(text);
  const limit = place === "name" ? undefined : limits[place];
  const over = limit !== undefined && letters > limit;
  const risky = limit !== undefined && !over && units > limit;
  const write = (value: number) => value.toLocaleString("en-US");
  const typed = /[\p{L}\p{N}]/u.test(toPlain(text));

  return (
    <div className={layout.page}>
      <div className={card}>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
          <Segmented<Place> label="Where the text goes" value={place} onChange={(next) => {
            setPlace(next);
            setSelected(false);
          }} options={places} className="w-72 max-sm:w-full" />
          <div className="flex items-center sm:-mr-2 max-sm:-ml-2">
            {!text && <Action onClick={() => setText(examples[place])}>Try an example</Action>}
            <Action icon={RemoveFormatting} disabled={!text} onPointerDown={(event) => event.preventDefault()} onClick={() => change(plain)}>
              Plain
            </Action>
            <Action icon={Eraser} disabled={!text} onClick={() => setText("")}>
              Clear
            </Action>
          </div>
        </div>
        <TextBox
          ref={box}
          label={`Your ${place}`}
          hideLabel
          value={text}
          onChange={setText}
          onSelect={(event) => setSelected(event.currentTarget.selectionEnd > event.currentTarget.selectionStart)}
          placeholder={hints[place]}
          large
          boxClass={place === "name" ? "min-h-16" : "min-h-36"}
          className="mt-3"
          problem={over ? `${write(letters)} of ${write(limit)} characters. Shorten it by ${write(letters - limit)}.` : undefined}
          note={
            limit === undefined ? (
              "People find you by this name, so keep it in plain letters if search matters to you."
            ) : risky ? (
              <>
                <b className="font-semibold text-foreground">Maybe too long.</b> {write(letters)} of {write(limit)} characters, but Instagram may count each styled letter as two.
              </>
            ) : (
              `${write(letters)} of ${write(limit)} characters`
            )
          }
        />
        <div className="mt-4">
          <CopyCta text={typed && !over ? text : undefined}>{`Copy ${place}`}</CopyCta>
        </div>

        <div className="mt-7 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 className="text-h4 font-semibold">Pick a look</h2>
          <p className="text-sm text-muted-foreground">{selected ? "It changes the words that you selected." : "Select a word in your text to change only that one."}</p>
        </div>
        <ul aria-label="Looks" className="mt-3 grid grid-cols-[minmax(0,1fr)] gap-x-6 border-t sm:grid-cols-2 xl:grid-cols-3">
          {fonts.map((font) => {
            const all = font.line ? text : plain(text);
            const on = typed && dress(font, text) === text && (!font.line || withoutLines(text) !== text);
            return (
              <li key={font.id} className="border-b">
                <div className={cn("-mx-2 flex items-center rounded-control transition-colors duration-120", on ? "bg-brand-soft" : typed && "hover:bg-brand-tint")}>
                  <button type="button" aria-pressed={on} disabled={!typed} onPointerDown={(event) => event.preventDefault()} onClick={() => wear(font)} className="min-w-0 flex-1 rounded-control py-2.5 pl-2 text-left">
                    <span className="block text-sm leading-5 text-muted-foreground">{font.name}</span>
                    <span className={cn("block truncate text-lead leading-8", !typed && "text-tertiary")}>{typed ? dress(font, all.split("\n").find((line) => line.trim()) ?? "") : font.write(place === "name" ? "Your name" : "Your text")}</span>
                  </button>
                  <CopyButton text={typed ? dress(font, all) : undefined} label={`Copy all of it in ${font.name}`} />
                </div>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="rounded-panel border border-input bg-card p-5">
        <Setting title="How it looks">{place === "caption" ? <Post caption={text} /> : <Profile name={texts.name} bio={texts.bio} at={place} />}</Setting>
        <Setting title="Symbols">
          <div role="group" aria-label="Put a symbol into your text" className="-mx-1 grid grid-cols-6 gap-1">
            {symbols.map((symbol) => (
              <button key={symbol} type="button" aria-label={`Put in ${symbol}`} onPointerDown={(event) => event.preventDefault()} onClick={() => put(symbol)} className="h-11 rounded-control text-lead transition-colors duration-120 hover:bg-brand-soft">
                {symbol}
              </button>
            ))}
          </div>
        </Setting>
        <Setting title="Good to know">
          <p className="text-sm text-muted-foreground">@names, #tags and links stay plain, because they only work that way. A user name cannot have these letters at all.</p>
          <p className="mt-3 text-sm text-muted-foreground">Screen readers may skip styled letters, so use them for a few words.</p>
        </Setting>
      </div>
    </div>
  );
}

const bar = "block rounded-full bg-muted";

/** The top of a profile. What nobody typed yet stays a gray line. */
function Profile({ name, bio, at }: { name: string; bio: string; at: Place }) {
  return (
    <div className="overflow-hidden rounded-control border border-border">
      <div className="p-4">
        <div className="flex items-center gap-5">
          <span className="grid size-18 shrink-0 place-items-center rounded-full bg-brand-soft text-brand-text">
            <UserRound aria-hidden className="size-9" strokeWidth={1.5} />
          </span>
          <span aria-hidden className="flex flex-1 justify-between pr-2">
            {[0, 1, 2].map((index) => (
              <span key={index} className="grid justify-items-center gap-2">
                <span className={cn(bar, "h-3 w-7")} />
                <span className={cn(bar, "h-2 w-12")} />
              </span>
            ))}
          </span>
        </div>
        <p className={cn("mt-3 leading-6 font-semibold wrap-anywhere", !name && "text-tertiary")}>{name || "Your name"}</p>
        {bio ? <p className="mt-0.5 text-[0.9375rem] leading-5.5 wrap-anywhere whitespace-pre-wrap">{bio}</p> : at === "bio" ? <p className="mt-0.5 text-[0.9375rem] leading-5.5 text-tertiary">Your bio shows up here.</p> : <span aria-hidden className={cn(bar, "mt-2.5 h-2.5 w-3/4")} />}
      </div>
      <div aria-hidden className="grid grid-cols-3 gap-0.5">
        {["bg-brand/20", "bg-brand/10", "bg-brand/15"].map((tint) => (
          <span key={tint} className={cn("h-20", tint)} />
        ))}
      </div>
    </div>
  );
}

/** A post with its caption, cut off where the app cuts it. */
function Post({ caption }: { caption: string }) {
  const [open, setOpen] = useState(false);
  const letters = Array.from(caption);
  const long = letters.length > CAPTION_FOLD;
  return (
    <div className="overflow-hidden rounded-control border border-border">
      <div aria-hidden className="flex items-center gap-2.5 px-3.5 py-3">
        <span className="size-8 rounded-full bg-brand-soft" />
        <span className={cn(bar, "h-2.5 w-24")} />
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/assets/social/post.svg" alt="" className="block aspect-[5/4] w-full object-cover" />
      <p className={cn("px-3.5 py-3.5 text-[0.9375rem] leading-5.5 wrap-anywhere whitespace-pre-wrap", !caption && "text-tertiary")}>
        {!caption ? "Your caption shows up here." : long && !open ? letters.slice(0, CAPTION_FOLD).join("").trimEnd() : caption}
        {long && (
          <button type="button" onClick={() => setOpen(!open)} className="text-tertiary hover:text-foreground">
            {open ? " less" : "… more"}
          </button>
        )}
      </p>
    </div>
  );
}

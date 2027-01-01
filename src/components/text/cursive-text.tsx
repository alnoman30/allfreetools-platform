"use client";

import { useState } from "react";

import { Chips } from "@/components/generators/parts";
import { Setting } from "@/components/image/fields";
import { card, CopyCta } from "@/components/text/parts";
import { StyleRows } from "@/components/text/style-rows";
import { layout } from "@/components/units/parts";
import { canRestyle, restyle, toPlain, type LetterStyle } from "@/lib/text/styles";
import { cn } from "@/lib/utils";

const styles: readonly { name: string; style: LetterStyle }[] = [
  { name: "Cursive", style: "boldScript" },
  { name: "Fine cursive", style: "script" },
  { name: "Italic", style: "italic" },
  { name: "Bold italic", style: "boldItalic" },
  { name: "Old English", style: "blackletter" },
  { name: "Bold Old English", style: "boldBlackletter" },
];
const frames = [
  { value: "none", label: "None", around: ["", ""] },
  { value: "hearts", label: "♡ ♡", around: ["♡ ", " ♡"] },
  { value: "stars", label: "✧ ✧", around: ["✧ ", " ✧"] },
  { value: "waves", label: "~ ~", around: ["~ ", " ~"] },
  { value: "flowers", label: "❀ ❀", around: ["❀ ", " ❀"] },
  { value: "arrows", label: "➳ ♥", around: ["➳ ", " ♥"] },
] as const;
type Frame = (typeof frames)[number]["value"];
const examples = ["Happy birthday", "Mr. & Mrs.", "Good vibes only"];

/** Writes on lined paper, as in school. */
export function CursiveText() {
  const [text, setText] = useState("");
  const [frame, setFrame] = useState<Frame>("none");
  const typed = canRestyle(text);
  const [before, after] = frames.find((one) => one.value === frame)!.around;
  const write = (style: LetterStyle) => before + restyle(typed ? toPlain(text) : "Your text", style) + after;
  const main = write("boldScript");
  const long = text.length > 60;

  return (
    <div className={layout.page}>
      <div className={card}>
        <label htmlFor="cursive-text" className="mb-2 block text-sm font-medium">
          Your text
        </label>
        <input
          id="cursive-text"
          value={text}
          maxLength={400}
          autoComplete="off"
          placeholder="Type a name or a line"
          onChange={(event) => setText(event.target.value)}
          className="h-14 w-full rounded-control border border-input bg-background px-4 text-lead transition-colors duration-120 placeholder:text-tertiary hover:border-brand-line"
        />
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-muted-foreground">Try</span>
          {examples.map((example) => (
            <button key={example} type="button" aria-pressed={text === example} onClick={() => setText(example)} className="h-9 rounded-control border border-border px-3 font-medium transition-colors duration-120 hover:border-brand-line aria-pressed:border-brand-line aria-pressed:bg-brand-tint aria-pressed:text-brand-text">
              {example}
            </button>
          ))}
        </div>
        <div className="mt-5 overflow-hidden rounded-panel bg-brand-tint">
          <div
            className={cn("flex min-h-56 items-center justify-center px-5 py-12 text-center sm:min-h-64 sm:px-10", !typed && "text-tertiary")}
            // Lines of a school book, and the letters stand on them.
            style={{ backgroundImage: "linear-gradient(color-mix(in oklab, var(--tone) 22%, transparent) 1px, transparent 1px)", backgroundSize: "100% 4rem", backgroundPosition: "0 0.75rem" }}
          >
            <p aria-live="polite" className={cn("max-w-full leading-16 wrap-anywhere", long ? "text-[1.625rem]" : "text-[clamp(2rem,6vw,3.5rem)]")}>
              {main}
            </p>
          </div>
        </div>
        <div className="mt-4">
          <CopyCta text={typed ? main : undefined}>Copy cursive text</CopyCta>
        </div>
        <h2 className="mt-7 mb-3 text-h4 font-semibold">More styles</h2>
        <StyleRows label="More styles" sample={!typed} rows={styles.map(({ name, style }) => ({ name, text: write(style) }))} className="xl:grid-cols-2" />
      </div>
      <div className="rounded-panel border border-input bg-card p-5">
        <Setting title="Put something around it">
          <Chips label="Around the text" value={frame} onChange={setFrame} options={frames} className="flex-wrap max-md:m-0 max-md:w-auto max-md:p-0" />
        </Setting>
        <Setting title="Good to know">
          <p className="text-sm text-muted-foreground">These are letters of their own, not a font. That is why they stay cursive when you paste them into a bio, a chat or a post.</p>
          <p className="mt-3 text-sm text-muted-foreground">Screen readers may read them one by one, so keep your name plain where it matters.</p>
        </Setting>
      </div>
    </div>
  );
}

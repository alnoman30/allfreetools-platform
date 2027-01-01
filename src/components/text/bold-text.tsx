"use client";

import { useRef, useState } from "react";
import { Bold, Eraser, Italic, RemoveFormatting, type LucideIcon } from "lucide-react";

import { Segmented, Setting } from "@/components/image/fields";
import { Action, card, CopyCta, TextBox } from "@/components/text/parts";
import { StyleRows } from "@/components/text/style-rows";
import { layout, Row } from "@/components/units/parts";
import { countForX, splitLetters } from "@/lib/text/count";
import { canRestyle, restyle, toPlain, type LetterStyle } from "@/lib/text/styles";

type Family = "sans" | "serif";
const styles: Record<Family, Record<"bold" | "italic" | "both", LetterStyle>> = {
  sans: { bold: "boldSans", italic: "italicSans", both: "boldItalicSans" },
  serif: { bold: "bold", italic: "italic", both: "boldItalic" },
};
const example = "Big news: our shop opens on Friday at 9.\nCome by and get a free coffee.";
const rows: readonly { name: string; style: LetterStyle }[] = [
  { name: "Bold", style: "boldSans" },
  { name: "Bold with serifs", style: "bold" },
  { name: "Bold italic", style: "boldItalicSans" },
  { name: "Bold italic with serifs", style: "boldItalic" },
  { name: "Bold cursive", style: "boldScript" },
  { name: "Bold blackletter", style: "boldBlackletter" },
];

/** Bold letters for apps without a button for it. Single words can be bold too. */
export function BoldText() {
  const [text, setText] = useState("");
  const [family, setFamily] = useState<Family>("sans");
  const [selected, setSelected] = useState<readonly [number, number]>([0, 0]);
  const box = useRef<HTMLTextAreaElement>(null);
  const part = selected[1] > selected[0];
  const plain = toPlain(text);

  /** Changes what is selected, or all of it when nothing is. */
  function change(turn: (text: string) => string) {
    const { selectionStart, selectionEnd } = box.current!;
    const some = selectionEnd > selectionStart;
    const [from, to] = some ? [selectionStart, selectionEnd] : [0, text.length];
    const next = turn(text.slice(from, to));
    setText(text.slice(0, from) + next + text.slice(to));
    if (!some) return;
    setSelected([from, from + next.length]);
    // The browser drops the selection when the text changes.
    requestAnimationFrame(() => {
      box.current?.focus();
      box.current?.setSelectionRange(from, from + next.length);
    });
  }
  /** A second press on the same button takes the style off again. */
  const into = (style: LetterStyle) => (old: string) => {
    const next = restyle(old, style);
    return next === old.normalize("NFD") ? toPlain(old) : next;
  };
  const tools: readonly { name: string; icon?: LucideIcon; turn: (text: string) => string }[] = [
    { name: "Bold", icon: Bold, turn: into(styles[family].bold) },
    { name: "Italic", icon: Italic, turn: into(styles[family].italic) },
    { name: "Bold italic", turn: into(styles[family].both) },
    { name: "Plain", icon: RemoveFormatting, turn: toPlain },
  ];

  return (
    <div className={layout.page}>
      <div className={card}>
        <div className="flex flex-wrap items-center gap-2">
          <div role="group" aria-label="Change the letters" className="flex gap-1.5">
            {tools.map(({ name, icon: Icon, turn }) => (
              <button
                key={name}
                type="button"
                title={name}
                disabled={!text}
                // Keeps the selection in the text.
                onPointerDown={(event) => event.preventDefault()}
                onClick={() => change(turn)}
                className="flex h-10 items-center gap-2 rounded-control border border-input px-3 text-sm font-medium transition-colors duration-120 hover:border-brand-line hover:bg-brand-tint hover:text-brand-text disabled:pointer-events-none disabled:border-border disabled:text-tertiary/70 sm:px-3.5"
              >
                {Icon ? <Icon aria-hidden className="size-4.5" /> : <span aria-hidden className="text-h4 leading-none font-bold italic">B</span>}
                <span className="max-md:sr-only">{name}</span>
              </button>
            ))}
          </div>
          <div className="ml-auto flex items-center max-sm:-ml-2">
            {!text && <Action onClick={() => setText(example)}>Try an example</Action>}
            <Action icon={Eraser} disabled={!text} onClick={() => setText("")}>
              Clear
            </Action>
          </div>
        </div>
        <TextBox
          ref={box}
          label="Your text"
          hideLabel
          value={text}
          onChange={setText}
          onSelect={(event) => setSelected([event.currentTarget.selectionStart, event.currentTarget.selectionEnd])}
          placeholder="Type or paste your text here"
          large
          boxClass="min-h-44"
          className="mt-3"
          note={part ? "Bold and Italic change the words you selected." : text ? "Select a word to make only that word bold, or change all of it." : undefined}
        />
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
          <CopyCta text={text || undefined}>Copy text</CopyCta>
        </div>
        <h2 className="mt-7 mb-3 text-h4 font-semibold">Or take all of it in one style</h2>
        <StyleRows label="Styles" sample={!canRestyle(text)} rows={rows.map(({ name, style }) => ({ name, text: restyle(canRestyle(text) ? plain : "Your text in bold", style) }))} className="xl:grid-cols-2" />
      </div>
      <div className="rounded-panel border border-input bg-card p-5">
        <Setting title="Kind of letters" hint="For the buttons above your text.">
          <Segmented<Family>
            label="Kind of letters"
            value={family}
            onChange={setFamily}
            options={[
              { value: "sans", label: <span>{restyle("Simple", "boldSans")}</span>, name: "Simple" },
              { value: "serif", label: <span>{restyle("Serifs", "bold")}</span>, name: "With serifs" },
            ]}
          />
        </Setting>
        <Setting title="How long it is">
          <dl className="-my-3">
            <Row name="Characters" value={splitLetters(text).length.toLocaleString("en-US")} />
            <Row name="On X, of 280" value={countForX(text).toLocaleString("en-US")} />
          </dl>
          <p className="mt-3 text-sm text-tertiary">X counts a bold letter as two.</p>
        </Setting>
        <Setting title="Use it for a few words">
          <p className="text-sm text-muted-foreground">Screen readers may skip these letters or read them one by one, and a search does not find them. Keep names, links and hashtags plain.</p>
        </Setting>
      </div>
    </div>
  );
}

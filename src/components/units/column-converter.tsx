"use client";

import { useId, useState } from "react";
import { Check, Copy } from "lucide-react";

import { Button } from "@/components/ui/button";

/** Enough for a spreadsheet column, and still instant. */
const MAX_LINES = 2000;

export interface Line {
  /** The answer. Left out for an empty line, and for one that cannot be read. */
  text?: string;
  wrong?: boolean;
}

interface ColumnConverterProps {
  title?: string;
  from: string;
  to: string;
  hint: string;
  placeholder: string;
  read: (line: string) => Line;
  /** For the note below: "3 weights, 120 kg together." */
  sumUp: (lines: readonly string[]) => string;
  /** "a weight", for lines that cannot be read. */
  thing: string;
  /** Shown while there is no list yet. */
  idle?: string;
  /** Where one value ends and the next begins. */
  split?: RegExp;
}

/** Many values at once, for example a column out of a spreadsheet. */
export function ColumnConverter({ from, to, hint, placeholder, read, sumUp, thing, title = "Convert a list", idle = "The answers use the decimals you chose.", split = /\r?\n|\t|;/ }: ColumnConverterProps) {
  const id = useId();
  const [text, setText] = useState("");
  const [copied, setCopied] = useState<string>();

  const lines = text.replace(/\s+$/, "").split(split).slice(0, MAX_LINES);
  const answers = lines.map(read);
  const good = lines.filter((_, index) => answers[index].text !== undefined);
  const wrong = answers.filter((line) => line.wrong).length;
  // Empty lines and unreadable ones stay, so the answers line up with the rows they came from.
  const output = answers.map((line) => (line.text ?? "").replaceAll(",", "")).join("\n");
  const done = good.length > 0 && copied === output;
  const area = "h-46 w-full resize-none rounded-control border border-input px-3.5 py-3 leading-6 tabular-nums [scrollbar-width:thin]";

  return (
    <section aria-labelledby={`${id}-title`} className="rounded-panel border border-input bg-card p-4 pt-5 md:p-6">
      <h2 id={`${id}-title`} className="text-h4 font-semibold">
        {title}
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">{hint}</p>
      <div className="mt-4 grid grid-cols-2 gap-3 md:gap-5">
        <div className="min-w-0">
          <label htmlFor={`${id}-in`} className="mb-2 block text-sm font-medium">
            {from}
          </label>
          <textarea
            id={`${id}-in`}
            data-lenis-prevent
            value={text}
            onChange={(event) => setText(event.target.value)}
            spellCheck={false}
            wrap="off"
            placeholder={placeholder}
            className={`${area} bg-background transition-colors duration-120 placeholder:text-tertiary/75 hover:border-brand-line`}
          />
        </div>
        <div className="min-w-0">
          <label htmlFor={`${id}-out`} className="mb-2 block text-sm font-medium">
            {to}
          </label>
          <textarea id={`${id}-out`} data-lenis-prevent readOnly value={text.trim() ? answers.map((line) => line.text ?? (line.wrong ? "?" : "")).join("\n") : ""} wrap="off" className={`${area} bg-brand-tint font-semibold`} />
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p aria-live="polite" className="text-sm text-muted-foreground tabular-nums">
          {good.length === 0 && !wrong && idle}
          {good.length > 0 && sumUp(good)}
          {wrong > 0 && <span className="text-error"> {wrong === 1 ? "One line is" : `${wrong} lines are`} not {thing}.</span>}
        </p>
        <div className="flex gap-2 max-sm:w-full">
          <Button variant="ghost" disabled={!text} onClick={() => setText("")}>
            Clear
          </Button>
          <Button
            variant="outline"
            className="max-sm:flex-1"
            disabled={!good.length}
            onClick={() => navigator.clipboard.writeText(output).then(() => setCopied(output), () => undefined)}
          >
            {done ? <Check className="text-success" /> : <Copy strokeWidth={1.75} />}
            {done ? "Copied" : "Copy all"}
          </Button>
        </div>
      </div>
    </section>
  );
}

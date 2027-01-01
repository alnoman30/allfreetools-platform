"use client";

import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { Check, Download, Eraser, FileCode2, FileText, TriangleAlert, Undo2, Wrench } from "lucide-react";

import { CodeView, Painted } from "@/components/code/code-view";
import { Segmented, ToggleRow } from "@/components/image/fields";
import { Action, card, CopyCta, TextBox } from "@/components/text/parts";
import { Button } from "@/components/ui/button";
import { columnOf, formatXml, joinLines, lineOf, minifyXml, plain, readXml, repair, type Layout, type Problem, type Xml } from "@/lib/code/xml";
import { formatBytes } from "@/lib/format";
import { save } from "@/lib/save-file";
import { cn } from "@/lib/utils";

/** From here on the text is not put into the field. The browser would get slow. */
const LARGE = 300_000;
const LARGEST = 30_000_000;
/** How much of a result on one line is shown. */
const PREVIEW = 20_000;

const messy = `<?xml version="1.0" encoding="UTF-8"?><catalog updated="2027-01-04"><!-- Two books for the front page --><book id="b1" lang="en"><title>The Quiet Harbor</title><author>Mia Stone</author><price currency="USD">12.50</price><tags><tag>novel</tag><tag>sea</tag></tags></book><book id="b2" lang="en"><title>Bread at Home</title><author>Leo Brandt</author><price currency="USD">24.00</price><tags><tag>cooking</tag></tags><note><![CDATA[Signed copies: < 50 left]]></note></book></catalog>`;
const broken = `<order id=1042>
<customer>Miller & Sons</customer>
<item count="2"><name>Desk lamp<price>39.00</price></item>
<item count="1"><name>Chair</Name><price>120.00</price></item>
<note>Deliver if temperature < 30</note>
</order>`;

const fileTypes = ".xml,.svg,.rss,.atom,.xsd,.xsl,.xslt,.wsdl,.kml,.gpx,.plist,.config,.csproj,.props,.resx,.xaml,.xhtml,.opml,.dae,.musicxml,.txt,text/xml,application/xml,text/plain";

type Shape = "tidy" | "small";
type Indent = "2" | "4" | "tab";
const indents: Record<Indent, string> = { "2": "  ", "4": "    ", tab: "\t" };

interface Input {
  text: string;
  /** Of the file it came from. */
  file?: string;
}

/** Reads a file with the letters it says it has. Old files are often not in UTF-8. */
async function readFile(file: File): Promise<string> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const [a, b] = bytes;
  let letters = "utf-8";
  if ((a === 0xff && b === 0xfe) || (a === 0x3c && b === 0)) letters = "utf-16le";
  else if ((a === 0xfe && b === 0xff) || (a === 0 && b === 0x3c)) letters = "utf-16be";
  else {
    const said = /^(?:\xef\xbb\xbf)?\s*<\?xml[^>]*encoding\s*=\s*["']([\w.:-]+)/.exec(new TextDecoder("latin1").decode(bytes.subarray(0, 300)))?.[1];
    // It says UTF-16, but the first signs could be read, so it is not.
    if (said && !/^utf-?16/i.test(said)) letters = said;
  }
  try {
    return new TextDecoder(letters).decode(bytes);
  } catch {
    return new TextDecoder().decode(bytes);
  }
}

const many = (count: number, one: string) => `${count.toLocaleString("en-US")} ${one}${count === 1 ? "" : "s"}`;

const oldLetters = /^(<\?xml[^>]*?encoding\s*=\s*["'])(?!utf-8["'])([^"']+)/i;

/** Lays out XML while it is typed, and mends what is wrong with it. */
export function XmlFormatter() {
  const [input, setInput] = useState<Input>({ text: "" });
  const [before, setBefore] = useState<{ input: Input; done: readonly (readonly [string, number])[] }>();
  const [trouble, setTrouble] = useState<string>();
  const [shape, setShape] = useState<Shape>("tidy");
  const [indent, setIndent] = useState<Indent>("2");
  const [layout, setLayout] = useState<Omit<Layout, "indent">>({ breakTags: false, comments: true, shortTags: false, exactText: false });
  const [over, setOver] = useState(false);
  const field = useRef<HTMLTextAreaElement>(null);
  const picker = useRef<HTMLInputElement>(null);

  const text = useDeferredValue(input.text);
  const xml = useMemo(() => readXml(plain(text)), [text]);
  const space = indents[indent];
  const wrong = xml.problems.filter(({ note }) => !note);
  const stopped = xml.problems.some(({ stops }) => stops);
  const ready = xml.elements > 0 && !stopped;
  const written = useMemo(() => (ready ? formatXml(xml, { ...layout, indent: space }) : undefined), [xml, ready, layout, space]);
  const result = useMemo(() => (written && shape === "tidy" ? joinLines(written.lines, space) : ready ? minifyXml(xml, { ...layout, indent: space }) : ""), [written, shape, ready, xml, layout, space]);
  const sizes = useMemo(() => [new Blob([text]).size, new Blob([result]).size] as const, [text, result]);
  const large = input.text.length > LARGE;
  const busy = text !== input.text;

  function change(next: Input) {
    setInput(next);
    setBefore(undefined);
    setTrouble(undefined);
  }

  async function open(file?: File | null) {
    if (!file) return;
    if (file.size > LARGEST) {
      setTrouble(`${file.name} has ${formatBytes(file.size)}. This page takes up to ${formatBytes(LARGEST)}.`);
      return;
    }
    try {
      change({ text: await readFile(file), file: file.name });
    } catch {
      setTrouble(`${file.name} could not be read.`);
    }
  }

  function mend() {
    const mended = repair(xml.source);
    setBefore({ input, done: mended.done });
    setInput({ ...input, text: mended.source });
  }

  function download() {
    const name = (input.file ?? `${xml.nodes.find(({ kind }) => kind === "element")?.name.replace(/[^\w-]+/g, "-") ?? "file"}.xml`).replace(/(\.[^.]+)?$/, (ending) => `-${shape === "tidy" ? "tidy" : "small"}${ending || ".xml"}`);
    // We always save UTF-8, so the first line may not name other letters.
    save(new Blob([result.replace(oldLetters, "$1UTF-8")], { type: "application/xml" }), name);
  }

  const marks = !large && wrong.length > 0 && !busy && xml.source === input.text ? <Marks text={xml.source} problems={wrong} /> : undefined;
  // The first mistake should be in sight.
  const firstAt = wrong[0]?.at;
  useEffect(() => {
    const mark = field.current?.parentElement?.querySelector("mark");
    if (field.current && mark && firstAt !== undefined && document.activeElement !== field.current) field.current.scrollTop = Math.max(0, mark.offsetTop - 80);
  }, [firstAt]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 xl:gap-6">
      <div
        className={cn(card, "relative")}
        onDragOver={(event) => {
          if (!event.dataTransfer.types.includes("Files")) return;
          event.preventDefault();
          setOver(true);
        }}
        onDragLeave={(event) => !event.currentTarget.contains(event.relatedTarget as Node | null) && setOver(false)}
        onDrop={(event) => {
          if (!event.dataTransfer.files.length) return;
          event.preventDefault();
          setOver(false);
          void open(event.dataTransfer.files[0]);
        }}
      >
        <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] xl:gap-6">
          {large ? (
            <div className="flex min-w-0 flex-col">
              <p className="mb-2 flex min-h-9 items-center text-sm font-medium">Your XML</p>
              <div className="flex flex-1 flex-col items-center justify-center gap-1 rounded-control border border-input bg-subtle px-5 py-10 text-center">
                <FileCode2 aria-hidden className="size-10 text-brand-text" strokeWidth={1.25} />
                <p className="mt-2 max-w-full font-semibold break-words">{input.file ?? "Your text"}</p>
                <p className="text-sm text-muted-foreground tabular-nums">{formatBytes(sizes[0])}. Too long for a field, but not for the result.</p>
                <Button variant="outline" size="sm" className="mt-4" onClick={() => change({ text: "" })}>
                  <Eraser strokeWidth={1.75} />
                  Clear
                </Button>
              </div>
            </div>
          ) : (
            <TextBox
              ref={field}
              label="Your XML"
              value={input.text}
              onChange={(next) => change({ ...input, text: next })}
              placeholder="Paste XML here, or drop a file"
              mono
              boxClass="h-64 flex-none lg:h-120"
              marks={marks}
              problem={trouble}
              actions={
                <>
                  <Action icon={FileText} onClick={() => picker.current?.click()}>
                    Open a file
                  </Action>
                  <Action icon={Eraser} disabled={!input.text} onClick={() => change({ text: "" })}>
                    Clear
                  </Action>
                </>
              }
            />
          )}
          <input
            ref={picker}
            type="file"
            accept={fileTypes}
            aria-label="XML file"
            tabIndex={-1}
            className="sr-only"
            onChange={(event) => {
              void open(event.target.files?.[0]);
              event.target.value = "";
            }}
          />

          <section aria-labelledby="result-title" aria-busy={busy} className="flex min-w-0 flex-col">
            <div className="mb-2 flex min-h-9 items-center justify-between gap-3">
              <h2 id="result-title" className="text-sm font-medium">
                Result
              </h2>
              <Segmented<Shape>
                label="Write it"
                value={shape}
                onChange={setShape}
                options={[
                  { value: "tidy", label: "Easy to read" },
                  { value: "small", label: "One line" },
                ]}
                className="-my-1 w-60"
              />
            </div>
            <div className={cn("flex min-h-0 flex-col gap-3 transition-opacity duration-120", "lg:h-120", busy && "opacity-60")}>
              {before && (
                <Mended
                  done={before.done}
                  onUndo={() => {
                    setInput(before.input);
                    setBefore(undefined);
                  }}
                />
              )}
              {xml.problems.length > 0 && <Problems xml={xml} onMend={mend} alone={stopped} />}
              {!xml.source.trim() ? (
                <div className="flex flex-1 flex-col items-center justify-center gap-4 rounded-control bg-brand-tint px-5 py-10 text-center">
                  <p className="text-muted-foreground">The tidy version appears here.</p>
                  <div className="flex flex-wrap justify-center gap-2">
                    <Button variant="outline" onClick={() => change({ text: messy })}>
                      Try messy XML
                    </Button>
                    <Button variant="outline" onClick={() => change({ text: broken })}>
                      Try XML with mistakes
                    </Button>
                  </div>
                </div>
              ) : ready && shape === "tidy" ? (
                <CodeView lines={written!.lines} indent={space} className="max-lg:max-h-110 lg:flex-1" />
              ) : ready ? (
                <div tabIndex={0} role="group" aria-label="The result on one line" data-lenis-prevent className="min-h-0 overflow-y-auto rounded-control border border-input bg-background px-4 py-3 font-mono max-lg:max-h-110 lg:flex-1 text-[0.84375rem] leading-6 break-all whitespace-pre-wrap">
                  <OneLine text={result} />
                </div>
              ) : (
                <div className="grid flex-1 place-items-center rounded-control bg-brand-tint px-5 py-10 text-center text-muted-foreground max-lg:hidden">{stopped ? "The result appears here when this is fixed." : "The result appears here."}</div>
              )}
            </div>
          </section>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-4 border-t pt-5">
          <p className="text-sm text-muted-foreground tabular-nums max-sm:order-2">
            {ready ? (
              <>
                <b className="font-semibold text-foreground">{formatBytes(sizes[0])}</b> in, <b className="font-semibold text-foreground">{formatBytes(sizes[1])}</b> out. {many(xml.elements, "tag")}, {many(xml.deepest, "level")}
                {shape === "tidy" && `, ${many(written!.lines.length, "line")}`}.
                {written!.mixed > 0 && ` ${written!.mixed === 1 ? "One tag has" : `${written!.mixed.toLocaleString("en-US")} tags have`} text and tags mixed, so the spaces in there stay as they are.`}
                {oldLetters.test(result) && " The download is saved as UTF-8, and its first line will say so."}
              </>
            ) : (
              "Nothing is uploaded. Your XML stays on this device."
            )}
          </p>
          <div className="flex gap-3 max-sm:w-full max-sm:*:flex-1 max-[23rem]:*:px-2">
            <CopyCta text={result || undefined}>Copy XML</CopyCta>
            <Button variant="outline" disabled={!result} onClick={download}>
              <Download strokeWidth={1.75} />
              Download
            </Button>
          </div>
        </div>
        {over && <div className="pointer-events-none absolute inset-0 z-2 grid place-items-center rounded-panel border-2 border-dashed border-brand-line bg-brand-tint/95 text-h4 font-semibold text-brand-text">Drop the file here</div>}
      </div>

      <section aria-labelledby="layout-title" className="rounded-panel border border-input bg-card p-4 pt-5 md:p-6">
        <h2 id="layout-title" className="text-h4 font-semibold">
          How it should look
        </h2>
        <div className="mt-4 grid gap-x-8 gap-y-5 md:grid-cols-2 xl:grid-cols-5">
          <div>
            <p className="mb-2 text-sm leading-6 font-medium">Each level moves in by</p>
            <Segmented<Indent>
              label="Each level moves in by"
              value={indent}
              onChange={setIndent}
              options={[
                { value: "2", label: "2", name: "2 spaces" },
                { value: "4", label: "4", name: "4 spaces" },
                { value: "tab", label: "Tab" },
              ]}
            />
          </div>
          <ToggleRow label="Break long tags" note="Each attribute gets its own line." checked={layout.breakTags} onChange={(breakTags) => setLayout({ ...layout, breakTags })} />
          <ToggleRow label="Keep comments" note="Turn it off to take them all out." checked={layout.comments} onChange={(comments) => setLayout({ ...layout, comments })} />
          <ToggleRow label="Short empty tags" note="Writes <a></a> as <a/>." checked={layout.shortTags} onChange={(shortTags) => setLayout({ ...layout, shortTags })} />
          <ToggleRow label="Leave text alone" note="Keeps line breaks around a text." checked={layout.exactText} onChange={(exactText) => setLayout({ ...layout, exactText })} />
        </div>
      </section>
    </div>
  );
}

/** The text again, with the mistakes in color. Lies behind the field. */
function Marks({ text, problems }: { text: string; problems: readonly Problem[] }) {
  const parts: React.ReactNode[] = [];
  let at = 0;
  for (const { at: start, length, kind } of problems) {
    if (start < at) continue;
    parts.push(
      text.slice(at, start),
      <mark key={kind} className="rounded-[2px] bg-[#f8c5be] text-transparent">
        {text.slice(start, start + length)}
      </mark>,
    );
    at = start + length;
  }
  return [...parts, text.slice(at)];
}

/** What is wrong, where, and a button that mends it. */
function Problems({ xml, onMend, alone }: { xml: Xml; onMend: () => void; /** There is no result below it. */ alone: boolean }) {
  const [open, setOpen] = useState(false);
  const wrong = xml.problems.filter(({ note }) => !note);
  // What keeps us from reading comes first. A note is only shown if there is nothing else.
  const main = xml.problems.find(({ stops }) => stops) ?? wrong[0] ?? xml.problems[0];
  const others = xml.problems.filter((problem) => problem !== main);
  const fixable = xml.problems.filter(({ fix }) => fix);
  const line = lineOf(xml.source, main.at);
  return (
    <div role="status" data-lenis-prevent className={cn("shrink-0 rounded-control p-4", main.note ? "bg-amber/15" : "bg-error-soft", alone ? "overflow-y-auto md:p-5 lg:max-h-96" : "overflow-y-auto lg:max-h-64")}>
      <div className="flex items-start gap-3">
        <TriangleAlert aria-hidden className={cn("mt-0.5 size-5 shrink-0", main.note ? "text-[#8a5300]" : "text-error")} strokeWidth={1.75} />
        <div className="min-w-0 flex-1">
          <p className="font-semibold">
            {main.title}
            <span className="font-normal text-muted-foreground tabular-nums">
              {" "}
              in line {line.toLocaleString("en-US")}
              {main.count > 1 && `, and ${many(main.count - 1, "more place")}`}
            </span>
          </p>
          <p className="mt-0.5 text-sm text-pretty text-muted-foreground">
            {main.help} {main.other && `${main.other.text}.`}
          </p>
          <Excerpt source={xml.source} problem={main} line={line} />
          {(fixable.length > 0 || others.length > 0) && (
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
              {fixable.length > 0 && (
                <Button variant="amber" size="sm" onClick={onMend}>
                  <Wrench strokeWidth={1.75} />
                  {fixable.length > 1 ? "Fix everything" : (main.fix?.label ?? "Fix what we can")}
                </Button>
              )}
              {others.length > 0 && (
                <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="h-9 rounded-control px-2 text-sm font-medium text-brand-text underline-offset-4 hover:underline">
                  {open ? "Hide the others" : `${many(others.length, "other thing")} to look at`}
                </button>
              )}
            </div>
          )}
          {open && others.length > 0 && (
            <ul className="mt-2 border-t border-foreground/10">
              {others.map((problem) => (
                <li key={problem.kind} className="border-b border-foreground/10 py-2 text-sm last:border-b-0">
                  <span className="font-medium">{problem.title}</span>{" "}
                  <span className="text-muted-foreground tabular-nums">
                    in line {lineOf(xml.source, problem.at).toLocaleString("en-US")}
                    {problem.count > 1 && `, and ${many(problem.count - 1, "more place")}`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

/** The line with the mistake, cut to what is around it. */
function Excerpt({ source, problem, line }: { source: string; problem: Problem; line: number }) {
  const start = problem.at - columnOf(source, problem.at) + 1;
  const end = source.indexOf("\n", problem.at);
  const from = Math.max(start, problem.at - 28);
  const stop = Math.min(problem.at + problem.length, end < 0 ? source.length : end);
  const to = Math.min(end < 0 ? source.length : end, stop + 40);
  return (
    <p className="mt-3 overflow-hidden rounded-control bg-card px-3 py-2 font-mono text-[0.8125rem] leading-6 break-all">
      <span className="mr-3 text-tertiary select-none">{line}</span>
      {from > start && "…"}
      {source.slice(from, problem.at)}
      <mark className="rounded-[2px] bg-[#f8c5be] font-semibold text-foreground">{source.slice(problem.at, stop) || " "}</mark>
      {source.slice(stop, to)}
      {to < (end < 0 ? source.length : end) && "…"}
    </p>
  );
}

function Mended({ done, onUndo }: { done: readonly (readonly [string, number])[]; onUndo: () => void }) {
  return (
    <div role="status" className="flex shrink-0 items-start gap-3 rounded-control bg-success-soft py-2 pr-2 pl-4 text-sm">
      <Check aria-hidden className="mt-2 size-5 shrink-0 text-success" />
      <p data-lenis-prevent className="min-w-0 flex-1 overflow-y-auto py-2 break-words lg:max-h-20">
        <b className="font-semibold">Changed in your XML:</b> {done.map(([what, count]) => `${what}${count > 1 ? ` (${count.toLocaleString("en-US")}×)` : ""}`).join(", ")}.
      </p>
      <Action icon={Undo2} onClick={onUndo}>
        Undo
      </Action>
    </div>
  );
}

function OneLine({ text }: { text: string }) {
  const shown = text.slice(0, PREVIEW);
  return (
    <>
      <Painted text={shown} state="" query="" limit={PREVIEW} />
      {text.length > PREVIEW && <span className="block pt-3 font-sans text-sm text-muted-foreground">These are the first {PREVIEW.toLocaleString("en-US")} characters. Copy and Download have all {text.length.toLocaleString("en-US")}.</span>}
    </>
  );
}

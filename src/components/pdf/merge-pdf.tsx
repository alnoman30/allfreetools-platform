"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowDownAZ, ArrowUpAZ, ChevronLeft, ChevronRight, CircleCheck, Combine, Download, ExternalLink, LoaderCircle, Plus, Trash2, Undo2, X } from "lucide-react";

import { Problem, useIntake } from "@/components/image/drop-area";
import { Segmented, ToggleRow } from "@/components/image/fields";
import { PageCard } from "@/components/pdf/page-card";
import { blocksOf, moved, newId, usePdfFiles, type Block, type Entry, type PdfSource } from "@/components/pdf/use-pdf-files";
import { useSortable } from "@/components/pdf/use-sortable";
import { Action } from "@/components/text/parts";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { layout } from "@/components/units/parts";
import { DropZone } from "@/components/workspace/drop-zone";
import { formatBytes } from "@/lib/format";
import { drawPage } from "@/lib/pdf/draw";
import { mergePdf, type MergePage } from "@/lib/pdf/merge";
import { parsePages, writePages } from "@/lib/pdf/pages";
import { save } from "@/lib/save-file";
import { cn } from "@/lib/utils";

const baseName = (name: string) => name.replace(/\.[a-z0-9]{2,5}$/i, "");
const many = (count: number, one: string) => `${count.toLocaleString("en-US")} ${one}${count === 1 ? "" : "s"}`;
/** What file systems do not take in a name. */
const clean = (name: string) => name.replace(/[\\/:*?"<>|\u0000-\u001f]/g, " ").replace(/\s+/g, " ").trim();

interface Job {
  entries: readonly Entry[];
  sources: Readonly<Record<string, PdfSource>>;
  bookmarks: boolean;
  separate: boolean;
  name: string;
}

/** Files and pages in the order of the screen become one PDF. */
async function run({ entries, sources, bookmarks, separate, name }: Job, signal: AbortSignal) {
  const used = [...new Set(entries.map(({ source }) => source))];
  const pages: MergePage[] = [];
  const blocks = blocksOf(entries);
  for (const [place, block] of blocks.entries()) {
    pages.push(...block.entries.map(({ source, index, turn }) => ({ source: used.indexOf(source), index, turn })));
    if (!separate || place === blocks.length - 1 || pages.length % 2 === 0) continue;
    // The back of the last sheet stays empty, in the size of the page on its front.
    const end = block.entries.at(-1)!;
    const page = await sources[end.source].document!.getPage(end.index + 1);
    const { width, height } = page.getViewport({ scale: 1, rotation: page.rotate + end.turn });
    pages.push({ empty: [width, height] });
  }
  const blob = await mergePdf(
    {
      sources: used.map((id) => ({ name: sources[id].name, password: sources[id].password, document: sources[id].document!, read: async () => new Uint8Array(await sources[id].data.arrayBuffer()) })),
      pages,
      bookmarks,
      title: name,
    },
    signal,
  );
  return { blob, pages: pages.length };
}

export function MergePdf() {
  const files = usePdfFiles();
  const { entries, sources } = files;
  const [view, setView] = useState<"files" | "pages">("files");
  const [bookmarks, setBookmarks] = useState(true);
  const [separate, setSeparate] = useState(false);
  const [typedName, setTypedName] = useState<string>();
  const [working, setWorking] = useState(false);
  const [made, setMade] = useState<{ job: Job; blob: Blob; url: string; pages: number }>();
  const [failure, setFailure] = useState<{ job: Job }>();
  const [large, setLarge] = useState<string>();
  const [said, setSaid] = useState("");
  const opener = useRef<HTMLElement>(null);
  const stop = useRef<AbortController>(undefined);

  const intake = useIntake({
    types: ["pdf", "jpg", "jpeg", "png", "webp"],
    refuse: (bad, kind) => ({
      text: `${bad.length === 1 ? `“${bad[0].name}” is not a PDF` : `${bad.length} files are not PDFs`}. This tool takes PDF files, and JPG, PNG and WebP pictures.${kind === "doc" || kind === "docx" ? " In Word, use File, then Save as PDF first." : ""}`,
      link: kind === "heic" || kind === "heif" ? { href: "/tools/image/heic-to-jpg/", name: "HEIC to JPG" } : undefined,
    }),
    onFiles: files.add,
  });

  const blocks = useMemo(() => blocksOf(entries), [entries]);
  const first = blocks.length ? baseName(sources[blocks[0].source].name) : "";
  const name = typedName ?? (first && `${first} merged`);
  const job = useMemo<Job>(() => ({ entries, sources, bookmarks, separate, name: clean(name) || "merged" }), [entries, sources, bookmarks, separate, name]);
  // A change after merging makes the result old. Then the button is back.
  const same = (other?: Job) => other && other.entries === job.entries && other.bookmarks === job.bookmarks && other.separate === job.separate && other.name === job.name;
  const result = same(made?.job) ? made : undefined;

  useEffect(() => () => stop.current?.abort(), []);
  const url = made?.url;
  useEffect(() => () => void (url && URL.revokeObjectURL(url)), [url]);

  const pagesView = view === "pages";
  // The cards get functions that never change, so only the cards that change are drawn again.
  const cards: readonly { id: string; entries: readonly Entry[] }[] = pagesView ? entries.map((entry) => ({ id: entry.id, entries: [entry] })) : blocks;
  const nameOf = (place: number) => {
    const { entries: own } = cards[place];
    return own[0].index < 0 || !pagesView ? sources[own[0].source].name : `${baseName(sources[own[0].source].name)}, page ${own[0].index + 1}`;
  };
  function move(from: number, to: number) {
    files.arrange(moved(cards, from, to).flatMap((card) => card.entries));
    setSaid(`${nameOf(from)} is now ${to > from ? to : to + 1} of ${cards.length}.`);
  }
  const act = {
    move: (place: number, by: -1 | 1) => move(place, by > 0 ? place + 2 : place - 1),
    turn: (id: string) => {
      const own = new Set(cards.find((card) => card.id === id)!.entries);
      files.arrange(entries.map((entry) => (own.has(entry) ? { ...entry, turn: entry.turn + 90 } : entry)));
    },
    remove: (id: string) => {
      const place = cards.findIndex((card) => card.id === id);
      const own = new Set(cards[place].entries);
      setSaid(`${nameOf(place)} is removed.`);
      const rest = entries.filter((entry) => !own.has(entry));
      if (rest.length) files.arrange(rest);
      else startOver();
    },
    open: (id: string, button: HTMLElement) => {
      opener.current = button;
      setLarge(id);
    },
    unlock: files.unlock,
  };
  const latest = useRef(act);
  useEffect(() => {
    latest.current = act;
  });
  const [stable] = useState(() => ({
    move: (place: number, by: -1 | 1) => latest.current.move(place, by),
    turn: (id: string) => latest.current.turn(id),
    remove: (id: string) => latest.current.remove(id),
    open: (id: string, button: HTMLElement) => latest.current.open(id, button),
    unlock: (id: string, password: string) => latest.current.unlock(id, password),
  }));

  const { list, line, dragging, onPointerDown } = useSortable(move);

  function startOver() {
    stop.current?.abort();
    files.clear();
    setMade(undefined);
    setFailure(undefined);
    setTypedName(undefined);
    setView("files");
  }

  if (!entries.length) {
    return (
      <div>
        <DropZone
          label="PDF"
          drawing="lines"
          button="Choose PDF files"
          hint="PDF files and pictures, as many as you like. They stay on your device."
          dragging={intake.dragging}
          onBrowse={intake.browse}
        />
        <Problem intake={intake} className="mt-3" />
        <FileProblems files={files} />
        {intake.field}
      </div>
    );
  }

  const locked = Object.values(sources).filter((source) => source.state !== "ready" && entries.some((entry) => entry.source === source.id));
  const opening = locked.some((source) => source.state === "opening");
  const closed = locked.filter((source) => source.state !== "opening");
  const pageCount = entries.filter((entry) => entry.index >= 0).length;
  const size = [...new Set(entries.map((entry) => entry.source))].reduce((sum, id) => sum + sources[id].data.size, 0);
  const canMerge = !locked.length && pageCount > 1;
  const used = blocks.map((block) => sources[block.source]);
  const limited = [...new Set(used.filter((source) => source.limited))];
  const signed = [...new Set(used.filter((source) => source.signed))];
  const names = blocks.map((block) => sources[block.source].name);
  const order = (a: string, b: string) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });
  const sorted = names.every((it, place) => !place || order(names[place - 1], it) <= 0);

  async function merge() {
    setWorking(true);
    setFailure(undefined);
    const controller = new AbortController();
    stop.current = controller;
    try {
      const { blob, pages } = await run(job, controller.signal);
      if (controller.signal.aborted) return;
      setMade({ job, blob, url: URL.createObjectURL(blob), pages });
      save(blob, `${job.name}.pdf`);
    } catch {
      if (!controller.signal.aborted) setFailure({ job });
    } finally {
      if (stop.current === controller) setWorking(false);
    }
  }

  const cta = result ? (
    <Button variant="amber" className="w-full max-lg:h-12" onClick={() => save(result.blob, `${job.name}.pdf`)}>
      <Download />
      Download again
    </Button>
  ) : (
    <Button variant="amber" className="w-full max-lg:h-12" disabled={!canMerge || working} onClick={merge}>
      {working || opening ? <LoaderCircle className="animate-spin" /> : <Combine />}
      {working ? "Merging" : opening ? "Opening files" : pageCount ? `Merge ${many(pageCount, "page")}` : "Merge"}
    </Button>
  );
  const hint = working
    ? undefined
    : closed.length
      ? `Type the password of “${closed[0].name}”, or remove it.`
      : !opening && pageCount === 1
        ? "Add one more page or file to merge."
        : undefined;

  const shown = entries.find((entry) => entry.id === large);

  return (
    <div>
      <div className={layout.page}>
        <div className={cn("min-w-0 rounded-panel border border-input bg-card", intake.dragging && "border-brand-line outline-2 outline-brand-line")}>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b px-4 py-3 md:px-6">
            <div className="mr-auto">
              <p className="leading-5.5 font-semibold tabular-nums">
                {many(new Set(entries.map((entry) => entry.source)).size, "file")}, {many(pageCount, "page")}
              </p>
              <p className="text-sm text-muted-foreground tabular-nums">{formatBytes(size)}</p>
            </div>
            <div className="-mx-2 flex items-center max-sm:order-last max-sm:w-full max-[23rem]:[&_svg]:hidden">
              <Action icon={Undo2} disabled={!files.past.length} onClick={files.undo}>
                Undo
              </Action>
              {blocks.length > 1 && (
                <Action
                  icon={sorted ? ArrowUpAZ : ArrowDownAZ}
                  onClick={() => {
                    const way = sorted ? -1 : 1;
                    files.arrange(blocks.toSorted((a, b) => way * order(sources[a.source].name, sources[b.source].name)).flatMap((block) => block.entries));
                  }}
                >
                  {sorted ? "Sort Z to A" : "Sort A to Z"}
                </Action>
              )}
              <Action icon={Trash2} className="max-sm:ml-auto" onClick={startOver}>
                Start over
              </Action>
            </div>
            <Segmented
              label="Show"
              value={view}
              onChange={setView}
              options={[
                { value: "files", label: "Files" },
                { value: "pages", label: "Pages" },
              ]}
              className="w-40"
            />
          </div>

          <div className="relative p-4 md:p-6">
            <ul
              ref={list}
              onPointerDown={onPointerDown}
              aria-label={pagesView ? "Pages in their new order" : "Files in their new order"}
              className={cn(
                "relative grid gap-4",
                pagesView ? "grid-cols-[repeat(auto-fill,minmax(min(8.25rem,calc(50%-0.5rem)),1fr))]" : "grid-cols-[repeat(auto-fill,minmax(min(11.5rem,calc(50%-0.5rem)),1fr))]",
                dragging && "cursor-grabbing select-none",
              )}
            >
              {cards.map((card, place) => {
                const source = sources[card.entries[0].source];
                return (
                  <PageCard
                    key={card.id}
                    id={card.id}
                    place={place}
                    last={place === cards.length - 1}
                    source={source}
                    index={card.entries[0].index}
                    turn={card.entries[0].turn}
                    pages={pagesView ? 1 : card.entries.length}
                    title={baseName(source.name)}
                    label={nameOf(place)}
                    small={pagesView}
                    onMove={stable.move}
                    onTurn={stable.turn}
                    onRemove={stable.remove}
                    onOpen={stable.open}
                    onUnlock={stable.unlock}
                  >
                    {pagesView ? (
                      <p className="text-sm leading-4.5 text-muted-foreground">{card.entries[0].index < 0 ? "Not open yet" : `Page ${card.entries[0].index + 1}`}</p>
                    ) : source.state !== "ready" ? (
                      <p className="flex min-h-10 items-center text-sm text-muted-foreground">{source.state === "opening" ? "Opening" : "Locked"}</p>
                    ) : source.count === 1 ? (
                      <p className="flex min-h-10 items-center text-sm text-muted-foreground">1 page</p>
                    ) : (
                      <PagesField
                        block={card as Block}
                        source={source}
                        onChange={(own) => files.arrange(blocks.flatMap((block) => (block.id === card.id ? own : block.entries)))}
                      />
                    )}
                  </PageCard>
                );
              })}
              <li className="flex min-w-0 flex-col">
                <button
                  type="button"
                  onClick={intake.browse}
                  className="flex aspect-square flex-col items-center justify-center gap-2 rounded-control border border-dashed border-input font-medium text-brand-text transition-colors duration-120 hover:border-brand-line hover:bg-brand-tint"
                >
                  <Plus aria-hidden className="size-7" strokeWidth={1.5} />
                  Add more
                </button>
              </li>
              {/* Where the card will land. */}
              <div ref={line} aria-hidden hidden={!dragging} className="pointer-events-none absolute z-30 w-[3px] rounded-full bg-brand opacity-0" />
            </ul>
          </div>
        </div>

        <div className="min-w-0 rounded-panel border border-input bg-card p-4 md:p-6 lg:sticky lg:top-[calc(var(--header)+1rem)]">
          {result && (
            <div role="status" className="mb-5 rounded-control bg-success-soft p-4">
              <p className="flex items-center gap-2 font-semibold text-success">
                <CircleCheck aria-hidden className="size-5" strokeWidth={2} />
                Your PDF is ready
              </p>
              <p className="mt-1 text-sm">
                {many(result.pages, "page")}, {formatBytes(result.blob.size)}. It is in your downloads.
              </p>
            </div>
          )}
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">Name of the new file</span>
            <span className="field flex h-11 items-center rounded-control border border-input bg-background pr-3 transition-colors duration-120 hover:border-brand-line">
              <input
                value={name}
                placeholder="merged"
                autoComplete="off"
                spellCheck={false}
                maxLength={120}
                onChange={(event) => setTypedName(event.target.value)}
                className="h-full w-full min-w-0 bg-transparent pl-3 placeholder:text-tertiary focus-visible:outline-none"
              />
              <span className="shrink-0 pl-2 text-sm text-tertiary">.pdf</span>
            </span>
          </label>
          <div className="mt-5 grid gap-4 border-t pt-5">
            <ToggleRow label="A bookmark for each file" note="Jump to any file from the side list of your PDF reader." checked={bookmarks} onChange={setBookmarks} />
            <ToggleRow label="Each file on a new sheet" note="For printing on both sides. Adds an empty page where it is needed." checked={separate} onChange={setSeparate} />
          </div>

          {(limited.length > 0 || signed.length > 0) && (
            <div className="mt-5 grid gap-2 rounded-control bg-warning-soft px-4 py-3 text-sm">
              {limited.length > 0 && (
                <p>
                  The author of {limited.length === 1 ? `“${limited[0].name}”` : `${limited.length} files`} set limits on what may be done with {limited.length === 1 ? "it" : "them"}. The new file has none, so only merge it if you are allowed to.
                </p>
              )}
              {signed.length > 0 && (
                <p>{signed.length === 1 ? `“${signed[0].name}” has` : `${signed.length} files have`} a field for a digital signature. A signature only counts in the file it was made for, so keep the original too.</p>
              )}
            </div>
          )}

          <div className="mt-5 max-lg:hidden">{cta}</div>
          {hint && <p className="mt-2 text-sm text-muted-foreground">{hint}</p>}
          {result && (
            <div className="mt-2 flex flex-wrap gap-2 max-lg:mt-4 max-[23rem]:[&_svg]:hidden">
              <Button asChild variant="outline" className="grow">
                <a href={result.url} target="_blank" rel="noopener">
                  <ExternalLink aria-hidden strokeWidth={1.75} />
                  Open
                </a>
              </Button>
              <Button variant="outline" className="grow px-3" onClick={startOver}>
                Merge others
              </Button>
            </div>
          )}
          {failure && same(failure.job) && (
            <p role="alert" className="mt-3 rounded-control bg-error-soft px-4 py-3 text-sm text-error">
              The files could not be put together, so nothing was saved. Very large files can need more memory than your browser has. Try fewer at once, or take them out one by one to find the one that causes it.
            </p>
          )}
        </div>
      </div>

      <Problem intake={intake} className="mt-3" />
      <FileProblems files={files} />

      <div className="sticky bottom-0 z-20 -mx-(--layout-margin) mt-4 border-t bg-card px-(--layout-margin) py-3 lg:hidden">
        {result && (
          <p className="mb-2 flex items-center justify-center gap-1.5 text-sm font-medium text-success">
            <CircleCheck aria-hidden className="size-4.5" strokeWidth={2} />
            Saved to your downloads
          </p>
        )}
        {cta}
      </div>
      <p aria-live="polite" className="sr-only">
        {said}
      </p>

      <Dialog open={Boolean(shown)} onOpenChange={(open) => !open && setLarge(undefined)}>
        {shown && sources[shown.source].document && (
          <DialogContent
            aria-describedby={undefined}
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              opener.current?.focus({ preventScroll: true });
            }}
            onKeyDown={(event) => {
              const next = entries[entries.indexOf(shown) + (event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0)];
              if (next && next !== shown && next.index >= 0) setLarge(next.id);
            }}
            className="w-[calc(100%-1.5rem)] max-w-200 p-3 pt-0 md:w-[calc(100%-4rem)] md:p-5 md:pt-0"
          >
            <LargePage entry={shown} source={sources[shown.source]} place={entries.indexOf(shown)} entries={entries} onShow={setLarge} />
          </DialogContent>
        )}
      </Dialog>
      {intake.field}
    </div>
  );
}

/** Which pages of a file go in, and in which order. */
function PagesField({ block, source, onChange }: { block: Block; source: PdfSource; onChange: (entries: Entry[]) => void }) {
  const now = writePages(
    block.entries.map((entry) => entry.index),
    source.count,
  );
  const [draft, setDraft] = useState<string>();
  const [problem, setProblem] = useState<string>();

  function leave(text: string) {
    const pages = parsePages(text, source.count);
    if (!Array.isArray(pages)) {
      setProblem(pages.problem);
      return;
    }
    setDraft(undefined);
    setProblem(undefined);
    if (pages.length === block.entries.length && pages.every((page, place) => page === block.entries[place].index)) return;
    // Pages that were there keep how they were turned. The first one keeps the place of the card.
    const pool = [...block.entries];
    onChange(
      pages.map((index, place) => {
        const old = pool.findIndex((entry) => entry.index === index);
        const [entry] = old < 0 ? [] : pool.splice(old, 1);
        return { id: place ? newId() : block.id, source: source.id, index, turn: entry?.turn ?? block.entries[0].turn };
      }),
    );
  }

  return (
    <>
      <label className="mt-1 flex items-center gap-2 text-sm">
        <span className="text-muted-foreground">Pages</span>
        <input
          value={draft ?? now}
          placeholder={`All ${source.count}`}
          aria-label={`Pages of ${source.name}, such as 1-3, 7`}
          title="Such as 1-3, 7"
          aria-invalid={problem ? true : undefined}
          autoComplete="off"
          inputMode="text"
          onChange={(event) => {
            setDraft(event.target.value);
            setProblem(undefined);
          }}
          onBlur={(event) => draft !== undefined && leave(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") leave(event.currentTarget.value);
            if (event.key === "Escape") {
              setDraft(undefined);
              setProblem(undefined);
            }
          }}
          className={cn("field h-9 w-full min-w-0 rounded-chip border bg-background px-2.5 tabular-nums transition-colors duration-120 placeholder:text-foreground hover:border-brand-line", problem ? "border-error" : "border-input")}
        />
      </label>
      {problem && (
        <p role="alert" className="mt-1 text-sm leading-4.5 text-error">
          {problem}
        </p>
      )}
    </>
  );
}

function FileProblems({ files }: { files: ReturnType<typeof usePdfFiles> }) {
  if (!files.problems.length) return null;
  return (
    <div role="alert" className="mt-3 flex items-start gap-3 rounded-control bg-error-soft py-3 pr-2 pl-4 text-sm text-error">
      <ul className="grid min-w-0 flex-1 gap-1">
        {files.problems.map(({ id, name, text }) => (
          <li key={id} className="break-words">
            <span className="font-semibold">“{name}”</span> {text}
          </li>
        ))}
      </ul>
      <button type="button" aria-label="Close this message" onClick={files.dismiss} className="-my-1.5 grid size-9 shrink-0 place-items-center rounded-control hover:bg-error/10">
        <X aria-hidden className="size-4.5" strokeWidth={1.75} />
      </button>
    </div>
  );
}

/** One page, large enough to read, with the ones before and after it. */
function LargePage({ entry, source, place, entries, onShow }: { entry: Entry; source: PdfSource; place: number; entries: readonly Entry[]; onShow: (id: string) => void }) {
  const [drawing, setDrawing] = useState<{ id: string; url: string }>();
  const { document } = source;
  const { id, index } = entry;
  useEffect(() => {
    let wanted = true;
    drawPage(document!, index, 1600).then(
      ({ url }) => wanted && setDrawing({ id, url }),
      () => undefined,
    );
    return () => {
      wanted = false;
    };
  }, [document, id, index]);
  const open = (next?: Entry) => next && next.index >= 0 && onShow(next.id);
  const step = "grid size-10 shrink-0 place-items-center rounded-control text-muted-foreground transition-colors duration-120 hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-35";
  return (
    <>
      <div className="flex h-14 items-center gap-1 pl-1 md:h-16 md:pl-0">
        <DialogTitle className="min-w-0 truncate text-base">
          {source.name}, page {index + 1}
        </DialogTitle>
        <span className="ml-auto shrink-0 pl-3 text-sm text-muted-foreground tabular-nums max-sm:hidden">
          {place + 1} of {entries.length}
        </span>
        <button type="button" aria-label="Page before" disabled={!place} onClick={() => open(entries[place - 1])} className={cn(step, "max-sm:ml-auto")}>
          <ChevronLeft aria-hidden className="size-5" strokeWidth={1.75} />
        </button>
        <button type="button" aria-label="Page after" disabled={place === entries.length - 1} onClick={() => open(entries[place + 1])} className={step}>
          <ChevronRight aria-hidden className="size-5" strokeWidth={1.75} />
        </button>
        <DialogClose aria-label="Close" className={cn(step, "-mr-1.5")}>
          <X aria-hidden className="size-5" strokeWidth={1.75} />
        </DialogClose>
      </div>
      <div className="grid h-[min(78vh,60rem)] place-items-center overflow-hidden rounded-control bg-muted [container-type:size]">
        {drawing?.id === id ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={drawing.url} alt={`Page ${index + 1} of ${source.name}`} style={{ rotate: `${entry.turn}deg` }} className={cn("object-contain", entry.turn % 180 ? "max-h-[100cqw] max-w-[100cqh]" : "max-h-[100cqh] max-w-[100cqw]")} />
        ) : (
          <LoaderCircle aria-label="Opening" className="size-7 animate-spin text-tertiary motion-reduce:animate-none" />
        )}
      </div>
    </>
  );
}

"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Download, LoaderCircle, Lock, Plus, X } from "lucide-react";

import { ConverterRow, LookField, SizeField, TextButton } from "@/components/image/converter-row";
import { Problem, Start, useIntake } from "@/components/image/drop-area";
import { parseColor } from "@/components/image/fields";
import type { Choices, MakeJob, PictureItem } from "@/components/image/picture-store";
import { looks } from "@/components/image/settings";
import { SideBySide } from "@/components/image/side-by-side";
import { resultName, save, saveAll, usePictures } from "@/components/image/use-pictures";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { formatBytes } from "@/lib/format";
import { cn } from "@/lib/utils";

interface ConverterProps {
  aside: React.ReactNode;
  /** The type in the tool's name, and the only one it takes. */
  from: "PNG" | "JPG" | "WebP" | "HEIC";
  to: "jpeg" | "png";
}

const endings: Record<ConverterProps["from"], readonly string[]> = { PNG: ["png"], JPG: ["jpg", "jpeg"], WebP: ["webp"], HEIC: ["heic", "heif"] };
/** Where a file that does not fit can go instead. */
const converters = [
  { from: "PNG", slug: "png-to-jpg", name: "PNG to JPG" },
  { from: "JPG", slug: "jpg-to-png", name: "JPG to PNG" },
  { from: "WebP", slug: "webp-to-png", name: "WebP to PNG" },
  { from: "HEIC", slug: "heic-to-jpg", name: "HEIC to JPG" },
] as const;

const usual: Required<Choices> = { quality: "best", fewer: false, percent: 100, background: "#ffffff" };
/** The toolbar and the pictures share these edges. */
const column = "mx-auto w-full max-w-5xl";
const choicesOf = (item: PictureItem) => ({ ...usual, ...item.choices });

/**
 * PNG to JPG, JPG to PNG, WebP to PNG and HEIC to JPG are the same tool with other words.
 * All pictures stay in one list. Each has its own settings, and the row on top changes all.
 */
export function Converter({ aside, from, to }: ConverterProps) {
  const [keepExif, setKeepExif] = useState(false);
  /** Last choices for all pictures. Pictures that are added later start with them. */
  const [common, setCommon] = useState<Choices>({});
  /** Addresses of the results that were downloaded. A new result has a new address. */
  const [saved, setSaved] = useState<ReadonlySet<string>>(new Set());
  const [large, setLarge] = useState<number>();
  const [packing, setPacking] = useState(false);
  const list = useRef<HTMLUListElement>(null);
  const opener = useRef<HTMLElement>(null);
  const exifId = useId();
  const target = to === "jpeg" ? "JPG" : "PNG";

  const makeJob = useCallback<MakeJob>(
    (item) => {
      const { quality, fewer, percent, background } = choicesOf(item);
      return {
        format: to,
        size: percent === 100 ? undefined : { by: "percent", value: percent },
        goal: to === "jpeg" ? { kind: "look", value: looks[quality] } : fewer ? { kind: "look", value: looks.small } : { kind: "exact" },
        background: parseColor(background),
        keepExif,
        thumbSide: 1000,
      };
    },
    [to, keepExif],
  );
  const { items, add, remove, clear, adjust } = usePictures(makeJob);

  const intake = useIntake({
    types: endings[from],
    refuse: (files, kind) => {
      const other = converters.find((converter) => kind && endings[converter.from].includes(kind));
      return {
        text: `${files.length === 1 ? `“${files[0].name}” is not a ${from} file` : `${files.length} files are not ${from}`}. This tool only takes ${from}.`,
        link: other && { href: `/tools/image/${other.slug}/`, name: other.name },
      };
    },
    onFiles: (files) => {
      // An empty page starts from the usual settings.
      if (!items.length) setCommon({});
      add(files, items.length ? common : undefined);
    },
  });

  // Shows what was added below the pictures that were there.
  const count = useRef(0);
  useEffect(() => {
    const before = count.current;
    count.current = items.length;
    if (before && items.length > before) list.current?.children[before]?.scrollIntoView({ behavior: "smooth" });
  }, [items.length]);

  if (!items.length) {
    return (
      <Start
        intake={intake}
        aside={aside}
        title={`Drop your ${from} files here`}
        button={`Choose ${from} files`}
        hint={`They become ${target} right away. As many as you like.`}
      />
    );
  }

  const alone = items.length === 1;
  const ready = items.filter((item) => item.state === "done");
  const working = items.some((item) => item.state === "working");
  const made = items.filter((item) => item.result);
  const before = made.reduce((sum, item) => sum + item.file.size, 0);
  const after = made.reduce((sum, item) => sum + item.result!.blob.size, 0);
  const opened = items.find((item) => item.id === large && item.result);
  const nameOf = (item: PictureItem) => resultName(item);

  /** The choice that all pictures have in common, if there is one. */
  const shared = <K extends keyof Choices>(key: K) => {
    const first = choicesOf(items[0])[key];
    return items.every((item) => choicesOf(item)[key] === first) ? first : undefined;
  };
  const forAll = {
    of: "all pictures",
    value: { quality: shared("quality"), fewer: shared("fewer"), percent: shared("percent") } satisfies Choices,
    onChange: (choices: Choices) => {
      setCommon({ ...common, ...choices });
      adjust(choices);
    },
  };
  const markSaved = (some: readonly PictureItem[]) => setSaved(new Set([...saved, ...some.map((item) => item.result!.url)]));

  const note =
    after <= before
      ? undefined
      : to === "png"
        ? !shared("fewer") && "PNG keeps every pixel, so photos take more room. “Small file” uses up to 256 colors when that looks right."
        : from === "HEIC" && "JPG needs more room than HEIC for the same quality. “Balanced” gives a smaller file.";

  const actions = (
    <>
      <Button variant="outline" className="max-md:h-12 max-md:px-4 max-[22rem]:[&_svg]:hidden" onClick={intake.browse}>
        <Plus />
        Add more
      </Button>
      <Button
        className="max-md:h-12 max-md:flex-1 max-md:px-3 max-[22rem]:[&_svg]:hidden"
        disabled={!ready.length || working || packing}
        onClick={async () => {
          setPacking(true);
          await saveAll(ready, nameOf, `${target.toLowerCase()}-pictures.zip`).finally(() => setPacking(false));
          markSaved(ready);
        }}
      >
        {working || packing ? <LoaderCircle className="animate-spin" /> : <Download />}
        {working ? (alone ? "Working" : `${ready.length} of ${items.length} done`) : ready.length > 1 ? `Download all ${ready.length}` : "Download"}
      </Button>
    </>
  );

  return (
    <div>
      {/* Clipped instead of hidden, so the row with the buttons can stay in sight. */}
      <div className={cn("overflow-clip rounded-panel border border-input bg-card", intake.dragging && "border-brand-line outline-2 outline-brand-line")}>
        <div className="z-10 border-b bg-card px-4 py-3.5 md:sticky md:top-0 md:px-7">
          <div className={cn(column, "flex flex-wrap items-center gap-x-6 gap-y-3")}>
            <div className="max-md:flex max-md:w-full max-md:items-baseline max-md:justify-between max-md:gap-3">
              <p className="leading-5.5 font-semibold whitespace-nowrap">{alone ? "1 picture" : `${items.length} pictures`}</p>
              <p className="text-sm whitespace-nowrap text-muted-foreground tabular-nums">
                {made.length ? `From ${formatBytes(before)} to ${formatBytes(after)}` : formatBytes(items.reduce((sum, item) => sum + item.file.size, 0))}
              </p>
            </div>
            {!alone && (
              <div className="grid items-center gap-2 text-sm font-medium max-lg:order-last max-lg:w-full max-md:grid-cols-2 md:grid-cols-[auto_1fr_1fr] lg:ml-auto lg:grid-cols-[auto_9rem_9rem]">
                <span className="mr-1 max-md:col-span-2">For all</span>
                <LookField {...forAll} to={to} />
                <SizeField {...forAll} />
              </div>
            )}
            <div className={cn("flex gap-2 max-md:hidden max-lg:ml-auto", alone && "ml-auto")}>{actions}</div>
          </div>
        </div>

        <ul ref={list} aria-label="Your pictures" className={cn(column, "px-4 md:px-7 xl:px-0")}>
          {items.map((item) => {
            const choices = choicesOf(item);
            const others = items.some((it) => it !== item && it.result?.source.transparent && choicesOf(it).background !== choices.background);
            return (
              <ConverterRow
                key={item.id}
                item={item}
                to={to}
                value={choices}
                saved={Boolean(item.result && saved.has(item.result.url))}
                onChange={(change) => adjust(change, item.id)}
                onColorForAll={others ? () => forAll.onChange({ background: choices.background }) : undefined}
                onOpen={(button) => {
                  opener.current = button;
                  setLarge(item.id);
                }}
                onSave={() => {
                  save(item.result!.blob, nameOf(item));
                  markSaved([item]);
                }}
                onRemove={() => remove(item.id)}
              />
            );
          })}
        </ul>
      </div>
      <Problem intake={intake} className="mt-3" />

      <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground max-md:mb-4">
        <p className="flex items-center gap-2">
          <Lock aria-hidden className="size-4 shrink-0 text-brand-text" strokeWidth={1.75} />
          Your {alone ? "picture stays" : "pictures stay"} on this device.
        </p>
        <div className="flex min-h-9 items-center gap-2.5 max-md:order-last max-md:w-full max-md:flex-row-reverse max-md:justify-between md:ml-auto">
          <Switch id={exifId} checked={keepExif} onCheckedChange={setKeepExif} />
          <label htmlFor={exifId} className="cursor-pointer">
            Keep date, camera and location
          </label>
        </div>
        <TextButton onClick={clear}>Start over</TextButton>
      </div>
      {note && <p className="mt-1 text-sm text-tertiary max-md:mb-4">{note}</p>}

      <div className="sticky bottom-0 z-20 -mx-(--layout-margin) flex gap-2 border-t bg-card px-(--layout-margin) py-3 md:hidden">{actions}</div>

      <Dialog open={Boolean(opened)} onOpenChange={(open) => !open && setLarge(undefined)}>
        {opened?.result && (
          <DialogContent
            aria-describedby={undefined}
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              opener.current?.focus({ preventScroll: true });
            }}
            className="w-[calc(100%-1.5rem)] max-w-295 p-3 pt-0 md:w-[calc(100%-4rem)] md:p-5 md:pt-0"
          >
            <div className="flex h-14 items-center gap-3 pl-1 md:h-16 md:pl-0">
              <DialogTitle className="min-w-0 truncate text-base">{opened.file.name}</DialogTitle>
              <DialogClose aria-label="Close" className="-mr-1.5 ml-auto grid size-10 shrink-0 place-items-center rounded-control text-muted-foreground transition-colors duration-120 hover:text-foreground">
                <X aria-hidden className="size-5" strokeWidth={1.75} />
              </DialogClose>
            </div>
            <SideBySide
              before={opened.url}
              after={opened.result.url}
              beforeLabel="Original"
              afterLabel={target}
              width={opened.result.width}
              height={opened.result.height}
              transparent={opened.result.source.transparent}
            />
          </DialogContent>
        )}
      </Dialog>
      {intake.field}
    </div>
  );
}

export const PngToJpg = ({ aside }: { aside: React.ReactNode }) => <Converter aside={aside} from="PNG" to="jpeg" />;
export const JpgToPng = ({ aside }: { aside: React.ReactNode }) => <Converter aside={aside} from="JPG" to="png" />;
export const WebpToPng = ({ aside }: { aside: React.ReactNode }) => <Converter aside={aside} from="WebP" to="png" />;
export const HeicToJpg = ({ aside }: { aside: React.ReactNode }) => <Converter aside={aside} from="HEIC" to="jpeg" />;

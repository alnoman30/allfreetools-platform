"use client";

import { memo, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, LoaderCircle, RotateCw, X } from "lucide-react";

import type { PdfSource } from "@/components/pdf/use-pdf-files";
import { drawPage } from "@/lib/pdf/draw";
import type { PdfDocument } from "@/lib/pdf/reader";
import { cn } from "@/lib/utils";

/** Large enough to read a heading, on sharp screens too. */
const SIDE = 420;

/** The picture of a page. It is drawn when it comes into sight. */
function PagePicture({ document, index, turn, sheets }: { document: PdfDocument; index: number; turn: number; sheets: boolean }) {
  const frame = useRef<HTMLSpanElement>(null);
  const [url, setUrl] = useState<string>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let wanted = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        drawPage(document, index, SIDE).then(
          (drawing) => wanted && setUrl(drawing.url),
          () => wanted && setFailed(true),
        );
      },
      { rootMargin: "300px" },
    );
    observer.observe(frame.current!);
    return () => {
      wanted = false;
      observer.disconnect();
    };
  }, [document, index]);

  return (
    <span ref={frame} className="grid size-full place-items-center">
      {url ? (
        <span className="relative grid max-h-full max-w-full place-items-center transition-[rotate] duration-200" style={{ rotate: `${turn}deg` }}>
          {/* A second sheet behind the first, when there are more pages. */}
          {sheets && <span className="absolute inset-0 translate-x-1 translate-y-1 border border-input bg-card" />}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={url} alt="" draggable={false} className="relative max-h-[min(9.5rem,70cqw)] max-w-[min(9.5rem,70cqw)] border border-input bg-white" />
        </span>
      ) : failed ? (
        <span className="px-3 text-center text-sm text-muted-foreground">No preview</span>
      ) : (
        <LoaderCircle aria-hidden className="size-5 animate-spin text-brand-line motion-reduce:animate-none" />
      )}
    </span>
  );
}

const tool =
  "grid h-9 min-w-0 flex-1 place-items-center [[data-small]_&]:pointer-fine:h-8 rounded-chip text-muted-foreground transition-colors duration-120 hover:bg-brand-soft hover:text-brand-text disabled:pointer-events-none disabled:opacity-35 [&_svg]:size-4.5";

export interface CardProps {
  /** The block or the page that it stands for. */
  id: string;
  place: number;
  last: boolean;
  source: PdfSource;
  index: number;
  turn: number;
  /** How many pages it stands for. */
  pages: number;
  title: string;
  /** For screen readers, such as "Report.pdf, page 2". */
  label: string;
  small?: boolean;
  onMove: (place: number, by: -1 | 1) => void;
  onTurn: (id: string) => void;
  onRemove: (id: string) => void;
  onOpen: (id: string, button: HTMLElement) => void;
  onUnlock: (source: string, password: string) => void;
  children?: React.ReactNode;
}

/** A file or a page: its picture, and what can be done with it. */
export const PageCard = memo(function PageCard({ id, place, last, source, index, turn, pages, title, label, small, onMove, onTurn, onRemove, onOpen, onUnlock, children }: CardProps) {
  const ready = source.state === "ready" && source.document;
  return (
    <li
      data-card={id}
      data-small={small || undefined}
      className="group/card relative flex min-w-0 flex-col [container-type:inline-size] data-lifted:z-20 data-lifted:opacity-90 [content-visibility:auto] data-lifted:[content-visibility:visible] [contain-intrinsic-size:auto_16rem]"
    >
      <div
        data-grip
        className={cn(
          "relative grid aspect-square place-items-center rounded-control border border-transparent bg-brand-tint transition-colors duration-120 select-none group-hover/card:border-brand-line group-data-lifted/card:border-brand-line group-data-lifted/card:bg-brand-soft [-webkit-touch-callout:none]",
          ready ? "cursor-grab group-data-lifted/card:cursor-grabbing" : "cursor-default",
        )}
      >
        {ready ? (
          <button
            type="button"
            aria-label={`${label}. Open large`}
            aria-keyshortcuts="Alt+ArrowLeft Alt+ArrowRight"
            onClick={(event) => onOpen(id, event.currentTarget)}
            onKeyDown={(event) => {
              const by = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
              if (!event.altKey || !by || (by < 0 ? !place : last)) return;
              event.preventDefault();
              onMove(place, by);
            }}
            className="absolute inset-0 cursor-[inherit] rounded-control p-3"
          >
            <PagePicture document={ready} index={index} turn={turn} sheets={pages > 1} />
          </button>
        ) : source.state === "opening" ? (
          <LoaderCircle aria-label="Opening" className="size-6 animate-spin text-brand-line motion-reduce:animate-none" />
        ) : (
          <Unlock source={source} onUnlock={onUnlock} />
        )}
        <span className="pointer-events-none absolute top-2 left-2 grid h-6 min-w-6 place-items-center rounded-chip bg-charcoal px-1.5 text-xs font-semibold text-white tabular-nums [[data-small]_&]:top-1.5 [[data-small]_&]:left-1.5 [[data-small]_&]:h-5 [[data-small]_&]:min-w-5 [[data-small]_&]:px-1">{place + 1}</span>
      </div>
      <p title={title} className={cn("mt-2 truncate leading-5 font-medium group-data-lifted/card:invisible", small && "text-sm")}>
        {title}
      </p>
      <div className="group-data-lifted/card:invisible">{children}</div>
      <div
        className={cn(
          "-mx-1 mt-1 flex group-data-lifted/card:invisible",
          // With a mouse, the many small cards show their buttons only when it is over them.
          small &&
            "pointer-fine:absolute pointer-fine:inset-x-0 pointer-fine:top-[calc(100cqw-2.625rem)] pointer-fine:m-1.5 pointer-fine:rounded-chip pointer-fine:border pointer-fine:border-brand-line pointer-fine:bg-card pointer-fine:opacity-0 pointer-fine:transition-opacity pointer-fine:duration-120 pointer-fine:group-hover/card:opacity-100 pointer-fine:group-has-focus-visible/card:opacity-100",
        )}
      >
        <button type="button" title="Move forward" aria-label={`Move ${label} forward`} disabled={!place} onClick={() => onMove(place, -1)} className={tool}>
          <ArrowLeft aria-hidden strokeWidth={1.75} />
        </button>
        <button type="button" title="Move back" aria-label={`Move ${label} back`} disabled={last} onClick={() => onMove(place, 1)} className={tool}>
          <ArrowRight aria-hidden strokeWidth={1.75} />
        </button>
        <button type="button" title="Turn" aria-label={`Turn ${label}`} disabled={!ready} onClick={() => onTurn(id)} className={tool}>
          <RotateCw aria-hidden strokeWidth={1.75} />
        </button>
        <button type="button" title="Remove" aria-label={`Remove ${label}`} onClick={() => onRemove(id)} className={cn(tool, "hover:bg-error-soft hover:text-error")}>
          <X aria-hidden strokeWidth={1.75} />
        </button>
      </div>
    </li>
  );
});

function Unlock({ source, onUnlock }: { source: PdfSource; onUnlock: CardProps["onUnlock"] }) {
  const wrong = source.state === "wrong-password";
  return (
    <form
      className="w-full px-3 pt-7 text-sm"
      onSubmit={(event) => {
        event.preventDefault();
        const password = String(new FormData(event.currentTarget).get("password") ?? "");
        if (password) onUnlock(source.id, password);
      }}
    >
      <label className="block">
        <span className={cn("mb-1.5 block truncate leading-4.5 font-medium", wrong && "text-error")}>{wrong ? "Wrong, try again" : "Needs a password"}</span>
        <input
          name="password"
          type="password"
          autoComplete="off"
          // Some password managers ask to save it otherwise.
          data-1p-ignore
          data-lpignore="true"
          aria-invalid={wrong || undefined}
          placeholder="Password"
          className="field h-9 w-full rounded-chip border border-input bg-background px-3 placeholder:text-tertiary"
        />
      </label>
      <button type="submit" className="mt-1.5 h-9 w-full rounded-chip bg-primary font-medium text-primary-foreground transition-colors duration-120 hover:bg-brand-deep">
        Unlock
      </button>
    </form>
  );
}

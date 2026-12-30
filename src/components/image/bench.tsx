"use client";

import { useState } from "react";
import { CircleAlert, Download, LoaderCircle, Lock, Plus, X } from "lucide-react";

import type { Intake } from "@/components/image/drop-area";
import { Problem } from "@/components/image/drop-area";
import { errorText, type PictureItem } from "@/components/image/picture-store";
import { saveAll, type Pictures } from "@/components/image/use-pictures";
import { Button } from "@/components/ui/button";
import { formatBytes } from "@/lib/format";
import { cn } from "@/lib/utils";

interface BenchProps {
  pictures: Pictures;
  intake: Intake;
  /** The large view of the chosen picture. */
  stage: React.ReactNode;
  /** Rows under the stage. */
  list?: React.ReactNode;
  settings: React.ReactNode;
  /** What was gained, shown above the download button. */
  summary?: React.ReactNode;
  nameOf: (item: PictureItem) => string;
  zipName: string;
  multiple?: boolean;
}

/**
 * The work area once there are pictures: the picture on the left, settings and the
 * download on the right. The download stays in sight at the bottom of the screen.
 */
export function Bench({ pictures, intake, stage, list, settings, summary, nameOf, zipName, multiple = true }: BenchProps) {
  const { items, current, clear, remove } = pictures;
  const ready = items.filter((item) => item.state === "done").length;
  const working = items.some((item) => item.state === "working");
  const [packing, setPacking] = useState(false);

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_23.75rem] xl:gap-6">
      <div>
        <div className={cn("overflow-hidden rounded-panel border border-input bg-card", intake.dragging && "border-brand-line outline-2 outline-brand-line")}>
          {/* With a list, every picture has its name and its cross there. */}
          {current && !list && (
            <div className="flex h-13 items-center gap-3 pr-1.5 pl-4 md:pl-5">
              <p title={current.file.name} className="min-w-0 truncate text-sm font-medium">
                {current.file.name}
              </p>
              <p className="shrink-0 text-sm text-tertiary tabular-nums">{formatBytes(current.file.size)}</p>
              <button
                type="button"
                aria-label={`Remove ${current.file.name}`}
                title="Remove this picture"
                onClick={() => remove(current.id)}
                className="ml-auto grid size-10 shrink-0 place-items-center rounded-control text-muted-foreground transition-colors duration-120 hover:text-foreground"
              >
                <X aria-hidden className="size-5" strokeWidth={1.75} />
              </button>
            </div>
          )}
          <div className="relative">
            {stage}
            {current?.state === "failed" && (
              <div className="absolute inset-0 z-10 grid place-items-center bg-background/60 p-6">
                <div role="alert" className="max-w-84 rounded-panel bg-card p-6 text-center shadow-[0_4px_24px_rgb(0_43_42/0.22)]">
                  <CircleAlert aria-hidden className="mx-auto size-7 text-error" strokeWidth={1.75} />
                  <p className="mt-3 font-medium">{errorText[current.error ?? "crashed"]}</p>
                  <Button variant="outline" className="mt-4" onClick={() => remove(current.id)}>
                    Remove this picture
                  </Button>
                </div>
              </div>
            )}
          </div>
          {list}
        </div>
        <Problem intake={intake} className="mt-3" />
      </div>

      <div className="lg:sticky lg:top-6">
        <div className="rounded-panel border border-input bg-card p-5">
          <div>{settings}</div>
          {summary && <div className="mt-5 border-t pt-5">{summary}</div>}
          <div className="sticky bottom-0 z-20 -mx-5 mt-5 -mb-5 flex gap-2 rounded-b-panel border-t bg-card px-5 py-3 lg:py-4">
            <Button
              className="h-12 flex-1 px-3"
              disabled={!ready || working || packing}
              onClick={async () => {
                setPacking(true);
                await saveAll(items, nameOf, zipName).finally(() => setPacking(false));
              }}
            >
              {working || packing ? <LoaderCircle className="animate-spin" /> : <Download />}
              {working ? (items.length > 1 ? `${ready} of ${items.length} done` : "Working") : ready > 1 ? `Download all ${ready}` : "Download"}
            </Button>
            {multiple && (
              <Button variant="outline" className="h-12 px-3.5" onClick={intake.browse}>
                <Plus />
                Add more
              </Button>
            )}
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between gap-4 text-sm text-muted-foreground">
          <p className="flex items-center gap-2">
            <Lock aria-hidden className="size-4 shrink-0 text-brand-text" strokeWidth={1.75} />
            Your {multiple ? "pictures stay" : "picture stays"} on this device.
          </p>
          <button type="button" onClick={clear} className="min-h-9 shrink-0 rounded-chip font-medium text-brand-text hover:underline">
            Start over
          </button>
        </div>
      </div>
      {intake.field}
    </div>
  );
}

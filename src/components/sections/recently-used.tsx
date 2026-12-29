"use client";

import Link from "next/link";
import { useId, useRef, useState } from "react";
import { ChevronRight, Trash2 } from "lucide-react";

import { IconTile } from "@/components/tools/icon-tile";
import { ToolLink } from "@/components/tools/tool-link";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { clearRecentTools, openedLabel, setRememberTools, useRecentTools } from "@/lib/recent-tools";
import { getTool, toolHref } from "@/lib/tools";

const SHOWN = 4;

export function RecentlyUsed() {
  const { ready, remember, items } = useRecentTools();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const switchId = useId();
  /** After a press the section stays, so that nothing vanishes under the pointer. */
  const [used, setUsed] = useState(false);

  const entries = items
    .flatMap(({ id, openedAt }) => {
      const tool = getTool(id);
      return tool ? [{ tool, openedAt }] : [];
    })
    .slice(0, SHOWN);

  // First-time visitors have nothing to pick up, so there is nothing to show.
  if (!ready || (remember && !entries.length && !used)) return null;

  return (
    <section aria-labelledby="recent-title" className="pt-(--layout-section)">
      <div className="shell flex flex-col gap-8 lg:flex-row lg:justify-between lg:gap-16">
        <div className="lg:w-80 lg:shrink-0 xl:w-95">
          <h2 id="recent-title" ref={headingRef} tabIndex={-1} className="section-title outline-none">
            Recently used
          </h2>
          <p className="mt-4 max-w-150 text-muted-foreground lg:mt-6">
            Pick up where you left off. This list is saved only in this browser and is never sent to us.
          </p>
          <div className="mt-4 flex min-h-11 items-center justify-between gap-6 md:justify-start lg:mt-6">
            <label htmlFor={switchId} className="flex min-h-11 cursor-pointer items-center gap-3 text-sm font-medium">
              <Switch
                id={switchId}
                checked={remember}
                onCheckedChange={(on) => {
                  setUsed(true);
                  setRememberTools(on);
                }}
              />
              Remember tools I open
            </label>
            {entries.length > 0 && <ClearList onClear={() => setUsed(true)} onCleared={() => headingRef.current?.focus()} />}
          </div>
        </div>

        <div className="min-h-42 min-w-0 flex-1">
          {entries.length ? (
            <ul className="grid gap-3 md:grid-cols-2 md:gap-4">
              {entries.map(({ tool, openedAt }) => (
                <li key={toolHref(tool)}>
                  <ToolLink
                    tool={tool}
                    className="group flex h-19 items-center gap-4 rounded-panel border px-4 transition-colors duration-120 hover:border-brand-line hover:bg-accent"
                  >
                    <IconTile name={tool.icon} tone={tool.output.family} size="sm" quiet={tool.status !== "live"} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium group-hover:text-brand-text">{tool.name}</span>
                      <span className="block text-sm text-tertiary">{openedLabel(openedAt)}</span>
                    </span>
                    <ChevronRight aria-hidden className="size-4.5 shrink-0 text-tertiary" strokeWidth={1.75} />
                  </ToolLink>
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex min-h-42 flex-col items-start justify-center rounded-panel bg-subtle px-5 py-6 md:px-8">
              <p className="text-h4 font-semibold">{remember ? "No recent tools yet" : "Recent tools are turned off"}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {remember
                  ? "Tools you open will be listed here, in this browser only."
                  : "Nothing is being saved. Turn the switch on to keep a list here."}
              </p>
              {remember && (
                <Button asChild variant="outline" size="sm" className="mt-4">
                  <Link href="/tools/">Browse all tools</Link>
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function ClearList({ onClear, onCleared }: { onClear: () => void; onCleared: () => void }) {
  const [open, setOpen] = useState(false);
  const cleared = useRef(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm">
          <Trash2 strokeWidth={1.75} />
          Clear list
        </Button>
      </DialogTrigger>
      <DialogContent
        role="alertdialog"
        onCloseAutoFocus={(event) => {
          // The "Clear list" button is gone after clearing, so focus moves to the heading.
          if (!cleared.current) return;
          event.preventDefault();
          onCleared();
        }}
      >
        <DialogTitle>Clear your recent tools?</DialogTitle>
        <DialogDescription className="mt-2">This removes the list from this browser. It cannot be undone.</DialogDescription>
        <div className="mt-6 flex justify-end gap-3">
          <DialogClose asChild>
            <Button variant="outline">Keep list</Button>
          </DialogClose>
          <Button
            onClick={() => {
              cleared.current = true;
              setOpen(false);
              onClear();
              clearRecentTools();
            }}
          >
            Clear list
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

"use client";

import { Check, Globe, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { languages } from "@/data/languages";
import { cn } from "@/lib/utils";

/** The language of the page. It follows `<html lang>` once there is more than one. */
const current = "en";
const currentName = languages.find(({ code }) => code === current)?.name;

/** Shows the language of the site and a list of all that are planned. Only the ready ones can be chosen. */
export function LanguagePicker({ className }: { className?: string }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          className={cn("inline-flex min-h-11 items-center gap-2 rounded-control px-3 font-medium transition-colors duration-120 hover:bg-muted", className)}
        >
          <Globe aria-hidden className="size-5" strokeWidth={1.5} />
          <span className="sr-only">Language: </span>
          {currentName}
        </button>
      </DialogTrigger>
      <DialogContent className="flex max-h-[calc(100dvh-2.5rem)] flex-col p-0">
        <DialogClose asChild>
          <Button variant="ghost" size="icon" aria-label="Close" className="absolute top-2 right-2 z-10 text-foreground">
            <X strokeWidth={1.75} />
          </Button>
        </DialogClose>
        <div className="overflow-y-auto overscroll-contain px-6 pt-11 pb-9 sm:px-14">
          <DialogTitle className="text-center text-h3 font-semibold">Select Language</DialogTitle>
          <DialogDescription className="mt-1.5 text-center text-sm leading-5.5">The site is in English for now. The others are coming soon.</DialogDescription>
          <ul className="mt-6 grid grid-cols-2 gap-x-4">
            {languages.map(({ code, name, ready }) => {
              const chosen = code === current;
              return (
                <li key={code} className="border-b">
                  {ready ? (
                    <DialogClose
                      aria-current={chosen || undefined}
                      className={cn("flex min-h-11 w-full items-center justify-between gap-2 rounded-chip px-1.5 text-left hover:text-brand-text", chosen && "font-semibold")}
                    >
                      <span lang={code}>{name}</span>
                      {chosen && <Check aria-hidden className="size-5" strokeWidth={2} />}
                    </DialogClose>
                  ) : (
                    <span className="flex min-h-11 items-center px-1.5 text-tertiary">
                      <bdi lang={code}>{name}</bdi>
                      <span className="sr-only">, coming soon</span>
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </DialogContent>
    </Dialog>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ImagePlus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { fileExtension } from "@/lib/search";
import { cn } from "@/lib/utils";

/** Endings that the engine or the browser can open. */
export const PICTURE_TYPES = ["jpg", "jpeg", "png", "webp", "heic", "heif", "avif"];

/** What a file is, by its name. A pasted picture can come without one, and then its type tells. */
const kinds: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/heic": "heic", "image/heif": "heif", "image/avif": "avif" };
const kindOf = (file: File) => fileExtension(file.name) || (kinds[file.type] ?? "");

interface Refusal {
  text: string;
  /** A tool that does take the file. */
  link?: { href: string; name: string };
}

interface IntakeOptions {
  /** Endings of the files that are taken. All pictures when it is left out. */
  types?: readonly string[];
  multiple?: boolean;
  /** What to say about files that do not fit. `kind` is their ending, if they all have the same. */
  refuse?: (files: readonly File[], kind?: string) => Refusal;
  onFiles: (files: File[]) => void;
}

const named = (files: readonly File[]) => (files.length === 1 ? `“${files[0].name}”` : `${files.length} files`);
const refuseOthers = (files: readonly File[]): Refusal => ({ text: `${named(files)} cannot be used here. Choose JPG, PNG, WebP, HEIC or AVIF pictures.` });

/**
 * All the ways to bring pictures in: the file dialog, dropping them anywhere on the
 * page, and pasting. Returns what a drop area and an "add more" button need.
 */
export function useIntake({ types = PICTURE_TYPES, multiple = true, refuse = refuseOthers, onFiles }: IntakeOptions) {
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [problem, setProblem] = useState<Refusal>();
  const latest = useRef<(files: File[]) => void>(() => {});

  useEffect(() => {
    latest.current = (files) => {
      const good = files.filter((file) => types.includes(kindOf(file)));
      const bad = files.filter((file) => !good.includes(file));
      const kind = bad.length && bad.every((file) => kindOf(file) === kindOf(bad[0])) ? kindOf(bad[0]) : undefined;
      setProblem(bad.length ? refuse(bad, kind) : undefined);
      if (good.length) onFiles(multiple ? good : good.slice(0, 1));
    };
  });

  useEffect(() => {
    let depth = 0;
    const hasFiles = (event: DragEvent) => event.dataTransfer?.types.includes("Files");
    const enter = (event: DragEvent) => {
      if (hasFiles(event) && ++depth === 1) setDragging(true);
    };
    const leave = (event: DragEvent) => {
      if (hasFiles(event) && --depth <= 0) {
        depth = 0;
        setDragging(false);
      }
    };
    const over = (event: DragEvent) => {
      if (hasFiles(event)) event.preventDefault();
    };
    const drop = (event: DragEvent) => {
      depth = 0;
      setDragging(false);
      if (!event.dataTransfer?.files.length) return;
      event.preventDefault();
      latest.current([...event.dataTransfer.files]);
    };
    const paste = (event: ClipboardEvent) => {
      const files = [...(event.clipboardData?.files ?? [])].filter((file) => file.type.startsWith("image/"));
      if (!files.length) return;
      event.preventDefault();
      latest.current(files);
    };
    window.addEventListener("dragenter", enter);
    window.addEventListener("dragleave", leave);
    window.addEventListener("dragover", over);
    window.addEventListener("drop", drop);
    window.addEventListener("paste", paste);
    return () => {
      window.removeEventListener("dragenter", enter);
      window.removeEventListener("dragleave", leave);
      window.removeEventListener("dragover", over);
      window.removeEventListener("drop", drop);
      window.removeEventListener("paste", paste);
    };
  }, []);

  const field = (
    <input
      ref={input}
      type="file"
      hidden
      multiple={multiple}
      accept={types.map((type) => `.${type}`).join(",")}
      onChange={(event) => {
        latest.current([...(event.target.files ?? [])]);
        event.target.value = "";
      }}
    />
  );
  return { field, dragging, problem, types, browse: () => input.current?.click(), dismiss: () => setProblem(undefined) };
}

export type Intake = ReturnType<typeof useIntake>;

/** The first screen of an image tool: the drop area and the privacy note. */
export function Start({ aside, ...props }: React.ComponentProps<typeof DropArea> & { aside: React.ReactNode }) {
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_20rem] xl:grid-cols-[1fr_23.75rem] xl:gap-12 2xl:gap-16">
      <DropArea {...props} />
      {aside}
    </div>
  );
}

function DropArea({ intake, title, button, hint }: { intake: Intake; title: string; button: string; hint: string }) {
  return (
    <div>
      <div
        // The whole area opens the dialog, and the button inside serves keyboards.
        onClick={intake.browse}
        className={cn(
          "group flex min-h-88 cursor-pointer flex-col items-center justify-center rounded-panel border-2 border-dashed border-brand-line/50 bg-card px-6 py-10 text-center transition-colors duration-120 hover:border-brand-line hover:bg-brand-tint",
          intake.dragging && "border-solid border-brand-line bg-brand-soft",
        )}
      >
        <span
          className={cn(
            "grid size-16 place-items-center rounded-panel bg-brand text-primary-foreground transition-transform duration-200 group-hover:-translate-y-1",
            intake.dragging && "-translate-y-1 bg-amber text-on-amber",
          )}
        >
          <ImagePlus aria-hidden className="size-8" strokeWidth={1.5} />
        </span>
        <p className="mt-5 text-h3 font-semibold">{intake.dragging ? "Let go to add" : title}</p>
        {/* A picture that is copied from a page or the screen is always a PNG. */}
        {intake.types.includes("png") && <p className="mt-1 text-muted-foreground max-md:hidden">Or press Ctrl V to paste a picture.</p>}
        <Button
          type="button"
          className="mt-5"
          onClick={(event) => {
            event.stopPropagation();
            intake.browse();
          }}
        >
          {button}
        </Button>
        <p className="mt-5 text-sm text-muted-foreground">{hint}</p>
      </div>
      <Problem intake={intake} className="mt-3" />
      {intake.field}
    </div>
  );
}

export function Problem({ intake, className }: { intake: Intake; className?: string }) {
  return (
    <p role="alert" className={intake.problem ? cn("rounded-control bg-error-soft px-4 py-3 text-sm text-error", className) : "sr-only"}>
      {intake.problem?.text}
      {intake.problem?.link && (
        <>
          {" "}
          <Link href={intake.problem.link.href} className="inline-flex items-center gap-1 font-semibold whitespace-nowrap underline underline-offset-2">
            Open {intake.problem.link.name}
            <ArrowRight aria-hidden className="size-4" />
          </Link>
        </>
      )}
    </p>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePlus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { fileExtension } from "@/lib/search";
import { cn } from "@/lib/utils";

/** Endings that the engine or the browser can open. */
export const PICTURE_TYPES = ["jpg", "jpeg", "png", "webp", "heic", "heif", "avif"];

interface IntakeOptions {
  types?: readonly string[];
  multiple?: boolean;
  /** Shown when a file is refused, for example "This tool takes PNG pictures." */
  refusal?: string;
  onFiles: (files: File[]) => void;
}

/**
 * All the ways to bring pictures in: the file dialog, dropping them anywhere on the
 * page, and pasting. Returns what a drop area and an "add more" button need.
 */
export function useIntake({ types = PICTURE_TYPES, multiple = true, refusal, onFiles }: IntakeOptions) {
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [problem, setProblem] = useState<string>();
  const latest = useRef<(files: File[]) => void>(() => {});

  useEffect(() => {
    latest.current = (files) => {
      const good = files.filter((file) => types.includes(fileExtension(file.name)) || (!fileExtension(file.name) && file.type.startsWith("image/")));
      const bad = files.filter((file) => !good.includes(file));
      setProblem(
        bad.length ? `${bad.length === 1 ? `“${bad[0].name}”` : `${bad.length} files`} cannot be used here. ${refusal ?? "Choose JPG, PNG, WebP, HEIC or AVIF pictures."}` : undefined,
      );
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
  return { field, dragging, problem, browse: () => input.current?.click(), dismiss: () => setProblem(undefined) };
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
          "group flex min-h-88 cursor-pointer flex-col items-center justify-center rounded-panel border-2 border-dashed border-brand-line/50 bg-brand-tint px-6 py-10 text-center transition-colors duration-120 hover:border-brand-line hover:bg-brand-soft/60",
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
        <p className="mt-1 text-muted-foreground max-md:hidden">Or press Ctrl V to paste a picture.</p>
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
      {intake.problem}
    </p>
  );
}

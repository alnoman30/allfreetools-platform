"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowRight, ClipboardPaste, FolderOpen } from "lucide-react";

import { DropZone } from "@/components/workspace/drop-zone";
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

const noop = () => () => {};
/** Not every browser lets a page read a picture from the clipboard. */
const readsClipboard = () => typeof navigator.clipboard?.read === "function";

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
  /** For the menu of the drop area. Ctrl V works on the whole page as well. */
  async function paste() {
    try {
      for (const item of await navigator.clipboard.read()) {
        const type = item.types.find((name) => name.startsWith("image/"));
        if (!type) continue;
        // A picture that is copied from a page or the screen is always a PNG.
        latest.current([new File([await item.getType(type)], `pasted-picture.${kinds[type] ?? "png"}`, { type })]);
        return;
      }
      setProblem({ text: "There is no picture on your clipboard. Copy one first, then try again." });
    } catch {
      setProblem({ text: "Your browser did not let this page read the clipboard. Press Ctrl V (Cmd V on a Mac) instead." });
    }
  }

  return { field, dragging, problem, types, browse: () => input.current?.click(), paste, dismiss: () => setProblem(undefined) };
}

export type Intake = ReturnType<typeof useIntake>;

const names: Record<string, string> = { jpg: "JPG", jpeg: "JPG", png: "PNG", webp: "WEBP", heic: "HEIC", heif: "HEIC", avif: "AVIF" };

/** The first screen of an image tool: the place where pictures come in. */
export function Start({ intake, button, hint }: { intake: Intake; button: string; hint: string }) {
  const canPaste = useSyncExternalStore(noop, readsClipboard, () => false) && intake.types.includes("png");
  return (
    <div>
      <DropZone
        label={names[intake.types[0]] ?? "FILE"}
        drawing="picture"
        button={button}
        hint={hint}
        dragging={intake.dragging}
        onBrowse={intake.browse}
        others={
          canPaste
            ? [
                { label: "From this device", Icon: FolderOpen, onSelect: intake.browse },
                { label: "Paste a copied picture", Icon: ClipboardPaste, onSelect: intake.paste },
              ]
            : undefined
        }
      />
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

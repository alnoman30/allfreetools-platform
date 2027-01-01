"use client";

import { useEffect, useRef, useState } from "react";

import { closePdf } from "@/lib/pdf/draw";
import { pictureToPdf } from "@/lib/pdf/make";
import { openPdf, PdfTrouble, type PdfDocument } from "@/lib/pdf/reader";

/** The files of a PDF tool, and the pages of them in the order they will have. */

export interface PdfSource {
  id: string;
  name: string;
  /** The PDF itself. For a picture, the PDF that was made of it. */
  data: Blob;
  state: "opening" | "locked" | "wrong-password" | "ready";
  count: number;
  password?: string;
  document?: PdfDocument;
  /** Its author does not want everything to be done with it. */
  limited?: boolean;
  signed?: boolean;
}

export interface Entry {
  id: string;
  source: string;
  /** Counted from 0. Below 0 while the file is not open yet. */
  index: number;
  /** Degrees to the right. */
  turn: number;
}

interface State {
  sources: Readonly<Record<string, PdfSource>>;
  entries: readonly Entry[];
  /** Earlier orders, for the undo button. */
  past: readonly (readonly Entry[])[];
  /** Files that could not be opened. */
  problems: readonly { id: string; name: string; text: string }[];
}

const nothing: State = { sources: {}, entries: [], past: [], problems: [] };
const isPicture = (file: File) => file.type.startsWith("image/") || /\.(jpe?g|png|webp)$/i.test(file.name);

let last = 0;
export const newId = () => `p${++last}`;

const reasons = {
  broken: "could not be read. It may be damaged, or it is not a real PDF.",
  form: "is a form made with Adobe LiveCycle. It has no normal pages, so it cannot be merged. Print it to PDF in Adobe Reader first, and add that file.",
  empty: "is empty.",
  picture: "could not be read as a picture.",
};

export function usePdfFiles() {
  const [state, setState] = useState<State>(nothing);
  const open = useRef(new Set<PdfDocument>());

  useEffect(() => {
    const all = open.current;
    return () => all.forEach(closePdf);
  }, []);

  const change = (id: string, part: Partial<PdfSource>) =>
    setState((now) => (now.sources[id] ? { ...now, sources: { ...now.sources, [id]: { ...now.sources[id], ...part } } } : now));

  const fail = (id: string, name: string, reason: keyof typeof reasons) =>
    setState((now) =>
      now.sources[id]
        ? {
            ...now,
            entries: now.entries.filter((entry) => entry.source !== id),
            past: now.past.map((entries) => entries.filter((entry) => entry.source !== id)),
            problems: [...now.problems, { id, name, text: reasons[reason] }],
          }
        : now,
    );

  async function read(id: string, name: string, data: Blob, password?: string) {
    try {
      const document = await openPdf(data, { password });
      open.current.add(document);
      const limited = Boolean(await document.getPermissions());
      const count = document.numPages;
      const entries = Array.from({ length: count }, (_, index): Entry => ({ id: newId(), source: id, index, turn: 0 }));
      const fill = (list: readonly Entry[]) => list.flatMap((entry) => (entry.source === id && entry.index < 0 ? entries : [entry]));
      setState((now) =>
        now.sources[id]
          ? { ...now, sources: { ...now.sources, [id]: { ...now.sources[id], state: "ready", document, count, password, limited } }, entries: fill(now.entries), past: now.past.map(fill) }
          : now,
      );
      // Whether it is signed is only for a note, so nobody waits for it.
      const fields = await document.getFieldObjects().catch(() => null);
      const signed = Object.values((fields ?? {}) as Record<string, { type?: string }[]>).some((list) => list.some(({ type }) => type === "signature"));
      if (signed) change(id, { signed });
    } catch (error) {
      const trouble = error instanceof PdfTrouble ? error.trouble : "broken";
      if (trouble === "password") change(id, { state: "locked" });
      else if (trouble === "wrong-password") change(id, { state: "wrong-password" });
      else fail(id, name, trouble);
    }
  }

  function add(files: readonly File[]) {
    const fresh = files.map((file) => ({ id: newId(), file }));
    setState((now) => ({
      ...now,
      problems: [],
      sources: { ...now.sources, ...Object.fromEntries(fresh.map(({ id, file }) => [id, { id, name: file.name, data: file, state: "opening", count: 0 } satisfies PdfSource])) },
      entries: [...now.entries, ...fresh.map(({ id }) => ({ id: newId(), source: id, index: -1, turn: 0 }))],
      // Undo goes back to how the pages were, not to the time before a file.
      past: [],
    }));
    for (const { id, file } of fresh) {
      if (!file.size) fail(id, file.name, "empty");
      else if (isPicture(file)) {
        pictureToPdf(file).then(
          (bytes) => {
            const data = new Blob([bytes as Uint8Array<ArrayBuffer>], { type: "application/pdf" });
            change(id, { data });
            void read(id, file.name, data);
          },
          () => fail(id, file.name, "picture"),
        );
      } else void read(id, file.name, file);
    }
  }

  return {
    ...state,
    add,
    /** A new order, which can be taken back. */
    arrange: (entries: readonly Entry[]) => setState((now) => ({ ...now, entries, past: [...now.past.slice(-49), now.entries] })),
    undo: () => setState((now) => (now.past.length ? { ...now, entries: now.past.at(-1)!, past: now.past.slice(0, -1) } : now)),
    unlock: (id: string, password: string) => {
      const source = state.sources[id];
      change(id, { state: "opening" });
      void read(id, source.name, source.data, password);
    },
    dismiss: () => setState((now) => ({ ...now, problems: [] })),
    clear: () => {
      open.current.forEach(closePdf);
      open.current.clear();
      setState(nothing);
    },
  };
}

export type PdfFiles = ReturnType<typeof usePdfFiles>;

/** Pages of the same file that follow each other. */
export interface Block {
  /** Of its first page, so a block stays the same when it moves. */
  id: string;
  source: string;
  entries: Entry[];
}

export function blocksOf(entries: readonly Entry[]): Block[] {
  const blocks: Block[] = [];
  for (const entry of entries) {
    const before = blocks.at(-1);
    if (before?.source === entry.source) before.entries.push(entry);
    else blocks.push({ id: entry.id, source: entry.source, entries: [entry] });
  }
  return blocks;
}

/** Takes one out and puts it in front of the one that is at `to` now. */
export function moved<T>(list: readonly T[], from: number, to: number): T[] {
  const rest = list.toSpliced(from, 1);
  return rest.toSpliced(to > from ? to - 1 : to, 0, list[from]);
}

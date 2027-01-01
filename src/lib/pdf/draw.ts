import type { PdfDocument } from "@/lib/pdf/reader";

/** Pictures of pages. Two are drawn at a time, and what was asked for last comes first, because that is what can be seen. */

export interface Drawing {
  url: string;
  width: number;
  height: number;
}

const drawn = new WeakMap<PdfDocument, Map<string, Promise<Drawing>>>();
const waiting: (() => Promise<void>)[] = [];
let busy = 0;

function next() {
  while (busy < 2 && waiting.length) {
    busy++;
    void waiting.pop()!().finally(() => {
      busy--;
      next();
    });
  }
}

/** The longer side gets `side` pixels. */
export function drawPage(document: PdfDocument, index: number, side: number): Promise<Drawing> {
  const own = drawn.get(document) ?? new Map<string, Promise<Drawing>>();
  drawn.set(document, own);
  const key = `${index} ${side}`;
  const ready = own.get(key);
  if (ready) return ready;
  const drawing = new Promise<Drawing>((resolve, reject) => {
    waiting.push(() => draw(document, index, side).then(resolve, reject));
    next();
  });
  own.set(key, drawing);
  drawing.catch(() => own.delete(key));
  return drawing;
}

async function draw(document: PdfDocument, index: number, side: number): Promise<Drawing> {
  const page = await document.getPage(index + 1);
  const natural = page.getViewport({ scale: 1 });
  const viewport = page.getViewport({ scale: side / Math.max(natural.width, natural.height) });
  const canvas = window.document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(viewport.width));
  canvas.height = Math.max(1, Math.round(viewport.height));
  await page.render({ canvas, viewport }).promise;
  page.cleanup();
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve));
  const size = { width: canvas.width, height: canvas.height };
  // Safari keeps the memory of a canvas for a long time otherwise.
  canvas.width = canvas.height = 0;
  if (!blob) throw new Error("The page could not be drawn.");
  return { url: URL.createObjectURL(blob), ...size };
}

/** Gives the memory of a file back. */
export function closePdf(document: PdfDocument) {
  for (const drawing of drawn.get(document)?.values() ?? []) drawing.then(({ url }) => URL.revokeObjectURL(url), () => undefined);
  drawn.delete(document);
  void document.loadingTask.destroy();
}

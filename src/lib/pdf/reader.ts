import type * as Pdfjs from "pdfjs-dist";

/** Opens PDFs with PDF.js, the reader of Firefox. It is only loaded when someone adds a file. */

export type Engine = typeof Pdfjs;
export type PdfDocument = Pdfjs.PDFDocumentProxy;
export type PdfWorker = Pdfjs.PDFWorker;

const PATH = process.env.PDFJS_PATH!;
let engine: Promise<Engine> | undefined;

export function loadEngine(): Promise<Engine> {
  engine ??= (import(/* turbopackIgnore: true */ `${PATH}pdf.min.mjs`) as Promise<Engine>).then(
    (lib) => {
      lib.GlobalWorkerOptions.workerSrc = `${PATH}pdf.worker.min.mjs`;
      return lib;
    },
    (error) => {
      // The next file tries again, for example when the network is back.
      engine = undefined;
      throw error;
    },
  );
  return engine;
}

export type Trouble = "password" | "wrong-password" | "broken" | "form";

/** Why a file cannot be opened. */
export class PdfTrouble extends Error {
  constructor(readonly trouble: Trouble) {
    super(trouble);
  }
}

/** One worker reads all files, so many small ones do not start many threads. */
let shared: PdfWorker | undefined;

/** Above this, the pictures of the pages only read the parts of the file that they need. */
const LARGE = 32 * 1024 * 1024;

export async function openPdf(data: Uint8Array | Blob, { password, worker }: { password?: string; worker?: PdfWorker } = {}): Promise<PdfDocument> {
  const lib = await loadEngine();
  if (!worker && (!shared || shared.destroyed)) shared = new lib.PDFWorker({ name: "pdf" } as never);
  let range: Pdfjs.PDFDataRangeTransport | undefined;
  if (data instanceof Blob && data.size > LARGE) {
    const transport = new lib.PDFDataRangeTransport(data.size, null);
    transport.requestDataRange = (begin, end) => {
      data.slice(begin, end).arrayBuffer().then((part) => transport.onDataRange(begin, new Uint8Array(part)), () => transport.abort());
    };
    range = transport;
  }
  const bytes = range ? undefined : data instanceof Blob ? new Uint8Array(await data.arrayBuffer()) : data;
  const task = lib.getDocument({
    ...(range ? { range, disableAutoFetch: true, disableStream: true } : { data: bytes }),
    password,
    worker: worker ?? shared,
    cMapUrl: `${PATH}cmaps/`,
    cMapPacked: true,
    standardFontDataUrl: `${PATH}standard_fonts/`,
    wasmUrl: `${PATH}wasm/`,
    iccUrl: `${PATH}iccs/`,
    // Only to find out whether a file is nothing but such a form.
    enableXfa: true,
    verbosity: 0,
  });
  try {
    const document = await task.promise;
    // Forms made with Adobe LiveCycle have no real pages, only a program that draws them.
    if (document.isPureXfa) {
      void task.destroy();
      throw new PdfTrouble("form");
    }
    return document;
  } catch (error) {
    if (error instanceof PdfTrouble) throw error;
    const { name, code } = error as { name?: string; code?: number };
    if (name === "PasswordException") throw new PdfTrouble(code === lib.PasswordResponses.INCORRECT_PASSWORD ? "wrong-password" : "password");
    throw new PdfTrouble("broken");
  }
}

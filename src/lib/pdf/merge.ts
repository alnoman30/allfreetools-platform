import { keepLayers } from "@/lib/pdf/layers";
import { emptyPdf, LETTER, type Size } from "@/lib/pdf/make";
import { Bytes, dict, Name, PdfFile, Ref, words, type Dict, type Value } from "@/lib/pdf/objects";
import { loadEngine, openPdf, type PdfDocument } from "@/lib/pdf/reader";

/**
 * Puts pages of several PDFs into one. PDF.js copies them, with their links, forms and
 * bookmarks, and nothing is drawn anew. After that we turn pages, give each file a bookmark
 * and write down who made it.
 */

export interface MergeSource {
  name: string;
  password?: string;
  read: () => Promise<Uint8Array>;
  /** The same file, already open. */
  document: PdfDocument;
}

export type MergePage = { source: number; index: number; /** Degrees to the right. */ turn: number } | { empty: Size };

export interface MergeJob {
  sources: readonly MergeSource[];
  pages: readonly MergePage[];
  /** A bookmark for every file, with its own ones inside of it. */
  bookmarks: boolean;
  title: string;
}

/** Numbers that follow each other as [first, last], to keep the message to the worker short. */
function ranges(sorted: readonly number[]) {
  const out: [number, number][] = [];
  for (const number of sorted) {
    const last = out.at(-1);
    if (last && last[1] === number - 1) last[1] = number;
    else out.push([number, number]);
  }
  return out;
}

export async function mergePdf({ sources, pages, bookmarks, title }: MergeJob, signal?: AbortSignal): Promise<Blob> {
  const lib = await loadEngine();
  // A worker of its own, so it can be stopped, and gives its memory back when it is done.
  const worker = new lib.PDFWorker({ name: "merge" } as never);
  const stop = () => worker.destroy();
  signal?.addEventListener("abort", stop);
  try {
    const host = await openPdf(emptyPdf([LETTER]), { worker });
    signal?.throwIfAborted();

    // For each file its pages in their own order, and where each of them goes.
    const places = new Map<number, { index: number; to: number }[]>();
    const empty: { size: Size; to: number }[] = [];
    pages.forEach((page, to) => {
      if ("empty" in page) empty.push({ size: page.empty, to });
      else places.set(page.source, [...(places.get(page.source) ?? []), { index: page.index, to }]);
    });
    const order = [...places.keys()];
    const parts: Parameters<PdfDocument["extractPages"]>[0] = [];
    for (const source of order) {
      const { read, password } = sources[source];
      const own = places.get(source)!.sort((a, b) => a.index - b.index);
      // PDF.js keeps the password of a file if all pages are from it. In two parts they count as two files.
      const halves = order.length === 1 && !empty.length && password !== undefined && own.length > 1 ? [own.slice(0, 1), own.slice(1)] : [own];
      for (const half of halves) {
        parts.push({ document: await read(), password, includePages: ranges(half.map(({ index }) => index)), pageIndices: half.map(({ to }) => to) } as (typeof parts)[number]);
      }
    }
    if (empty.length) parts.push({ document: emptyPdf(empty.map(({ size }) => size)), pageIndices: empty.map(({ to }) => to) });
    signal?.throwIfAborted();

    const merged = (await host.extractPages(parts)) as Uint8Array<ArrayBuffer> | null;
    signal?.throwIfAborted();
    if (!merged) throw new Error("The files could not be put together.");

    const file = await PdfFile.open(merged);
    await turnPages(file, pages);
    await repairForm(file);
    let opened: Promise<PdfDocument> | undefined;
    const open = () => (opened ??= openPdf(merged.slice(), { worker }));
    await keepLayers(
      file,
      open,
      pages.flatMap((page, to) => ("source" in page ? [{ document: sources[page.source].document, index: page.index, to }] : [])),
    );
    if (bookmarks) await addBookmarks(file, pages, sources, await outlineOwners(await open(), pages));
    describe(file, title);
    const result = new Blob(file.save(), { type: "application/pdf" });

    // Nobody should get a file that does not open, or one with a page too few.
    const check = await openPdf(new Uint8Array(await result.arrayBuffer()), { worker });
    if (check.numPages !== pages.length) throw new Error(`There are ${check.numPages} pages instead of ${pages.length}.`);
    signal?.throwIfAborted();
    return result;
  } finally {
    signal?.removeEventListener("abort", stop);
    worker.destroy();
  }
}

/** The pages in their order, with the place where each is written. */
async function listPages(file: PdfFile): Promise<Ref[]> {
  const root = await file.dict(file.trailer.get("Root"));
  const list: Ref[] = [];
  const walk = async (ref: Ref) => {
    const node = await file.dict(ref);
    const kids = await file.get(node.get("Kids"));
    if (!Array.isArray(kids)) list.push(ref);
    else for (const kid of kids) await walk(kid as Ref);
  };
  await walk(root.get("Pages") as Ref);
  return list;
}

async function turnPages(file: PdfFile, pages: readonly MergePage[]) {
  if (!pages.some((page) => "turn" in page && page.turn % 360)) return;
  const refs = await listPages(file);
  for (const [index, page] of pages.entries()) {
    if (!("turn" in page) || !(page.turn % 360)) continue;
    const own = await file.dict(refs[index]);
    const now = own.get("Rotate");
    file.set(new Map(own).set("Rotate", ((((typeof now === "number" ? now : 0) + page.turn) % 360) + 360) % 360), refs[index]);
  }
}

/**
 * Two forms can both have a field "Name". With the same name, they would fill each other in.
 * In nested fields, PDF.js forgets to say which one they belong to, so that is put back too.
 */
async function repairForm(file: PdfFile) {
  const root = await file.dict(file.trailer.get("Root"));
  if (!root.has("AcroForm")) return;
  const fields = await file.get((await file.dict(root.get("AcroForm"))).get("Fields"));
  if (!Array.isArray(fields)) return;
  const taken = new Set<string>();
  const seen = new Set<number>();
  const visit = async (ref: Value, parent?: Ref) => {
    if (!(ref instanceof Ref) || seen.has(ref.num)) return;
    seen.add(ref.num);
    let field = await file.get(ref);
    if (!(field instanceof Map)) return;
    const name = field.get("T");
    if (!parent && name instanceof Bytes) {
      const wide = name.text.startsWith("\xfe\xff");
      let text = name.text;
      for (let number = 2; taken.has(text); number++) text = name.text + Array.from(`_${number}`, (sign) => (wide ? `\0${sign}` : sign)).join("");
      taken.add(text);
      if (text !== name.text) file.set((field = new Map(field).set("T", new Bytes(text))), ref);
    }
    if (parent && !field.has("Parent")) file.set((field = new Map(field).set("Parent", parent)), ref);
    const kids = await file.get(field.get("Kids"));
    if (Array.isArray(kids)) for (const kid of kids) await visit(kid, ref);
  };
  for (const ref of fields) await visit(ref);
}

/** For each bookmark on the first level, the file it came with. */
async function outlineOwners(document: PdfDocument, pages: readonly MergePage[]): Promise<(number | undefined)[]> {
  type Item = Awaited<ReturnType<PdfDocument["getOutline"]>>[number];
  const pageOf = async (item: Item): Promise<number | undefined> => {
    const target = typeof item.dest === "string" ? await document.getDestination(item.dest).catch(() => null) : item.dest;
    const page = target?.[0];
    if (typeof page === "number") return page;
    if (page) return document.getPageIndex(page).catch(() => undefined);
    for (const child of item.items) {
      const found = await pageOf(child);
      if (found !== undefined) return found;
    }
    return undefined;
  };
  const owners: (number | undefined)[] = [];
  for (const item of (await document.getOutline()) ?? []) {
    const page = pages[(await pageOf(item)) ?? -1];
    // A heading without a page belongs to what stands in front of it.
    owners.push(page && "source" in page ? page.source : owners.at(-1));
  }
  const first = owners.find((owner) => owner !== undefined);
  return owners.map((owner) => owner ?? first);
}

const withoutEnding = (name: string) => name.replace(/\.[a-z0-9]{2,5}$/i, "");

async function addBookmarks(file: PdfFile, pages: readonly MergePage[], sources: readonly MergeSource[], owners: readonly (number | undefined)[]) {
  const refs = await listPages(file);
  const rootRef = file.trailer.get("Root") as Ref;
  const root = await file.dict(rootRef);
  const top = root.get("Outlines") instanceof Ref ? (root.get("Outlines") as Ref) : file.set(new Map());

  // The bookmarks that the files brought with them.
  const own = new Map<number, { ref: Ref; item: Dict }[]>();
  const outline = await file.get(top);
  let next: Value | undefined = outline instanceof Map ? outline.get("First") : undefined;
  for (let index = 0; next instanceof Ref; index++) {
    const item: Dict = await file.dict(next);
    const owner = owners[index] ?? -1;
    own.set(owner, [...(own.get(owner) ?? []), { ref: next, item }]);
    next = item.get("Next");
  }

  // One for each stretch of pages from the same file.
  const stretches: { source: number; page: number }[] = [];
  let before: number | undefined;
  pages.forEach((page, index) => {
    if (!("source" in page)) return;
    if (page.source !== before) stretches.push({ source: page.source, page: index });
    before = page.source;
  });
  const marks = stretches.map(() => file.set(null));
  stretches.forEach(({ source, page }, index) => {
    const inside = own.get(source) ?? [];
    own.delete(source);
    inside.forEach(({ ref, item }, place) => {
      const changed = new Map(item).set("Parent", marks[index]);
      link(changed, "Prev", inside[place - 1]?.ref);
      link(changed, "Next", inside[place + 1]?.ref);
      file.set(changed, ref);
    });
    const open = inside.reduce((sum, { item }) => sum + 1 + Math.max(0, (item.get("Count") as number | undefined) ?? 0), 0);
    file.set(
      dict({
        Title: words(withoutEnding(sources[source].name)),
        Parent: top,
        Prev: marks[index - 1],
        Next: marks[index + 1],
        Dest: [refs[page], new Name("XYZ"), null, null, null],
        First: inside[0]?.ref,
        Last: inside.at(-1)?.ref,
        // Below zero means closed, so a long list begins with the names of the files.
        Count: inside.length ? -open : undefined,
      }),
      marks[index],
    );
  });
  file.set(dict({ Type: new Name("Outlines"), First: marks[0], Last: marks.at(-1), Count: marks.length }), top);
  if (root.get("Outlines") !== top) file.set(new Map(root).set("Outlines", top), rootRef);
}

function link(item: Dict, key: string, ref?: Ref) {
  if (ref) item.set(key, ref);
  else item.delete(key);
}

function describe(file: PdfFile, title: string) {
  const now = new Date();
  const stamp = `D:${now.toISOString().replace(/\D/g, "").slice(0, 14)}Z`;
  const info = dict({ Title: title ? words(title) : undefined, Creator: words("AllFreeTools"), Producer: words("AllFreeTools with PDF.js"), CreationDate: new Bytes(stamp), ModDate: new Bytes(stamp) });
  const ref = file.trailer.get("Info");
  if (ref instanceof Ref) file.set(info, ref);
  else file.trailer.set("Info", file.set(info));
}

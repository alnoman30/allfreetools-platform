import { dict, PdfFile, Ref, words, type Value } from "@/lib/pdf/objects";
import { loadEngine, type PdfDocument } from "@/lib/pdf/reader";

/**
 * Plans, maps and price lists can have layers, and some of them are hidden. PDF.js copies what
 * is on a layer, but not which ones are hidden, so old versions and notes would suddenly show.
 * Here the list is written again.
 */

/** A page in its own file, and the same page in the new one. */
export interface Twin {
  document: PdfDocument;
  index: number;
  to: number;
}

const refOf = (id: string) => {
  const match = /^(\d+)R(\d*)$/.exec(id);
  return match ? new Ref(Number(match[1]), Number(match[2] || 0)) : undefined;
};

/** All layers that a page names, in the order in which it is drawn. */
async function layersOf(document: PdfDocument, index: number, begin: number): Promise<string[]> {
  const page = await document.getPage(index + 1);
  const { fnArray, argsArray } = await page.getOperatorList();
  page.cleanup();
  const ids: string[] = [];
  const collect = (value: unknown) => {
    if (typeof value === "string") {
      if (refOf(value)) ids.push(value);
    } else if (Array.isArray(value)) value.forEach(collect);
    else if (value && typeof value === "object") Object.values(value).forEach(collect);
  };
  fnArray.forEach((name, at) => {
    if (name === begin && (argsArray[at] as unknown[])[0] === "OC") collect((argsArray[at] as unknown[])[1]);
  });
  return ids;
}

export async function keepLayers(file: PdfFile, merged: () => Promise<PdfDocument>, twins: readonly Twin[]) {
  const { OPS } = await loadEngine();
  const groups = new Map<number, { ref: Ref; hidden: boolean }>();
  for (const document of new Set(twins.map((twin) => twin.document))) {
    // Some layers only show on paper or only on the screen. That is written on the layer itself and stays there.
    const config = await document.getOptionalContentConfig({ intent: "any" });
    const own = new Map([...config].map(([id, group]) => [id as string, !(group as { visible: boolean }).visible]));
    // When everything is shown, there is nothing to hide, and the search below can be saved.
    if (![...own.values()].includes(true)) continue;
    const left = new Set(own.keys());
    for (const twin of twins) {
      if (twin.document !== document || !left.size) continue;
      const before = await layersOf(document, twin.index, OPS.beginMarkedContentProps);
      if (!before.length) continue;
      const after = await layersOf(await merged(), twin.to, OPS.beginMarkedContentProps);
      // The same page is drawn in the same way, so the layers stand in the same order.
      if (after.length !== before.length) continue;
      before.forEach((id, place) => {
        const ref = refOf(after[place])!;
        if (own.has(id)) groups.set(ref.num, { ref, hidden: own.get(id)! });
        left.delete(id);
      });
    }
  }
  if (!groups.size) return;
  const all: Value[] = [...groups.values()].map(({ ref }) => ref);
  const hidden: Value[] = [...groups.values()].filter((group) => group.hidden).map(({ ref }) => ref);
  const root = file.trailer.get("Root") as Ref;
  file.set(new Map(await file.dict(root)).set("OCProperties", dict({ OCGs: all, D: dict({ Name: words("Default"), Order: all, OFF: hidden }) })), root);
}

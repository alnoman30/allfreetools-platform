"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";

import { PictureStore, type Choices, type MakeJob, type PictureItem, type Preparation } from "@/components/image/picture-store";
import { warmUp } from "@/lib/image/pool";
import { uniqueNames, zip } from "@/lib/image/zip";

const none: readonly PictureItem[] = [];

/**
 * The pictures of a tool, remade whenever `makeJob` changes. Keep it in `useCallback`,
 * and `preparation` in `useMemo`.
 */
export function usePictures(makeJob: MakeJob, wait?: number, preparation?: Preparation) {
  const [store] = useState(() => new PictureStore());
  const items = useSyncExternalStore(store.subscribe, store.get, () => none);
  const [chosen, setChosen] = useState<number>();

  useEffect(() => store.configure(makeJob, wait, preparation), [store, makeJob, wait, preparation]);
  useEffect(() => {
    // Get the engine while people are still choosing their pictures.
    const timer = setTimeout(warmUp, 300);
    return () => {
      clearTimeout(timer);
      store.clear();
    };
  }, [store]);

  const current = items.find((item) => item.id === chosen) ?? items[0];
  const add = useCallback((files: readonly File[], choices?: Choices) => store.add(files, choices), [store]);
  const remove = useCallback((id: number) => store.remove(id), [store]);
  const clear = useCallback(() => store.clear(), [store]);
  const adjust = useCallback((choices: Choices, id?: number) => store.adjust(choices, id), [store]);

  return { items, current, choose: setChosen, add, remove, clear, adjust, raw: store.raw, refresh: store.refresh };
}

export type Pictures = ReturnType<typeof usePictures>;

export function save(blob: Blob, name: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
}

/** One file as it is, several as a ZIP. */
export async function saveAll(items: readonly PictureItem[], nameOf: (item: PictureItem) => string, zipName: string) {
  const done = items.filter((item) => item.result);
  if (done.length === 1) return save(done[0].result!.blob, nameOf(done[0]));
  const names = uniqueNames(done.map(nameOf));
  save(await zip(done.map((item, index) => ({ name: names[index], blob: item.result!.blob }))), zipName);
}

const endings = { jpeg: "jpg", png: "png", webp: "webp" } as const;

/** "holiday.heic" and "-small" become "holiday-small.jpg". */
export function resultName(item: PictureItem, suffix = "") {
  const dot = item.file.name.lastIndexOf(".");
  const base = dot > 0 ? item.file.name.slice(0, dot) : item.file.name;
  return `${base}${suffix}.${item.result ? endings[item.result.format] : "jpg"}`;
}

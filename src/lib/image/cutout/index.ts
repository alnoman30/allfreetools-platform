import { download } from "../download";
import { limits, PictureFailure, runTask } from "../pool";
import type { Raw, ReadResult } from "../types";
import type { CutoutReply, CutoutRequest } from "./worker";

/** Takes the background out of a picture. One picture at a time, since each one uses the whole device. */

/** In parts, because some hosts refuse files above 25 MB. Rename the folder when the model changes. */
const MODEL = { urls: [0, 1, 2].map((part) => `/models/cutout-1/${part}.bin`), size: 46_537_970 };

export type CutoutStep = { step: "download"; share: number } | { step: "start" } | { step: "find" };

interface Finder {
  worker: Worker;
  find: (planes: Float32Array<ArrayBuffer>) => Promise<Float32Array<ArrayBuffer>>;
}

let model: Promise<Uint8Array<ArrayBuffer>> | undefined;
let share = 0;
const watching = new Set<(share: number) => void>();
let finder: Promise<Finder> | undefined;
let turn: Promise<unknown> = Promise.resolve();
let idle: ReturnType<typeof setTimeout> | undefined;

function getModel() {
  model ??= download(MODEL.urls, MODEL.size, (now) => {
    share = now;
    watching.forEach((watch) => watch(now));
  });
  model.catch(() => (model = undefined));
  return model;
}

function start(bytes: Uint8Array<ArrayBuffer>): Promise<Finder> {
  const worker = new Worker(new URL("./worker.ts", import.meta.url), { type: "module" });
  const { cores } = limits();
  worker.postMessage({ start: [bytes], threads: crossOriginIsolated ? Math.min(8, Math.max(1, cores > 2 ? cores - 1 : cores)) : 1 } satisfies CutoutRequest);
  let lastId = 0;
  const waiting = new Map<number, { resolve: (mask: Float32Array<ArrayBuffer>) => void; reject: (error: Error) => void }>();

  return new Promise((resolve, reject) => {
    const fail = (reason: unknown) => {
      console.error("Background remover:", reason);
      worker.terminate();
      finder = undefined;
      // Running out of memory is by far the most common reason.
      const error = new PictureFailure("too-large");
      reject(error);
      waiting.forEach((it) => it.reject(error));
      waiting.clear();
    };
    worker.onerror = (event) => fail(event.message);
    worker.onmessage = ({ data }: MessageEvent<CutoutReply>) => {
      if ("ready" in data) {
        resolve({
          worker,
          find: (planes) =>
            new Promise((done, failed) => {
              waiting.set(++lastId, { resolve: done, reject: failed });
              worker.postMessage({ id: lastId, planes } satisfies CutoutRequest, [planes.buffer]);
            }),
        });
      } else if ("failed" in data) fail(data.failed);
      else if ("error" in data) fail(data.error);
      else {
        waiting.get(data.id)?.resolve(data.mask);
        waiting.delete(data.id);
      }
    };
  });
}

export async function removeBackground(file: File, previewSide: number | undefined, report: (step: CutoutStep) => void, seen: (read: ReadResult) => void, signal: AbortSignal): Promise<Raw> {
  // Get the network while the picture is being opened.
  const watch = (now: number) => report({ step: "download", share: now });
  watching.add(watch);
  if (share < 1) watch(share);
  try {
    const [bytes, read] = await Promise.all([
      getModel(),
      runTask({ kind: "read", file, previewSide, planes: true }, signal).then((result) => {
        seen(result);
        return result;
      }),
    ]);
    watching.delete(watch);
    const before = turn;
    const mine = (async () => {
      await before.catch(() => {});
      signal.throwIfAborted();
      clearTimeout(idle);
      if (!finder) report({ step: "start" });
      finder ??= start(bytes);
      const { find } = await finder;
      report({ step: "find" });
      return find(read.planes!);
    })();
    turn = mine;
    const mask = await mine;
    // The network takes several hundred megabytes, so let it go when nobody needs it.
    clearTimeout(idle);
    idle = setTimeout(() => {
      void finder?.then(({ worker }) => worker.terminate());
      finder = undefined;
    }, 60_000);
    signal.throwIfAborted();
    return await runTask({ kind: "cut", file: read.raw, mask }, signal);
  } finally {
    watching.delete(watch);
  }
}

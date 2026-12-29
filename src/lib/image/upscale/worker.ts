/// <reference lib="webworker" />
import { initSync, Upscaler } from "./engine";

/** Enlarges one part of a picture at a time. See index.ts. */

declare const self: DedicatedWorkerGlobalScope;

export type UpscaleRequest =
  | { start: WebAssembly.Module; weights: Uint8Array }
  | { id: number; part: Uint8Array<ArrayBuffer>; width: number; height: number; scale: 2 | 4 };
export type UpscaleReply = { id: number; pixels: Uint8Array<ArrayBuffer> };

let network: Upscaler;

self.onmessage = ({ data }: MessageEvent<UpscaleRequest>) => {
  if ("start" in data) {
    initSync({ module: data.start });
    network = new Upscaler(data.weights);
    return;
  }
  const pixels = network.run(data.part, data.width, data.height, data.scale) as Uint8Array<ArrayBuffer>;
  self.postMessage({ id: data.id, pixels } satisfies UpscaleReply, [pixels.buffer]);
};

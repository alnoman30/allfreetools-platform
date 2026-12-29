import { download } from "../download";
import { limits, PictureFailure } from "../pool";
import type { Raw } from "../types";
import type { UpscaleReply, UpscaleRequest } from "./worker";

/**
 * Enlarges a picture with a small neural network, written in Rust (engine/upscale).
 * The picture is cut into parts, and every processor core works on its own part.
 */

const WEIGHTS = { url: "/models/upscale-1.bin", size: 2_426_592 };

/** Pixels that every part shows of its neighbors, as in engine/upscale/src/lib.rs. */
const EDGE = 12;

interface Part {
  id: number;
  scale: 2 | 4;
  pixels: Uint8Array<ArrayBuffer>;
  width: number;
  height: number;
  done: (pixels: Uint8Array) => void;
  failed: (error: Error) => void;
}

interface Member {
  worker: Worker;
  busy?: Part;
}

let loading: Promise<{ module: WebAssembly.Module; weights: Uint8Array }> | undefined;
const members: Member[] = [];
const queue: Part[] = [];
let lastId = 0;
let idle: ReturnType<typeof setTimeout> | undefined;

function load() {
  loading ??= (async () => {
    const [weights, fast] = await Promise.all([download([WEIGHTS.url], WEIGHTS.size), download([String(new URL("./fast/engine_bg.wasm", import.meta.url))], 1)]);
    // Safari cannot run the faster version yet.
    const engine = WebAssembly.validate(fast) ? fast : await download([String(new URL("./engine_bg.wasm", import.meta.url))], 1);
    return { module: await WebAssembly.compile(engine), weights };
  })();
  loading.catch(() => (loading = undefined));
  return loading;
}

function crew() {
  const { cores, small } = limits();
  return Math.min(small ? 4 : 8, cores > 2 ? cores - 1 : cores);
}

function dismiss(member: Member) {
  member.worker.terminate();
  const at = members.indexOf(member);
  if (at >= 0) members.splice(at, 1);
}

async function next() {
  clearTimeout(idle);
  const { module, weights } = await load();
  while (queue.length) {
    let member = members.find((it) => !it.busy);
    if (!member) {
      if (members.length >= crew()) return;
      const hired: Member = (member = { worker: new Worker(new URL("./worker.ts", import.meta.url), { type: "module" }) });
      hired.worker.postMessage({ start: module, weights } satisfies UpscaleRequest);
      hired.worker.onmessage = ({ data }: MessageEvent<UpscaleReply>) => {
        const part = hired.busy;
        hired.busy = undefined;
        part?.done(data.pixels);
        void next();
      };
      hired.worker.onerror = (event) => {
        console.error("Upscaler:", event.message);
        dismiss(hired);
        hired.busy?.failed(new PictureFailure("too-large"));
        void next();
      };
      members.push(hired);
    }
    const part = queue.shift()!;
    member.busy = part;
    member.worker.postMessage({ id: part.id, part: part.pixels, width: part.width, height: part.height, scale: part.scale } satisfies UpscaleRequest, [part.pixels.buffer]);
  }
  if (members.every((member) => !member.busy)) idle = setTimeout(() => [...members].forEach(dismiss), 30_000);
}

/** Fetches the network ahead of time. */
export const prepareUpscale = () => void load().catch(() => {});

/** Pixels of the largest result this device should try. */
export const mostPixels = () => limits().pixels;

export async function upscale(raw: Raw, scale: 2 | 4, report: (share: number) => void, signal: AbortSignal): Promise<Raw> {
  const { width, height } = raw;
  if (width * height * scale * scale > mostPixels()) throw new PictureFailure("too-large");
  await load();
  const from = new Uint8Array(await raw.pixels.arrayBuffer());
  const to = new Uint8Array(width * height * 4 * scale * scale);

  // Large parts waste less on their edges, more parts keep every core busy to the end.
  const side = Math.min(232, Math.max(104, Math.sqrt((width * height) / (crew() * 2))));
  const cut = (length: number) => {
    const step = Math.ceil(length / Math.ceil(length / side) / 4) * 4;
    return Array.from({ length: Math.ceil(length / step) }, (_, i) => ({ start: i * step, size: Math.min(step, length - i * step) }));
  };
  const parts = cut(height).flatMap((y) => cut(width).map((x) => ({ x, y })));
  let finished = 0;

  const own = new Set<Part>();
  const withdraw = () => {
    for (const part of own) {
      const at = queue.indexOf(part);
      if (at >= 0) queue.splice(at, 1);
    }
  };
  const stop = () => own.forEach((part) => part.failed(signal.reason));
  signal.addEventListener("abort", stop, { once: true });
  try {
    signal.throwIfAborted();
    await Promise.all(
      parts.map(
        ({ x, y }) =>
          new Promise<void>((resolve, reject) => {
            const [w, h] = [x.size + EDGE * 2, y.size + EDGE * 2];
            const pixels = new Uint8Array(w * h * 4);
            const view = new Uint32Array(pixels.buffer);
            const source = new Uint32Array(from.buffer);
            for (let row = 0; row < h; row++) {
              // Past the border, the last pixels repeat.
              const line = Math.min(height - 1, Math.max(0, y.start + row - EDGE)) * width;
              for (let column = 0; column < w; column++) view[row * w + column] = source[line + Math.min(width - 1, Math.max(0, x.start + column - EDGE))];
            }
            const part: Part = {
              id: ++lastId,
              scale,
              pixels,
              width: w,
              height: h,
              failed: reject,
              done: (result) => {
                const wide = x.size * scale * 4;
                for (let row = 0; row < y.size * scale; row++) {
                  to.set(result.subarray(row * wide, (row + 1) * wide), ((y.start * scale + row) * width + x.start) * scale * 4);
                }
                report(++finished / parts.length);
                resolve();
              },
            };
            own.add(part);
            queue.push(part);
          }),
      ).concat(next()),
    );
  } finally {
    signal.removeEventListener("abort", stop);
    withdraw();
  }
  return { pixels: new Blob([to]), width: width * scale, height: height * scale, profile: raw.profile, base: raw };
}

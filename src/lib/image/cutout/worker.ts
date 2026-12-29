/// <reference lib="webworker" />
import type * as Ort from "onnxruntime-web";

/**
 * Finds the subject of a picture with the IS-Net network. Uses the graphics card when
 * the browser lets us, and otherwise as many processor cores as it lets us.
 */

declare const self: DedicatedWorkerGlobalScope;

export type CutoutRequest = { start: Uint8Array<ArrayBuffer>[]; threads: number } | { id: number; planes: Float32Array<ArrayBuffer> };
export type CutoutReply = { ready: "gpu" | "cpu" } | { failed: string } | { id: number; mask: Float32Array<ArrayBuffer> } | { id: number; error: string };

const SIDE = 1024;
const PATH = process.env.ORT_PATH!;

let ort: typeof Ort;
let session: Ort.InferenceSession;
let model: Uint8Array<ArrayBuffer>;
let threads = 1;
let device: "gpu" | "cpu";

async function begin(on: "gpu" | "cpu") {
  // Loaded as it is, because its own files look for each other by name.
  ort = await import(/* turbopackIgnore: true */ `${PATH}${on === "gpu" ? "ort.webgpu.min.mjs" : "ort.wasm.min.mjs"}`);
  ort.env.wasm.wasmPaths = PATH;
  ort.env.wasm.numThreads = on === "gpu" ? 1 : threads;
  ort.env.logLevel = "error";
  session = await ort.InferenceSession.create(model, {
    executionProviders: [on === "gpu" ? "webgpu" : "wasm"],
    // The weights are stored in 8 bits. This turns them back into numbers once, at the start.
    extra: { session: { disable_quant_qdq: "1" } },
  });
  device = on;
}

async function find(planes: Float32Array<ArrayBuffer>) {
  const input = new ort.Tensor("float32", planes, [1, 3, SIDE, SIDE]);
  const output = (await session.run({ [session.inputNames[0]]: input }))[session.outputNames[0]];
  const mask = new Float32Array((await output.getData()) as Float32Array);
  output.dispose();
  // Some graphics drivers return nonsense instead of an error.
  if (!mask.every(Number.isFinite)) throw new Error("The result is not a number.");
  return mask;
}

async function hasGraphics() {
  const gpu = (navigator as { gpu?: { requestAdapter(): Promise<{ info?: { isFallbackAdapter?: boolean; architecture?: string } } | null> } }).gpu;
  const adapter = await gpu?.requestAdapter().catch(() => null);
  // A "graphics card" that is really the processor would be far slower.
  return Boolean(adapter && !adapter.info?.isFallbackAdapter && adapter.info?.architecture !== "swiftshader");
}

self.onmessage = async ({ data }: MessageEvent<CutoutRequest>) => {
  if ("start" in data) {
    try {
      const size = data.start.reduce((sum, part) => sum + part.length, 0);
      model = new Uint8Array(size);
      data.start.reduce((at, part) => (model.set(part, at), at + part.length), 0);
      threads = data.threads;
      const graphics = await hasGraphics();
      await begin(graphics ? "gpu" : "cpu").catch(async (error) => {
        if (!graphics) throw error;
        await begin("cpu");
      });
      self.postMessage({ ready: device } satisfies CutoutReply);
    } catch (error) {
      self.postMessage({ failed: String(error) } satisfies CutoutReply);
    }
    return;
  }
  const { id, planes } = data;
  try {
    const mask = await find(planes).catch(async (error) => {
      if (device === "cpu") throw error;
      await begin("cpu");
      return find(planes);
    });
    self.postMessage({ id, mask } satisfies CutoutReply, [mask.buffer]);
  } catch (error) {
    self.postMessage({ id, error: String(error) } satisfies CutoutReply);
  }
};

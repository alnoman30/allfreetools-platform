/// <reference lib="webworker" />
import init, { Image, strip } from "./engine/engine";
import type { CanvasResult, InspectResult, OutputFormat, PictureInfo, PictureJob, PictureResult, Raw, ReadResult, SizeRule, Task, TaskResult } from "./types";

/**
 * Runs the Rust engine away from the page, so the page never freezes. One worker
 * handles one picture at a time. See pool.ts for how many there are.
 */

declare const self: DedicatedWorkerGlobalScope;

export type WorkerRequest = { start: WebAssembly.Module; maxPixels: number } | { id: number; task: Task };
export type WorkerReply = { id: number; result: TaskResult<Task> } | { id: number; error: string; fatal: boolean };

let ready: Promise<unknown> | undefined;
let maxPixels = 0;

self.onmessage = async ({ data }: MessageEvent<WorkerRequest>) => {
  if ("start" in data) {
    maxPixels = data.maxPixels;
    ready = init({ module_or_path: data.start });
    return;
  }
  const { id, task } = data;
  try {
    await ready;
    const result = await run(task);
    const heavy = "planes" in result && result.planes ? [result.planes.buffer] : "cut" in result ? [result.cut.buffer, result.original.buffer] : [];
    self.postMessage({ id, result } satisfies WorkerReply, heavy);
  } catch (error) {
    // After a crash inside WebAssembly its memory cannot be trusted any more.
    const fatal = error instanceof WebAssembly.RuntimeError || error instanceof RangeError;
    self.postMessage({ id, error: String(error instanceof Error ? error.message : error), fatal } satisfies WorkerReply);
  }
};

function run(task: Task): Promise<TaskResult<Task>> {
  switch (task.kind) {
    case "make":
      return make(task.file, task.job);
    case "inspect":
      return inspect(task.file, task.previewSide);
    case "read":
      return read(task.file, task.previewSide, task.planes);
    case "cut":
      return cut(task.file, task.mask);
    case "canvas":
      return canvas(task.file, task.side);
  }
}

const load = async (raw: Raw) => Image.from_rgba(raw.width, raw.height, new Uint8Array(await raw.pixels.arrayBuffer()), raw.profile);

function unload(image: Image): Raw {
  return { pixels: new Blob([image.rgba() as Uint8Array<ArrayBuffer>]), width: image.width, height: image.height, profile: image.profile };
}

async function open(file: Blob): Promise<{ image: Image; bytes: Uint8Array }> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  try {
    return { image: Image.open(bytes, maxPixels), bytes };
  } catch (error) {
    if (error !== "unsupported") throw error;
  }
  // AVIF, GIF, BMP and whatever else this browser knows.
  const bitmap = await createImageBitmap(file).catch(() => {
    throw "unsupported";
  });
  if (bitmap.width * bitmap.height > maxPixels) throw "too-large";
  const context = new OffscreenCanvas(bitmap.width, bitmap.height).getContext("2d", { willReadFrequently: true });
  if (!context) throw "unsupported";
  context.drawImage(bitmap, 0, 0);
  const { data } = context.getImageData(0, 0, bitmap.width, bitmap.height);
  const image = Image.from_rgba(bitmap.width, bitmap.height, new Uint8Array(data.buffer), undefined);
  bitmap.close();
  return { image, bytes };
}

function describe(image: Image): PictureInfo {
  return {
    width: image.width,
    height: image.height,
    format: image.format || "other",
    transparent: image.transparent,
    animated: image.animated,
    graphic: image.graphic,
  };
}

const isOutput = (format: string): format is OutputFormat => format === "jpeg" || format === "png" || format === "webp";

function applySize(image: Image, rule: SizeRule, step: (next: Image) => void) {
  const { width, height } = image;
  const to = (w: number, h: number) => {
    const [nw, nh] = [Math.max(1, Math.round(w)), Math.max(1, Math.round(h))];
    if (nw !== width || nh !== height) step(image.resize(nw, nh));
  };
  switch (rule.by) {
    case "percent":
      return to((width * rule.value) / 100, (height * rule.value) / 100);
    case "width":
      return to(rule.value, (height * rule.value) / width);
    case "height":
      return to((width * rule.value) / height, rule.value);
    case "longest": {
      const scale = Math.min(1, rule.value / Math.max(width, height));
      return to(width * scale, height * scale);
    }
    case "box": {
      if (rule.fit === "stretch") return to(rule.width, rule.height);
      if (rule.fit === "cover") {
        const scale = Math.min(width / rule.width, height / rule.height);
        const [w, h] = [Math.min(width, Math.round(rule.width * scale)), Math.min(height, Math.round(rule.height * scale))];
        const part = image.crop((width - w) >> 1, (height - h) >> 1, w, h);
        const sized = part.resize(rule.width, rule.height);
        part.free();
        return step(sized);
      }
      const scale = Math.min(rule.width / width, rule.height / height);
      const inner = image.resize(Math.min(rule.width, Math.max(1, Math.round(width * scale))), Math.min(rule.height, Math.max(1, Math.round(height * scale))));
      const sheet = inner.pad(rule.width, rule.height, rule.color ?? 0xffffffff);
      inner.free();
      return step(sheet);
    }
  }
}

async function make(file: Blob | Raw, job: PictureJob): Promise<PictureResult> {
  const started = performance.now();
  const opened = file instanceof Blob ? await open(file) : { image: await load(file), bytes: undefined };
  let { image } = opened;
  const source = describe(image);
  const orientation = image.orientation;
  const step = (next: Image) => {
    if (next !== image) image.free();
    image = next;
  };

  try {
    const preview = job.previewSide ? smallCopy(image, job.previewSide) : undefined;
    if (!(file instanceof Blob) && file.base) {
      const base = await load(file.base);
      try {
        step(image.blend(base, job.blend ?? 1));
      } finally {
        base.free();
      }
    }
    if (!(file instanceof Blob) && file.original && job.strokes?.length) {
      const original = await load(file.original);
      try {
        step(image.retouch(original, job.strokes));
      } finally {
        original.free();
      }
    }
    for (const turn of job.turns ?? []) image = image.orient(turn);
    if (job.crop) step(image.crop(job.crop.x, job.crop.y, job.crop.width, job.crop.height));
    if (job.trim) {
      const [x, y, width, height] = image.bounds();
      if (width < image.width || height < image.height) step(image.crop(x, y, width, height));
    }
    if (job.size) applySize(image, job.size, step);
    if (job.overlay) {
      const { pixels, width, height, left, top } = job.overlay;
      image.overlay(new Uint8Array(pixels), width, height, left, top);
    }
    if (job.fill !== undefined) step(image.flatten(job.fill));

    const format = job.format !== "same" ? job.format : isOutput(source.format) ? source.format : source.transparent ? "png" : "jpeg";
    const value = "value" in job.goal ? job.goal.value : 0;
    const thumb = smallCopy(image, job.thumbSide ?? 160);
    const packed = image.pack(format, job.goal.kind, value, job.keepExif ?? false, job.background ?? 0xffffff);
    let bytes = packed.take();
    let { width, height, quality } = packed;
    packed.free();

    // Never hand back something larger than what came in.
    let untouched = false;
    const edited = job.turns?.length || job.crop || width !== source.width || height !== source.height || job.overlay;
    if (opened.bytes && !edited && format === source.format && !source.animated && job.goal.kind !== "exact" && bytes.length > opened.bytes.length * 0.97) {
      const clean = job.keepExif ? opened.bytes : strip(opened.bytes, orientation);
      if (clean && (job.goal.kind !== "bytes" || clean.length <= job.goal.value)) {
        bytes = clean;
        ({ width, height } = source);
        quality = 0;
        untouched = true;
      }
    }
    const blob = new Blob([bytes as Uint8Array<ArrayBuffer>], { type: `image/${format}` });
    return { blob, format, width, height, quality, untouched, source, thumb, preview, took: performance.now() - started };
  } finally {
    image.free();
  }
}

function smallCopy(image: Image, side: number): Blob {
  const scale = Math.min(1, side / Math.max(image.width, image.height));
  const small = image.resize(Math.max(1, Math.round(image.width * scale)), Math.max(1, Math.round(image.height * scale)));
  // Larger copies skip the search for the best quality, which would take longer.
  const packed = small.pack(image.transparent ? "webp" : "jpeg", side > 400 ? "exact" : "look", 80, false, 0xffffff);
  const blob = new Blob([packed.take() as Uint8Array<ArrayBuffer>], { type: image.transparent ? "image/webp" : "image/jpeg" });
  packed.free();
  small.free();
  return blob;
}

async function inspect(file: Blob, previewSide?: number): Promise<InspectResult> {
  const { image } = await open(file);
  try {
    const info = describe(image);
    return previewSide ? { ...info, preview: smallCopy(image, previewSide) } : info;
  } finally {
    image.free();
  }
}

async function read(file: Blob, previewSide?: number, planes?: boolean): Promise<ReadResult> {
  const { image } = await open(file);
  try {
    return {
      ...describe(image),
      raw: unload(image),
      preview: previewSide ? smallCopy(image, previewSide) : undefined,
      planes: planes ? (image.matte_input() as Float32Array<ArrayBuffer>) : undefined,
    };
  } finally {
    image.free();
  }
}

async function cut(file: Raw, mask: Float32Array): Promise<Raw> {
  const image = await load(file);
  try {
    const subject = image.cut(mask);
    const raw = unload(subject);
    subject.free();
    return { ...raw, original: file };
  } finally {
    image.free();
  }
}

async function canvas(file: Raw, side: number): Promise<CanvasResult> {
  const scale = Math.min(1, side / Math.max(file.width, file.height));
  const [width, height] = [Math.max(1, Math.round(file.width * scale)), Math.max(1, Math.round(file.height * scale))];
  const small = async (raw: Raw) => {
    const image = await load(raw);
    const resized = image.resize(width, height);
    image.free();
    const pixels = resized.rgba() as Uint8Array<ArrayBuffer>;
    resized.free();
    return pixels;
  };
  return { width, height, cut: await small(file), original: await small(file.original!) };
}

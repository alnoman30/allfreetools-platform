import type { PictureError, Task, TaskResult } from "./types";
import type { WorkerReply, WorkerRequest } from "./worker";

/**
 * A few workers that share the pictures between them. The engine is downloaded and
 * compiled once, then handed to each worker.
 */

interface Waiting {
  id: number;
  task: Task;
  signal?: AbortSignal;
  resolve: (result: never) => void;
  reject: (error: Error) => void;
}

interface Member {
  worker: Worker;
  busy?: Waiting;
}

export class PictureFailure extends Error {
  constructor(readonly code: PictureError) {
    super(code);
  }
}

let compiled: Promise<WebAssembly.Module> | undefined;
const members: Member[] = [];
const queue: Waiting[] = [];
let lastId = 0;
let idle: ReturnType<typeof setTimeout> | undefined;

export function limits() {
  const memory = (navigator as { deviceMemory?: number }).deviceMemory ?? 8;
  const phone = matchMedia("(pointer: coarse)").matches;
  const cores = navigator.hardwareConcurrency || 2;
  return {
    // Each worker may need a few hundred megabytes for a large photo.
    workers: Math.max(1, Math.min(cores - 1, phone || memory <= 4 ? 2 : 4)),
    pixels: phone || memory <= 4 ? 64e6 : 160e6,
    cores,
    small: phone || memory <= 4,
  };
}

function engine() {
  compiled ??= (async () => {
    const url = new URL("./engine/engine_bg.wasm", import.meta.url);
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Engine: ${response.status}`);
    // Some servers send the file with another type, which streaming does not accept.
    return response.headers.get("content-type")?.startsWith("application/wasm")
      ? WebAssembly.compileStreaming(response)
      : WebAssembly.compile(await response.arrayBuffer());
  })();
  compiled.catch(() => (compiled = undefined));
  return compiled;
}

function hire(): Member {
  const worker = new Worker(new URL("./worker.ts", import.meta.url), { type: "module" });
  const member: Member = { worker };
  engine().then(
    (module) => worker.postMessage({ start: module, maxPixels: limits().pixels } satisfies WorkerRequest),
    () => crash(member),
  );
  worker.onmessage = ({ data }: MessageEvent<WorkerReply>) => {
    const job = member.busy;
    if (!job || job.id !== data.id) return;
    member.busy = undefined;
    if ("result" in data) job.resolve(data.result as never);
    else {
      job.reject(new PictureFailure(toCode(data.error, data.fatal)));
      if (data.fatal) dismiss(member);
    }
    next();
  };
  worker.onerror = () => crash(member);
  members.push(member);
  return member;
}

function toCode(message: string, fatal: boolean): PictureError {
  if (message === "unsupported" || message === "too-large" || message === "cannot-fit" || message === "webp-size" || message === "no-subject") return message;
  // Running out of memory is by far the most common crash.
  return fatal ? "too-large" : "broken";
}

function dismiss(member: Member) {
  member.worker.terminate();
  const at = members.indexOf(member);
  if (at >= 0) members.splice(at, 1);
}

function crash(member: Member) {
  dismiss(member);
  member.busy?.reject(new PictureFailure("crashed"));
  next();
}

function next() {
  clearTimeout(idle);
  while (queue.length) {
    if (queue[0].signal?.aborted) {
      queue.shift();
      continue;
    }
    const free = members.find((member) => !member.busy) ?? (members.length < limits().workers ? hire() : undefined);
    if (!free) return;
    const job = queue.shift()!;
    free.busy = job;
    free.worker.postMessage({ id: job.id, task: job.task } satisfies WorkerRequest);
  }
  // WebAssembly memory never shrinks, so let resting workers go. The compiled engine
  // stays, and a new worker is ready in a few milliseconds.
  if (members.every((member) => !member.busy)) idle = setTimeout(() => [...members].forEach(dismiss), 30_000);
}

/** Loads the engine ahead of time, so the first picture starts at once. */
export function warmUp() {
  if (typeof Worker === "undefined" || members.length) return;
  hire();
  next();
}

export function runTask<T extends Task>(task: T, signal?: AbortSignal): Promise<TaskResult<T>> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(signal.reason);
    const job: Waiting = { id: ++lastId, task, signal, resolve, reject };
    signal?.addEventListener(
      "abort",
      () => {
        const at = queue.indexOf(job);
        if (at >= 0) queue.splice(at, 1);
        else {
          // Already running: stopping the worker is the only way to stop the work.
          const member = members.find((m) => m.busy === job);
          if (member) dismiss(member);
          next();
        }
        reject(signal.reason);
      },
      { once: true },
    );
    queue.push(job);
    next();
  });
}

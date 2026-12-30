import type { Quality } from "@/components/image/settings";
import { PictureFailure, runTask } from "@/lib/image/pool";
import type { PictureError, PictureJob, PictureResult, Raw } from "@/lib/image/types";
import { fileExtension } from "@/lib/search";

/** Settings that a picture has for itself, in tools that show them next to every picture. */
export interface Choices {
  quality?: Quality;
  /** Fewer colors for a smaller PNG. */
  fewer?: boolean;
  /** Size of the new picture compared to the old one. */
  percent?: number;
  /** Behind see-through parts, as "#rrggbb". */
  background?: string;
}

export interface PictureItem {
  id: number;
  file: File;
  choices?: Choices;
  /** What the page shows as the original. Empty until a preview is ready. */
  url: string;
  state: "working" | "done" | "failed";
  /** Stays in place while new settings are being applied. */
  result?: PictureResult & { url: string; thumbUrl: string };
  error?: PictureError;
  /** What is going on, for steps that take long enough to say so. */
  progress?: Progress;
}

export interface Progress {
  text: string;
  /** From 0 to 1, when it is known. */
  share?: number;
}

export type MakeJob = (item: PictureItem) => PictureJob | Promise<PictureJob>;

/** Slow work that happens once, before the settings are applied to its result. */
export interface Preparation {
  /** The work is done again when this changes. */
  key: string;
  run: (file: File, tools: { report: (progress: Progress) => void; show: (preview: Blob) => void; needsPreview: boolean; signal: AbortSignal }) => Promise<Raw>;
}

/** Browsers other than Safari cannot show these themselves. */
const needsPreview = (file: File) => /^(heic|heif)$/.test(fileExtension(file.name)) || /hei[cf]/.test(file.type);

/**
 * The pictures of one tool. It lives outside React, so results can arrive in any
 * order without redrawing more than needed.
 */
export class PictureStore {
  private items: readonly PictureItem[] = [];
  private listeners = new Set<() => void>();
  private running = new Map<number, AbortController>();
  private prepared = new Map<number, { key: string; controller: AbortController; raw: Promise<Raw> }>();
  private makeJob?: MakeJob;
  private preparation?: Preparation;
  private timer?: ReturnType<typeof setTimeout>;
  private lastId = 0;

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };
  get = () => this.items;

  private set(items: readonly PictureItem[]) {
    this.items = items;
    this.listeners.forEach((listener) => listener());
  }

  private change(id: number, change: Partial<PictureItem>) {
    this.set(this.items.map((item) => (item.id === id ? { ...item, ...change } : item)));
  }

  add(files: readonly File[], choices?: Choices) {
    const added = files.map((file): PictureItem => ({ id: ++this.lastId, file, choices, url: needsPreview(file) ? "" : URL.createObjectURL(file), state: "working" }));
    this.set([...this.items, ...added]);
    for (const { id } of added) void this.run(id);
  }

  remove(id: number) {
    this.running.get(id)?.abort();
    this.running.delete(id);
    this.prepared.get(id)?.controller.abort();
    this.prepared.delete(id);
    const item = this.items.find((it) => it.id === id);
    if (item) release(item);
    this.set(this.items.filter((it) => it.id !== id));
  }

  clear() {
    clearTimeout(this.timer);
    this.running.forEach((controller) => controller.abort());
    this.running.clear();
    this.prepared.forEach(({ controller }) => controller.abort());
    this.prepared.clear();
    this.items.forEach(release);
    this.set([]);
  }

  /** New settings: every picture is made again. Waits a moment while a slider moves. */
  configure(makeJob: MakeJob, wait = 120, preparation?: Preparation) {
    this.makeJob = makeJob;
    this.preparation = preparation;
    clearTimeout(this.timer);
    if (!this.items.length) return;
    this.timer = setTimeout(() => this.items.forEach(({ id }) => void this.run(id)), wait);
  }

  /** Changes the settings of one picture, or of all, and makes again what is different now. */
  adjust(choices: Choices, id?: number) {
    const keys = Object.keys(choices) as (keyof Choices)[];
    const changed = this.items.filter((item) => (id === undefined || item.id === id) && keys.some((key) => item.choices?.[key] !== choices[key]));
    if (!changed.length) return;
    this.set(this.items.map((item) => (changed.includes(item) ? { ...item, choices: { ...item.choices, ...choices } } : item)));
    for (const item of changed) void this.run(item.id);
  }

  /** The result of the slow work, which goes on while settings change. */
  private prepare({ id, file, url }: PictureItem, { key, run }: Preparation) {
    const old = this.prepared.get(id);
    if (old?.key === key) return old.raw;
    old?.controller.abort();
    const controller = new AbortController();
    const raw = run(file, {
      needsPreview: !url,
      signal: controller.signal,
      report: (progress) => !controller.signal.aborted && this.change(id, { progress }),
      show: (preview) => !controller.signal.aborted && !this.items.find((it) => it.id === id)?.url && this.change(id, { url: URL.createObjectURL(preview) }),
    }).finally(() => !controller.signal.aborted && this.change(id, { progress: undefined }));
    this.prepared.set(id, { key, controller, raw });
    // Try again next time.
    raw.catch(() => this.prepared.get(id)?.raw === raw && this.prepared.delete(id));
    return raw;
  }

  /** What the slow work made of a picture. */
  raw = (id: number) => this.prepared.get(id)?.raw;

  /** Makes one picture again, for settings that belong to it alone. */
  refresh = (id: number) => void this.run(id);

  private async run(id: number) {
    const item = this.items.find((it) => it.id === id);
    if (!item || !this.makeJob) return;
    this.running.get(id)?.abort();
    const controller = new AbortController();
    this.running.set(id, controller);
    if (item.state !== "working") this.change(id, { state: "working" });
    try {
      const raw = this.preparation && (await this.prepare(item, this.preparation));
      if (controller.signal.aborted) return;
      const job = await this.makeJob(item);
      if (controller.signal.aborted) return;
      const result = await runTask({ kind: "make", file: raw ?? item.file, job: raw || item.url ? job : { ...job, previewSide: 1600 } }, controller.signal);
      const before = this.items.find((it) => it.id === id)?.result;
      this.change(id, {
        ...(result.preview && { url: URL.createObjectURL(result.preview) }),
        state: "done",
        error: undefined,
        result: { ...result, url: URL.createObjectURL(result.blob), thumbUrl: URL.createObjectURL(result.thumb) },
      });
      // The old picture may still be on screen for a frame.
      if (before) setTimeout(() => releaseResult(before), 1000);
    } catch (error) {
      if (controller.signal.aborted) return;
      if (!(error instanceof PictureFailure)) console.error(error);
      this.change(id, { state: "failed", error: error instanceof PictureFailure ? error.code : "crashed" });
    } finally {
      if (this.running.get(id) === controller) this.running.delete(id);
    }
  }
}

function releaseResult(result: NonNullable<PictureItem["result"]>) {
  URL.revokeObjectURL(result.url);
  URL.revokeObjectURL(result.thumbUrl);
}

function release(item: PictureItem) {
  if (item.url) URL.revokeObjectURL(item.url);
  if (item.result) releaseResult(item.result);
}

export const errorText: Record<PictureError, string> = {
  unsupported: "This file is not a picture we can open.",
  "too-large": "This picture is too large for this device. Try it on a computer.",
  broken: "This file seems to be damaged.",
  "cannot-fit": "It cannot get that small. Try a larger size.",
  "webp-size": "WebP allows 16,383 pixels per side at most. Choose JPG or PNG.",
  "no-subject": "We could not find a clear subject in this picture.",
  offline: "A part of this tool did not load. Check your connection, then remove the picture and add it again.",
  crashed: "Something stopped the work. Remove the picture and add it again.",
};

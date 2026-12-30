/** File types the engine can write. */
export type OutputFormat = "jpeg" | "png" | "webp";

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Ready-made pixels to lay over a picture, such as a watermark. */
export interface Overlay {
  /** RGBA, four bytes per pixel. */
  pixels: ArrayBuffer;
  width: number;
  height: number;
  left: number;
  top: number;
}

/** How large the picture becomes. Works out the details from each picture's own shape. */
export type SizeRule =
  | { by: "percent"; value: number }
  | { by: "width" | "height"; value: number }
  /** Only shrinks, and only when a side is longer than this. */
  | { by: "longest"; value: number }
  | {
      by: "box";
      width: number;
      height: number;
      /** "cover" fills the box and cuts the edges, "contain" adds a border, "stretch" bends the picture. */
      fit: "cover" | "contain" | "stretch";
      /** Border color for "contain", 0xRRGGBBAA. */
      color?: number;
    };

/** Pixels between two steps, instead of a file. */
export interface Raw {
  /** RGBA, four bytes per pixel. A Blob, because browsers can keep those on disk. */
  pixels: Blob;
  width: number;
  height: number;
  /** ICC color profile. */
  profile?: Uint8Array;
  /** The picture before it was enlarged. `PictureJob.blend` mixes it in. */
  base?: Raw;
  /** The picture before its background was taken out. `PictureJob.strokes` bring parts of it back. */
  original?: Raw;
}

/** One picture, start to finish. Steps run in the order listed here. */
export interface PictureJob {
  /** Corrections of a cut-out, painted by hand. See retouch.ts. */
  strokes?: Float32Array;
  /** How much of an enlarged picture to use, from 0 to 1. The rest is `Raw.base`. */
  blend?: number;
  /** EXIF numbers: 2 mirrors, 3 turns half way, 4 flips, 6 turns right, 8 turns left. */
  turns?: number[];
  crop?: Rect;
  /** Cuts off see-through borders. */
  trim?: boolean;
  size?: SizeRule;
  overlay?: Overlay;
  /** Fills see-through parts, whatever the format. 0xRRGGBB. */
  fill?: number;
  /** "same" keeps the type of the file. HEIC and AVIF then become JPEG. */
  format: OutputFormat | "same";
  goal:
    | { kind: "look"; value: number }
    | { kind: "bytes"; value: number }
    /** PNG and WebP keep every pixel. JPEG gets a very high quality. */
    | { kind: "exact" };
  /** Date, camera and location. Left out by default. */
  keepExif?: boolean;
  /** Also returns a copy with at most this many pixels per side, for browsers that cannot show HEIC. */
  previewSide?: number;
  /** Longest side of the small copy of the new picture. Lists with small rows are fine with 160. */
  thumbSide?: number;
  /** Shows through transparent parts in a JPEG. 0xRRGGBB, white by default. */
  background?: number;
}

export interface PictureInfo {
  width: number;
  height: number;
  /** "jpeg", "png", "webp", "heic", or "other" for what the browser opened for us. */
  format: string;
  transparent: boolean;
  animated: boolean;
  /** A drawing, logo or screenshot, as opposed to a photo. */
  graphic: boolean;
}

export interface PictureResult {
  blob: Blob;
  format: OutputFormat;
  width: number;
  height: number;
  /** 0 when nothing was lost. */
  quality: number;
  /** The original was already as small as it gets, so only its hidden data was removed. */
  untouched: boolean;
  source: PictureInfo;
  /** A small copy for lists. */
  thumb: Blob;
  /** The original as a picture every browser can show, when it was asked for. */
  preview?: Blob;
  /** Milliseconds of work, without waiting. */
  took: number;
}

export type Task =
  | { kind: "make"; file: Blob | Raw; job: PictureJob }
  /** Size and type, and a small copy when the browser cannot show the file itself. */
  | { kind: "inspect"; file: Blob; previewSide?: number }
  /** The pixels of a file, and what the cut-out network wants to see of it. */
  | { kind: "read"; file: Blob; previewSide?: number; planes?: boolean }
  /** The subject alone. `mask` is what the network returned. */
  | { kind: "cut"; file: Raw; mask: Float32Array }
  /** A cut-out and its original, small enough to paint on. */
  | { kind: "canvas"; file: Raw; side: number };

export interface InspectResult extends PictureInfo {
  preview?: Blob;
}

export interface ReadResult extends InspectResult {
  raw: Raw;
  planes?: Float32Array<ArrayBuffer>;
}

export interface CanvasResult {
  width: number;
  height: number;
  /** RGBA, both of the same size. */
  cut: Uint8Array<ArrayBuffer>;
  original: Uint8Array<ArrayBuffer>;
}

interface Results {
  make: PictureResult;
  inspect: InspectResult;
  read: ReadResult;
  cut: Raw;
  canvas: CanvasResult;
}

export type TaskResult<T extends Task> = Results[T["kind"]];

export type PictureError = "no-subject" | "offline" | "unsupported" | "too-large" | "broken" | "cannot-fit" | "webp-size" | "crashed";

/* tslint:disable */
/* eslint-disable */

export class Image {
    private constructor();
    free(): void;
    [Symbol.dispose](): void;
    /**
     * See `Picture::bleed`.
     */
    bleed(): Image;
    /**
     * See `Picture::blend`.
     */
    blend(other: Image, amount: number): Image;
    /**
     * The rectangle around everything that can be seen: x, y, width, height.
     */
    bounds(): Uint32Array;
    crop(x: number, y: number, width: number, height: number): Image;
    /**
     * The subject alone, from what the network returned. Fails with "no-subject".
     */
    cut(mask: Float32Array | number[]): Image;
    /**
     * Puts the picture on a solid color, 0xRRGGBB.
     */
    flatten(color: number): Image;
    /**
     * For pixels that come from somewhere else: the browser, or an earlier step.
     */
    static from_rgba(width: number, height: number, data: Uint8Array | number[], profile?: Uint8Array | number[] | null): Image;
    /**
     * What the cut-out network wants to see.
     */
    matte_input(): Float32Array;
    /**
     * Fails with "unsupported", "too-large" or "broken: ...".
     */
    static open(bytes: Uint8Array | number[], max_pixels: number): Image;
    /**
     * EXIF numbers: 2 mirrors, 3 turns half way, 4 flips, 6 turns right, 8 turns left.
     */
    orient(orientation: number): Image;
    overlay(rgba: Uint8Array | number[], width: number, height: number, left: number, top: number): void;
    /**
     * `goal`: "look" (value 0 to 100), "bytes" (value in bytes) or "exact".
     */
    pack(to: string, goal: string, value: number, keep_exif: boolean, background: number): Packed;
    /**
     * Centers the picture on a larger sheet. `color` is 0xRRGGBBAA.
     */
    pad(width: number, height: number, color: number): Image;
    resize(width: number, height: number): Image;
    /**
     * Corrections painted by hand, see `matte::retouch`.
     */
    retouch(original: Image, strokes: Float32Array | number[]): Image;
    rgba(): Uint8Array;
    readonly animated: boolean;
    readonly format: string;
    /**
     * A drawing, logo or screenshot, as opposed to a photo.
     */
    readonly graphic: boolean;
    readonly height: number;
    readonly orientation: number;
    /**
     * The color profile, to go with `rgba`.
     */
    readonly profile: Uint8Array | undefined;
    readonly transparent: boolean;
    readonly width: number;
}

/**
 * A finished file.
 */
export class Packed {
    private constructor();
    free(): void;
    [Symbol.dispose](): void;
    /**
     * Hands over the bytes. Call once.
     */
    take(): Uint8Array;
    readonly height: number;
    readonly quality: number;
    readonly width: number;
}

/**
 * The same file without camera data and location. `undefined` when it cannot be done
 * without encoding the picture again.
 */
export function strip(bytes: Uint8Array | number[], orientation: number): Uint8Array | undefined;

export type InitInput = RequestInfo | URL | Response | BufferSource | WebAssembly.Module;

export interface InitOutput {
    readonly memory: WebAssembly.Memory;
    readonly pow: (a: number, b: number) => number;
    readonly log: (a: number) => number;
    readonly __wbg_get_packed_height: (a: number) => number;
    readonly __wbg_get_packed_quality: (a: number) => number;
    readonly __wbg_get_packed_width: (a: number) => number;
    readonly __wbg_image_free: (a: number, b: number) => void;
    readonly __wbg_packed_free: (a: number, b: number) => void;
    readonly abort: () => void;
    readonly calloc: (a: number, b: number) => number;
    readonly exp: (a: number) => number;
    readonly free: (a: number) => void;
    readonly image_animated: (a: number) => number;
    readonly image_bleed: (a: number) => number;
    readonly image_blend: (a: number, b: number, c: number) => [number, number, number];
    readonly image_bounds: (a: number) => [number, number];
    readonly image_crop: (a: number, b: number, c: number, d: number, e: number) => [number, number, number];
    readonly image_cut: (a: number, b: number, c: number) => [number, number, number];
    readonly image_flatten: (a: number, b: number) => number;
    readonly image_format: (a: number) => [number, number];
    readonly image_from_rgba: (a: number, b: number, c: number, d: number, e: number, f: number) => [number, number, number];
    readonly image_graphic: (a: number) => number;
    readonly image_height: (a: number) => number;
    readonly image_matte_input: (a: number) => [number, number, number, number];
    readonly image_open: (a: number, b: number, c: number) => [number, number, number];
    readonly image_orient: (a: number, b: number) => number;
    readonly image_orientation: (a: number) => number;
    readonly image_overlay: (a: number, b: number, c: number, d: number, e: number, f: number, g: number) => [number, number];
    readonly image_pack: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number) => [number, number, number];
    readonly image_pad: (a: number, b: number, c: number, d: number) => [number, number, number];
    readonly image_profile: (a: number) => [number, number];
    readonly image_resize: (a: number, b: number, c: number) => [number, number, number];
    readonly image_retouch: (a: number, b: number, c: number, d: number) => [number, number, number];
    readonly image_rgba: (a: number) => [number, number];
    readonly image_transparent: (a: number) => number;
    readonly image_width: (a: number) => number;
    readonly log2: (a: number) => number;
    readonly malloc: (a: number) => number;
    readonly packed_take: (a: number) => [number, number];
    readonly qsort: (a: number, b: number, c: number, d: number) => void;
    readonly strip: (a: number, b: number, c: number) => [number, number];
    readonly __wbindgen_externrefs: WebAssembly.Table;
    readonly __externref_table_dealloc: (a: number) => void;
    readonly __wbindgen_free: (a: number, b: number, c: number) => void;
    readonly __wbindgen_malloc: (a: number, b: number) => number;
    readonly __wbindgen_realloc: (a: number, b: number, c: number, d: number) => number;
    readonly __wbindgen_start: () => void;
}

export type SyncInitInput = BufferSource | WebAssembly.Module;

/**
 * Instantiates the given `module`, which can either be bytes or
 * a precompiled `WebAssembly.Module`.
 *
 * @param {{ module: SyncInitInput }} module - Passing `SyncInitInput` directly is deprecated.
 *
 * @returns {InitOutput}
 */
export function initSync(module: { module: SyncInitInput } | SyncInitInput): InitOutput;

/**
 * If `module_or_path` is {RequestInfo} or {URL}, makes a request and
 * for everything else, calls `WebAssembly.instantiate` directly.
 *
 * @param {{ module_or_path: InitInput | Promise<InitInput> }} module_or_path - Passing `InitInput` directly is deprecated.
 *
 * @returns {Promise<InitOutput>}
 */
export default function __wbg_init (module_or_path?: { module_or_path: InitInput | Promise<InitInput> } | InitInput | Promise<InitInput>): Promise<InitOutput>;

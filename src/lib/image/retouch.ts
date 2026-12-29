/**
 * Painting corrections on a cut-out. This works on a preview, so it follows the brush
 * at once. The finished file gets the same strokes at full size from the engine, see
 * `retouch` in engine/src/matte.rs. Change them together.
 */

export type BrushMode = "restore" | "erase";

/** Part of the brush, from its edge inward, that fades out. */
const SOFT = 0.2;

export interface Area {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface Step {
  /** Mode, radius, number of points, points. In widths of the picture. */
  numbers: number[];
  area: Area;
  before: Uint8ClampedArray;
  after: Uint8ClampedArray;
}

export class Retouch {
  /** The cut-out as it looks now, RGBA. */
  readonly pixels: Uint8ClampedArray<ArrayBuffer>;
  private readonly cover: Float32Array;
  private done: Step[] = [];
  private undone: Step[] = [];
  private stroke?: { mode: BrushMode; radius: number; points: number[]; start: Uint8ClampedArray; area: { left: number; top: number; right: number; bottom: number } };

  constructor(
    readonly width: number,
    readonly height: number,
    cut: Uint8ClampedArray,
    private readonly original: Uint8ClampedArray,
    strokes?: Float32Array,
  ) {
    this.pixels = new Uint8ClampedArray(cut);
    this.cover = new Float32Array(width * height);
    // Paint earlier strokes again, so that they can be undone too.
    for (let at = 0; strokes && at < strokes.length; ) {
      const [mode, radius, count] = strokes.subarray(at, at + 3);
      const points = strokes.subarray(at + 3, at + 3 + count * 2);
      this.begin(mode ? "restore" : "erase", radius * width);
      for (let i = 0; i < points.length; i += 2) this.move(points[i] * width, points[i + 1] * width);
      this.end();
      at += 3 + count * 2;
    }
  }

  get canUndo() {
    return this.done.length > 0;
  }
  get canRedo() {
    return this.undone.length > 0;
  }

  /** All strokes as the engine wants them. */
  strokes(): Float32Array<ArrayBuffer> {
    return new Float32Array(this.done.flatMap((step) => step.numbers));
  }

  begin(mode: BrushMode, radius: number) {
    this.stroke = { mode, radius: Math.max(0.5, radius), points: [], start: this.pixels.slice(), area: { left: this.width, top: this.height, right: 0, bottom: 0 } };
  }

  /** Paints up to this point. Returns the part of the picture that changed. */
  move(x: number, y: number): Area | undefined {
    const { stroke, width, height, cover, pixels, original } = this;
    if (!stroke) return;
    const { points, radius, start, mode, area } = stroke;
    const [fromX, fromY] = points.length ? points.slice(-2) : [x, y];
    points.push(x, y);
    const left = Math.max(0, Math.floor(Math.min(fromX, x) - radius));
    const top = Math.max(0, Math.floor(Math.min(fromY, y) - radius));
    const right = Math.min(width, Math.ceil(Math.max(fromX, x) + radius) + 1);
    const bottom = Math.min(height, Math.ceil(Math.max(fromY, y) + radius) + 1);
    if (left >= right || top >= bottom) return;
    const [dx, dy] = [x - fromX, y - fromY];
    const length = dx * dx + dy * dy;
    const soft = Math.max(1, radius * SOFT);
    for (let row = top; row < bottom; row++) {
      for (let column = left; column < right; column++) {
        const px = column + 0.5 - fromX;
        const py = row + 0.5 - fromY;
        const along = length ? Math.min(1, Math.max(0, (px * dx + py * dy) / length)) : 0;
        const ex = px - along * dx;
        const ey = py - along * dy;
        const c = Math.min(1, (radius - Math.sqrt(ex * ex + ey * ey)) / soft);
        const at = row * width + column;
        // A stroke that crosses itself still counts once, so its edge stays soft.
        if (c <= cover[at]) continue;
        cover[at] = c;
        const i = at * 4;
        const alpha = start[i + 3];
        if (mode === "erase") {
          pixels[i + 3] = alpha * (1 - c);
          continue;
        }
        // Where nothing was left, the old color means nothing.
        const mix = alpha ? c : 1;
        for (let k = i; k < i + 3; k++) pixels[k] = start[k] + (original[k] - start[k]) * mix;
        pixels[i + 3] = alpha + Math.max(0, original[i + 3] - alpha) * c;
      }
    }
    area.left = Math.min(area.left, left);
    area.top = Math.min(area.top, top);
    area.right = Math.max(area.right, right);
    area.bottom = Math.max(area.bottom, bottom);
    return { x: left, y: top, width: right - left, height: bottom - top };
  }

  end() {
    const { stroke, width } = this;
    this.stroke = undefined;
    if (!stroke) return;
    const { left, top, right, bottom } = stroke.area;
    // Painted next to the picture.
    if (left >= right || top >= bottom) return;
    const area = { x: left, y: top, width: right - left, height: bottom - top };
    for (let row = top; row < bottom; row++) this.cover.fill(0, row * width + left, row * width + right);
    this.done.push({
      numbers: [stroke.mode === "restore" ? 1 : 0, stroke.radius / width, stroke.points.length / 2, ...stroke.points.map((v) => v / width)],
      area,
      before: this.copy(stroke.start, area),
      after: this.copy(this.pixels, area),
    });
    this.undone = [];
  }

  /** Takes the stroke that is being painted back, for when a second finger comes down. */
  cancel(): Area | undefined {
    if (!this.stroke) return;
    const undone = this.undone;
    const steps = this.done.length;
    this.end();
    const area = this.done.length > steps ? this.undo() : undefined;
    this.undone = undone;
    return area;
  }

  undo(): Area | undefined {
    const step = this.done.pop();
    if (!step) return;
    this.undone.push(step);
    this.paste(step.before, step.area);
    return step.area;
  }

  redo(): Area | undefined {
    const step = this.undone.pop();
    if (!step) return;
    this.done.push(step);
    this.paste(step.after, step.area);
    return step.area;
  }

  private copy(from: Uint8ClampedArray, { x, y, width, height }: Area) {
    const to = new Uint8ClampedArray(width * height * 4);
    for (let row = 0; row < height; row++) {
      const at = ((y + row) * this.width + x) * 4;
      to.set(from.subarray(at, at + width * 4), row * width * 4);
    }
    return to;
  }

  private paste(from: Uint8ClampedArray, { x, y, width, height }: Area) {
    for (let row = 0; row < height; row++) this.pixels.set(from.subarray(row * width * 4, (row + 1) * width * 4), ((y + row) * this.width + x) * 4);
  }
}

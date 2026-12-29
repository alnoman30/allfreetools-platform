import type { Overlay } from "./types";

export interface Mark {
  kind: "text" | "logo";
  text: string;
  font: string;
  bold: boolean;
  color: string;
  logo?: ImageBitmap;
  /** Width of the mark, in percent of the picture's width. */
  size: number;
  /** 0 to 100. */
  opacity: number;
  /** Degrees. */
  angle: number;
  /** 0 to 8, row by row from the top left, or "all" to repeat it over the picture. */
  place: number | "all";
}

type Context = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

/** Width and height of the mark itself, and how to draw it from its top left corner. */
function piece(context: Context, mark: Mark, width: number) {
  const wanted = Math.max(8, (width * mark.size) / 100);
  if (mark.kind === "logo") {
    if (!mark.logo) return;
    const { logo } = mark;
    const height = (wanted * logo.height) / logo.width;
    return { width: wanted, height, draw: () => context.drawImage(logo, 0, 0, wanted, height) };
  }
  const lines = mark.text.split("\n").filter((line) => line.trim());
  if (!lines.length) return;
  const style = (size: number) => `${mark.bold ? 700 : 400} ${size}px ${mark.font}`;
  context.font = style(100);
  const longest = Math.max(...lines.map((line) => context.measureText(line).width), 1);
  const size = (wanted / longest) * 100;
  const step = size * 1.2;
  return {
    width: wanted,
    height: step * lines.length,
    draw: () => {
      context.font = style(size);
      context.textBaseline = "middle";
      context.textAlign = "center";
      context.fillStyle = mark.color;
      lines.forEach((line, index) => context.fillText(line, wanted / 2, step * (index + 0.5)));
    },
  };
}

/** Draws the mark for a picture of this size. The preview and the file use the same code. */
export function drawMark(context: Context, mark: Mark, width: number, height: number) {
  const part = piece(context, mark, width);
  if (!part) return;
  context.save();
  context.globalAlpha = mark.opacity / 100;
  const turn = (mark.angle * Math.PI) / 180;
  const at = (cx: number, cy: number) => {
    context.save();
    context.translate(cx, cy);
    context.rotate(turn);
    context.translate(-part.width / 2, -part.height / 2);
    part.draw();
    context.restore();
  };

  if (mark.place === "all") {
    const gapX = part.width * 1.5;
    const gapY = Math.max(part.height * 3, part.width * 0.6);
    const reach = Math.hypot(width, height) / 2 + gapX;
    context.translate(width / 2, height / 2);
    context.rotate(turn);
    let row = 0;
    for (let y = -Math.ceil(reach / gapY) * gapY; y <= reach; y += gapY, row++) {
      for (let x = -Math.ceil(reach / gapX) * gapX + (row % 2 ? gapX / 2 : 0); x <= reach; x += gapX) {
        context.save();
        context.translate(x - part.width / 2, y - part.height / 2);
        part.draw();
        context.restore();
      }
    }
  } else {
    // The turned mark needs this much room, plus an even margin.
    const w = Math.abs(part.width * Math.cos(turn)) + Math.abs(part.height * Math.sin(turn));
    const h = Math.abs(part.width * Math.sin(turn)) + Math.abs(part.height * Math.cos(turn));
    const margin = Math.min(width, height) * 0.03;
    const spot = (index: number, room: number, need: number) => [margin + need / 2, room / 2, room - margin - need / 2][index];
    at(spot(mark.place % 3, width, w), spot(Math.floor(mark.place / 3), height, h));
  }
  context.restore();
}

/** The mark as pixels for the engine, cut to the part that is not empty. */
export function markOverlay(mark: Mark, width: number, height: number): Overlay | undefined {
  const canvas = new OffscreenCanvas(width, height);
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return;
  drawMark(context, mark, width, height);
  let [left, top, right, bottom] = [0, 0, width, height];
  if (mark.place !== "all") {
    // Look at a small copy first: reading every pixel of a large photo is slow.
    const scale = Math.min(1, 400 / Math.max(width, height));
    const small = new OffscreenCanvas(Math.max(1, Math.round(width * scale)), Math.max(1, Math.round(height * scale)));
    const reader = small.getContext("2d", { willReadFrequently: true })!;
    reader.drawImage(canvas, 0, 0, small.width, small.height);
    const { data } = reader.getImageData(0, 0, small.width, small.height);
    [left, top, right, bottom] = [small.width, small.height, 0, 0];
    for (let y = 0; y < small.height; y++) {
      for (let x = 0; x < small.width; x++) {
        if (!data[(y * small.width + x) * 4 + 3]) continue;
        [left, top, right, bottom] = [Math.min(left, x), Math.min(top, y), Math.max(right, x + 1), Math.max(bottom, y + 1)];
      }
    }
    if (right <= left) return;
    // One pixel of the small copy more on every side.
    left = Math.max(0, Math.floor((left - 1) / scale));
    top = Math.max(0, Math.floor((top - 1) / scale));
    right = Math.min(width, Math.ceil((right + 1) / scale));
    bottom = Math.min(height, Math.ceil((bottom + 1) / scale));
  }
  const { data } = context.getImageData(left, top, right - left, bottom - top);
  return { pixels: data.buffer as ArrayBuffer, width: right - left, height: bottom - top, left, top };
}

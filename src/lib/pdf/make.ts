import { toBytes } from "@/lib/pdf/objects";

/** Small PDFs that we write ourselves: empty pages, and pages with a picture on them. */

export type Size = readonly [width: number, height: number];
export const LETTER: Size = [612, 792];

const round = (value: number) => Math.round(value * 100) / 100;

/** Writes a PDF. The first object is the catalog. */
export function pack(objects: readonly (string | Uint8Array)[][]) {
  const parts: Uint8Array[] = [];
  let length = 0;
  const add = (part: string | Uint8Array) => {
    const bytes = typeof part === "string" ? toBytes(part) : part;
    parts.push(bytes);
    length += bytes.length;
  };
  add("%PDF-1.5\n%\xe2\xe3\xcf\xd3\n");
  const places = objects.map((object, index) => {
    const at = length;
    add(`${index + 1} 0 obj\n`);
    object.forEach(add);
    add("\nendobj\n");
    return at;
  });
  const start = length;
  add(`xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${places.map((at) => `${String(at).padStart(10, "0")} 00000 n \n`).join("")}trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${start}\n%%EOF\n`);
  const file = new Uint8Array(length);
  let at = 0;
  for (const part of parts) {
    file.set(part, at);
    at += part.length;
  }
  return file;
}

export function emptyPdf(sizes: readonly Size[]) {
  return pack([
    ["<< /Type /Catalog /Pages 2 0 R >>"],
    [`<< /Type /Pages /Kids [${sizes.map((_, index) => `${index + 3} 0 R`).join(" ")}] /Count ${sizes.length} >>`],
    ...sizes.map(([width, height]) => [`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${round(width)} ${round(height)}] /Resources << >> >>`]),
  ]);
}

interface Picture {
  data: Uint8Array;
  width: number;
  height: number;
  filter: "DCTDecode" | "FlateDecode";
  colors: 1 | 3 | 4;
  /** Pictures for print from Photoshop have all four colors turned round. */
  inverted?: boolean;
  /** Degrees to the right, for photos from a phone. */
  turn: number;
  /** A photo from a phone can also be mirrored. */
  mirrored?: boolean;
}

/** A page in the shape of the picture, as large as it can be on a sheet of Letter paper. */
function picturePdf({ data, width, height, filter, colors, inverted, turn, mirrored }: Picture) {
  const upright = turn % 180 ? width > height : width <= height;
  const sheet = (turn % 180 === 0) === upright ? LETTER : ([LETTER[1], LETTER[0]] as const);
  const scale = Math.min(sheet[0] / width, sheet[1] / height);
  const [w, h] = [round(width * scale), round(height * scale)];
  const drawing = mirrored ? `q -${w} 0 0 ${h} ${w} 0 cm /I Do Q` : `q ${w} 0 0 ${h} 0 0 cm /I Do Q`;
  return pack([
    ["<< /Type /Catalog /Pages 2 0 R >>"],
    ["<< /Type /Pages /Kids [3 0 R] /Count 1 >>"],
    [`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}] /Rotate ${turn} /Resources << /XObject << /I 4 0 R >> >> /Contents 5 0 R >>`],
    [
      `<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /BitsPerComponent 8 /ColorSpace /Device${{ 1: "Gray", 3: "RGB", 4: "CMYK" }[colors]} /Filter /${filter}${inverted ? " /Decode [1 0 1 0 1 0 1 0]" : ""} /Length ${data.length} >>\nstream\n`,
      data,
      "\nendstream",
    ],
    [`<< /Length ${drawing.length} >>\nstream\n${drawing}\nendstream`],
  ]);
}

/** What the head of a JPG says about it. Nothing if it is no JPG that fits into a PDF as it is. */
export function readJpeg(bytes: Uint8Array): Omit<Picture, "data" | "filter"> | undefined {
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return undefined;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let at = 2;
  let way = 1;
  let adobe = false;
  while (at + 9 < bytes.length) {
    if (bytes[at] !== 0xff) return undefined;
    const marker = bytes[at + 1];
    if (marker === 0xff) {
      at++;
      continue;
    }
    const length = view.getUint16(at + 2);
    if (marker === 0xe1 && bytes[at + 4] === 0x45 && bytes[at + 5] === 0x78) way = orientation(view, at + 10, at + 2 + length) ?? way;
    if (marker === 0xee && bytes[at + 4] === 0x41 && bytes[at + 5] === 0x64) adobe = true;
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      const colors = bytes[at + 9];
      // Only the usual kinds. Others are drawn first and packed anew.
      if (marker > 0xc2 || bytes[at + 4] !== 8 || ![1, 3, 4].includes(colors)) return undefined;
      return { height: view.getUint16(at + 5), width: view.getUint16(at + 7), colors: colors as 1 | 3 | 4, inverted: colors === 4 && adobe, turn: [0, 0, 0, 180, 180, 270, 90, 90, 270][way], mirrored: [2, 4, 5, 7].includes(way) };
    }
    if (marker === 0xda) return undefined;
    at += 2 + length;
  }
  return undefined;
}

/** Which way up a photo is, from 1 to 8, as the camera wrote it down. */
function orientation(view: DataView, start: number, end: number) {
  const little = view.getUint16(start) === 0x4949;
  const first = start + view.getUint32(start + 4, little);
  if (first + 2 > end) return undefined;
  for (let entry = first + 2, left = view.getUint16(first, little); left-- && entry + 12 <= end; entry += 12) {
    if (view.getUint16(entry, little) === 0x0112) {
      const way = view.getUint16(entry + 8, little);
      return way >= 1 && way <= 8 ? way : undefined;
    }
  }
  return undefined;
}

/** A JPG goes in as it is, without losing anything. Other pictures are packed without loss. */
export async function pictureToPdf(file: Blob): Promise<Uint8Array> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const jpeg = readJpeg(bytes);
  if (jpeg) return picturePdf({ ...jpeg, data: bytes, filter: "DCTDecode" });
  const bitmap = await createImageBitmap(file);
  const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  // Paper is white, so what can be seen through becomes white.
  context.fillStyle = "#fff";
  context.fillRect(0, 0, bitmap.width, bitmap.height);
  context.drawImage(bitmap, 0, 0);
  const { data } = context.getImageData(0, 0, bitmap.width, bitmap.height);
  const colors = new Uint8Array((data.length / 4) * 3);
  for (let from = 0, to = 0; from < data.length; from += 4) {
    colors[to++] = data[from];
    colors[to++] = data[from + 1];
    colors[to++] = data[from + 2];
  }
  const packed = new Uint8Array(await new Response(new Blob([colors]).stream().pipeThrough(new CompressionStream("deflate"))).arrayBuffer());
  return picturePdf({ data: packed, width: bitmap.width, height: bitmap.height, filter: "FlateDecode", colors: 3, turn: 0 });
}

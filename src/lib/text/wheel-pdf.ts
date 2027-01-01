import { LETTER, pack } from "@/lib/pdf/make";
import { ALPHABET } from "@/lib/text/caesar";

/** A cipher wheel to print and cut out. The letters are those every PDF reader has, so no font goes into the file. */

/** How wide each capital is in Helvetica Bold, in thousandths of its size. */
const widths = [722, 722, 722, 722, 667, 611, 778, 722, 278, 556, 722, 611, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611];
const n = (value: number) => String(Math.round(value * 1000) / 1000);
const INK = "0.165 0.176 0.204";

function circle(x: number, y: number, radius: number) {
  const k = radius * 0.5523;
  const point = (dx: number, dy: number) => `${n(x + dx)} ${n(y + dy)}`;
  return `${point(radius, 0)} m ${point(radius, k)} ${point(k, radius)} ${point(0, radius)} c ${point(-k, radius)} ${point(-radius, k)} ${point(-radius, 0)} c ${point(-radius, -k)} ${point(-k, -radius)} ${point(0, -radius)} c ${point(k, -radius)} ${point(radius, -k)} ${point(radius, 0)} c h`;
}

function disc(x: number, y: number, outside: number, inside: number, size: number, filled: boolean) {
  const out = [`${INK} RG 1 w ${filled ? "0.93 0.94 0.96 rg" : "1 1 1 rg"} ${circle(x, y, outside)} B`, `0.6 w 1 1 1 rg ${circle(x, y, inside)} B`];
  for (let index = 0; index < 26; index++) {
    // The lines stand between the letters, and A is at the top.
    const edge = ((index + 0.5) / 26) * 2 * Math.PI;
    out.push(`0.4 w ${n(x + Math.sin(edge) * inside)} ${n(y + Math.cos(edge) * inside)} m ${n(x + Math.sin(edge) * outside)} ${n(y + Math.cos(edge) * outside)} l S`);
    const angle = (-index / 26) * 2 * Math.PI;
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    const [left, up] = [(-widths[index] * size) / 2000, (outside + inside) / 2 - size * 0.36];
    out.push(`BT ${INK} rg /B ${size} Tf ${n(cos)} ${n(sin)} ${n(-sin)} ${n(cos)} ${n(x + cos * left - sin * up)} ${n(y + sin * left + cos * up)} Tm (${ALPHABET[index]}) Tj ET`);
  }
  out.push(`0.6 w ${n(x - 6)} ${n(y)} m ${n(x + 6)} ${n(y)} l S ${n(x)} ${n(y - 6)} m ${n(x)} ${n(y + 6)} l S`);
  return out.join("\n");
}

export function wheelPdf(): Blob {
  const [width, height] = LETTER;
  const text = (words: string, y: number, size: number, bold = false) => `BT ${INK} rg /${bold ? "B" : "R"} ${size} Tf 48 ${y} Td (${words}) Tj ET`;
  const drawing = [
    text("Caesar cipher wheel", height - 62, 20, true),
    text("1. Cut out both circles along the outer line.", height - 86, 11),
    text("2. Lay the small one on the large one, and push a paper fastener through both crosses.", height - 102, 11),
    text("3. Turn A on the small wheel to your key letter. Find each letter on the small wheel and write the one outside.", height - 118, 11),
    disc(228, 464, 192, 142, 25, false),
    disc(width - 176, 176, 140, 94, 21, true),
  ].join("\n");
  return new Blob(
    [
      pack([
        ["<< /Type /Catalog /Pages 2 0 R >>"],
        ["<< /Type /Pages /Kids [3 0 R] /Count 1 >>"],
        [`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${width} ${height}] /Resources << /Font << /B 5 0 R /R 6 0 R >> >> /Contents 4 0 R >>`],
        [`<< /Length ${drawing.length} >>\nstream\n${drawing}\nendstream`],
        ["<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>"],
        ["<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"],
      ]) as Uint8Array<ArrayBuffer>,
    ],
    { type: "application/pdf" },
  );
}

import { cellKey, patterns, type Pattern } from "@/lib/education/table";

/** Writes a chart as a PDF with one page. The letters are those every PDF reader has, so no font goes into the file. */

export type Paper = "letter" | "a4";
const papers: Record<Paper, readonly [width: number, height: number]> = { letter: [612, 792], a4: [595.28, 841.89] };

type Rgb = readonly [number, number, number];
const ink: Rgb = [0.086, 0.094, 0.114];
const line: Rgb = [0.72, 0.74, 0.78];

const n = (value: number) => String(Math.round(value * 100) / 100);
const paint = (color: Rgb, stroke = false) => `${color.map(n).join(" ")} ${stroke ? "RG" : "rg"}`;
/** Brackets and backslashes have a meaning of their own inside a PDF. The times sign is letter 215. */
const quote = (text: string) => `(${text.replace(/[\\()]/g, "\\$&").replaceAll("×", "\\327")})`;
/** All digits of Helvetica are 0.556 as wide as they are high. */
const digits = (text: string, size: number) => text.length * 0.556 * size;

export function chartPdf({ size, gaps, paper, color, pattern = "none" }: { size: number; /** The answers that stay empty. */ gaps?: readonly number[]; paper: Paper; /** The color of the first row and column. */ color?: Rgb; pattern?: Pattern }): Blob {
  const [width, height] = papers[paper];
  const margin = 40;
  const side = width - 2 * margin;
  const cell = side / (size + 1);
  const practice = !!gaps?.length;
  const empty = new Set(gaps);
  const top = height - margin - (practice ? 84 : 52);
  const fits = patterns.find(({ value }) => value === pattern)!.fits;
  const head: Rgb = color ?? [0.9, 0.91, 0.93];
  const soft: Rgb = color ? (color.map((part) => 1 - (1 - part) * 0.16) as unknown as Rgb) : [0.94, 0.945, 0.955];
  const out: string[] = [];

  const text = (words: string, x: number, y: number, points: number, bold = false, fill: Rgb = ink) => out.push(`BT ${paint(fill)} /${bold ? "B" : "R"} ${n(points)} Tf ${n(x)} ${n(y)} Td ${quote(words)} Tj ET`);
  const box = (column: number, row: number, fill: Rgb) => out.push(`${paint(fill)} ${n(margin + column * cell)} ${n(top - (row + 1) * cell)} ${n(cell)} ${n(cell)} re f`);
  const middle = (words: string, column: number, row: number, points: number, bold: boolean, fill: Rgb) =>
    text(words, margin + column * cell + (cell - (words === "×" ? 0.584 * points : digits(words, points))) / 2, top - row * cell - cell / 2 - points * 0.36, points, bold, fill);

  text(practice ? `Times tables 1 to ${size}` : `Multiplication chart 1 to ${size}`, margin, height - margin - 20, 22, true);
  if (practice) {
    text("Name", margin, height - margin - 54, 11);
    text("Date", margin + side * 0.64, height - margin - 54, 11);
    out.push(`${paint(line, true)} 0.8 w ${n(margin + 36)} ${n(height - margin - 56)} m ${n(margin + side * 0.6)} ${n(height - margin - 56)} l S ${n(margin + side * 0.64 + 32)} ${n(height - margin - 56)} m ${n(margin + side)} ${n(height - margin - 56)} l S`);
  }

  for (let a = 1; a <= size; a++) for (let b = 1; b <= size; b++) if (fits(a, b)) box(b, a, soft);
  for (let index = 0; index <= size; index++) {
    box(index, 0, head);
    if (index) box(0, index, head);
  }
  out.push(`${paint(line, true)} 0.6 w`);
  for (let index = 0; index <= size + 1; index++) {
    const at = index * cell;
    out.push(`${n(margin + at)} ${n(top)} m ${n(margin + at)} ${n(top - side)} l S ${n(margin)} ${n(top - at)} m ${n(margin + side)} ${n(top - at)} l S`);
  }
  const points = Math.min(20, cell * 0.44);
  const headInk: Rgb = color ? [1, 1, 1] : ink;
  middle("×", 0, 0, points, true, headInk);
  for (let a = 1; a <= size; a++) {
    middle(String(a), a, 0, points, true, headInk);
    middle(String(a), 0, a, points, true, headInk);
    for (let b = 1; b <= size; b++) if (!empty.has(cellKey(a, b))) middle(String(a * b), b, a, points * 0.94, false, ink);
  }

  const content = out.join("\n");
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${width} ${height}] /Resources << /Font << /R 4 0 R /B 5 0 R >> >> /Contents 6 0 R >>`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",
    `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
    `<< /Title ${quote(`Multiplication chart 1 to ${size}`)} >>`,
  ];
  // Everything is plain ASCII, so one letter is one byte and the places can be counted.
  let file = "%PDF-1.4\n";
  const places = objects.map((object, index) => {
    const at = file.length;
    file += `${index + 1} 0 obj\n${object}\nendobj\n`;
    return at;
  });
  const start = file.length;
  file += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${places.map((at) => `${String(at).padStart(10, "0")} 00000 n \n`).join("")}trailer\n<< /Size ${objects.length + 1} /Root 1 0 R /Info 7 0 R >>\nstartxref\n${start}\n%%EOF\n`;
  return new Blob([file], { type: "application/pdf" });
}

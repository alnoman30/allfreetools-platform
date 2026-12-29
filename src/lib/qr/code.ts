import init, { encode, read } from "./engine/engine";

export type Fields = Partial<Record<string, string>>;

const webAddress = (typed = "") => {
  const link = typed.trim();
  return link && !/^[a-z][a-z0-9+.-]*:/i.test(link) ? `https://${link}` : link;
};

/** Text for a code, by kind. The formats are the ones phone cameras understand. */
export const contents = {
  link: ({ url }: Fields) => webAddress(url),
  text: ({ text = "" }: Fields) => text,
  wifi: ({ name = "", password = "", hidden = "" }: Fields) => {
    const safe = (value: string) => value.replace(/([\\;,":])/g, "\\$1");
    return name && `WIFI:T:${password ? "WPA" : "nopass"};S:${safe(name)};${password ? `P:${safe(password)};` : ""}${hidden ? "H:true;" : ""};`;
  },
  contact: ({ first = "", last = "", phone = "", email = "", company = "", site = "" }: Fields) => {
    if (!`${first}${last}${company}`.trim()) return "";
    const safe = (value: string) => value.trim().replace(/([\\;,])/g, "\\$1");
    return [
      "BEGIN:VCARD",
      "VERSION:3.0",
      `N:${safe(last)};${safe(first)};;;`,
      `FN:${safe(`${first} ${last}`.trim() || company)}`,
      company && `ORG:${safe(company)}`,
      phone && `TEL;TYPE=CELL:${phone.trim()}`,
      email && `EMAIL:${email.trim()}`,
      site && `URL:${webAddress(site)}`,
      "END:VCARD",
    ]
      .filter(Boolean)
      .join("\n");
  },
  email: ({ to = "", subject = "", body = "" }: Fields) => {
    if (!to.trim()) return "";
    const query = [subject && `subject=${encodeURIComponent(subject)}`, body && `body=${encodeURIComponent(body)}`].filter(Boolean).join("&");
    return `mailto:${to.trim()}${query && `?${query}`}`;
  },
  phone: ({ number = "" }: Fields) => number.trim() && `tel:${number.replace(/[^\d+*#]/g, "")}`,
} satisfies Record<string, (fields: Fields) => string>;

export type ContentKind = keyof typeof contents;

export interface QrLook {
  dots: "square" | "round" | "circle";
  color: string;
  background: string;
  /** Address of a picture for the middle, and its shape as width by height. */
  logo?: { url: string; ratio: number };
}

/** Dots of empty paper around the code. Scanners need four. */
const EDGE = 4;

let ready: Promise<unknown> | undefined;

export function loadQr() {
  return (ready ??= init({ module_or_path: new URL("./engine/engine_bg.wasm", import.meta.url) }));
}

/** The code as SVG, or nothing when the text is too long. Call after `loadQr`. */
export function drawQr(text: string, look: QrLook, side = 1024): string | undefined {
  // A logo hides part of the code, so it needs the strongest repair.
  const cells = encode(text, look.logo ? 3 : 1);
  if (!cells) return;
  const size = Math.sqrt(cells.length);
  const edge = EDGE;
  const all = size + edge * 2;

  // Room for the logo: at most a fifth of the width, on whole cells.
  const hole = look.logo ? { w: 0, h: 0 } : undefined;
  if (hole && look.logo) {
    const most = Math.floor(size * 0.24);
    const [w, h] = look.logo.ratio >= 1 ? [most, most / look.logo.ratio] : [most * look.logo.ratio, most];
    const odd = (value: number) => Math.max(3, Math.ceil(value) | 1);
    [hole.w, hole.h] = [odd(w), odd(h)];
  }
  const inHole = (x: number, y: number) => hole && Math.abs(x + 0.5 - size / 2) * 2 < hole.w && Math.abs(y + 0.5 - size / 2) * 2 < hole.h;
  const inEye = (x: number, y: number) => (x < 7 && y < 7) || (x >= size - 7 && y < 7) || (x < 7 && y >= size - 7);
  const dark = (x: number, y: number) => x >= 0 && y >= 0 && x < size && y < size && cells[y * size + x] === 1 && !inHole(x, y);

  let path = "";
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (!dark(x, y) || (look.dots !== "square" && inEye(x, y))) continue;
      const [px, py] = [x + edge, y + edge];
      if (look.dots === "square") {
        // Join a run of dots, so no hairlines show between them.
        let run = 1;
        while (dark(x + run, y)) run++;
        path += `M${px} ${py}h${run}v1h-${run}z`;
        x += run - 1;
      } else if (look.dots === "circle") {
        path += `M${px + 0.02} ${py + 0.5}a.48.48 0 1 1 .96 0a.48.48 0 1 1-.96 0z`;
      } else {
        // Corners are round only where nothing continues.
        const [up, right, down, left] = [dark(x, y - 1), dark(x + 1, y), dark(x, y + 1), dark(x - 1, y)];
        const r = 0.5;
        const [tl, tr, br, bl] = [up || left ? 0 : r, up || right ? 0 : r, down || right ? 0 : r, down || left ? 0 : r];
        const arc = (radius: number, dx: number, dy: number) => (radius ? `a${radius} ${radius} 0 0 1 ${dx} ${dy}` : "");
        path += `M${px + tl} ${py}H${px + 1 - tr}${arc(tr, r, r)}V${py + 1 - br}${arc(br, -r, r)}H${px + bl}${arc(bl, -r, -r)}V${py + tl}${arc(tl, r, -r)}z`;
      }
    }
  }
  if (look.dots !== "square") {
    const outer = look.dots === "circle" ? 3.5 : 2;
    const inner = look.dots === "circle" ? 1.5 : 1;
    const ring = (x: number, y: number, s: number, r: number, sweep: 0 | 1) => {
      const line = s - 2 * r;
      return sweep
        ? `M${x + r} ${y}h${line}a${r} ${r} 0 0 1 ${r} ${r}v${line}a${r} ${r} 0 0 1-${r} ${r}h-${line}a${r} ${r} 0 0 1-${r}-${r}v-${line}a${r} ${r} 0 0 1 ${r}-${r}z`
        : `M${x + r} ${y}a${r} ${r} 0 0 0-${r} ${r}v${line}a${r} ${r} 0 0 0 ${r} ${r}h${line}a${r} ${r} 0 0 0 ${r}-${r}v-${line}a${r} ${r} 0 0 0-${r}-${r}z`;
    };
    for (const [x, y] of [
      [edge, edge],
      [edge + size - 7, edge],
      [edge, edge + size - 7],
    ]) {
      path += ring(x, y, 7, outer, 1) + ring(x + 1, y + 1, 5, Math.max(1, outer - 1), 0) + ring(x + 2, y + 2, 3, inner, 1);
    }
  }

  let logo = "";
  if (hole && look.logo) {
    const [w, h] = [hole.w - 0.8, hole.h - 0.8];
    logo = `<image href="${look.logo.url}" x="${all / 2 - w / 2}" y="${all / 2 - h / 2}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet"/>`;
  }
  const paper = look.background === "transparent" ? "" : `<path fill="${look.background}" d="M0 0h${all}v${all}H0z"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${all} ${all}" width="${side}" height="${side}">${paper}<path fill="${look.color}" d="${path}"/>${logo}</svg>`;
}

/** The SVG as pixels. */
export async function paintQr(svg: string, side: number) {
  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = side;
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  context.imageSmoothingQuality = "high";
  context.drawImage(image, 0, 0, side, side);
  return { canvas, context };
}

/** Reads the finished picture back and compares it with the text. */
export async function readsBack(svg: string, text: string) {
  const all = Number(svg.match(/viewBox="0 0 (\d+)/)?.[1]);
  const side = Math.max(480, all * 5);
  const { context } = await paintQr(svg, side);
  const { data } = context.getImageData(0, 0, side, side);
  return read(new Uint8Array(data.buffer), side, all - EDGE * 2, EDGE) === text;
}

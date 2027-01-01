/**
 * Just enough of the PDF format to change a few objects in a finished file: read the table of
 * contents, read an object, and write changed ones at the end, as the format allows.
 */

export class Name {
  constructor(readonly name: string) {}
}
export class Ref {
  constructor(
    readonly num: number,
    readonly gen = 0,
  ) {}
}
/** A text as it stands in the file, one letter for each byte. */
export class Bytes {
  constructor(readonly text: string) {}
}
export type Dict = Map<string, Value>;
export type Value = null | boolean | number | Name | Ref | Bytes | Value[] | Dict;

/** For titles. Plain letters stay readable, all others are written in UTF-16. */
export function words(text: string) {
  if (/^[\x20-\x7e]*$/.test(text)) return new Bytes(text);
  let out = "\xfe\xff";
  for (let index = 0; index < text.length; index++) out += String.fromCharCode(text.charCodeAt(index) >> 8, text.charCodeAt(index) & 255);
  return new Bytes(out);
}

export const dict = (entries: Record<string, Value | undefined>): Dict => new Map(Object.entries(entries).filter((entry): entry is [string, Value] => entry[1] !== undefined));

const isSpace = (code: number) => code === 32 || code === 10 || code === 13 || code === 9 || code === 12 || code === 0;
const isEnd = (code: number) => isSpace(code) || "()<>[]{}/%".includes(String.fromCharCode(code));

class Reader {
  constructor(
    readonly bytes: Uint8Array,
    public at = 0,
  ) {}

  skip() {
    for (;;) {
      while (isSpace(this.bytes[this.at])) this.at++;
      if (this.bytes[this.at] !== 37) return;
      while (this.at < this.bytes.length && this.bytes[this.at] !== 10 && this.bytes[this.at] !== 13) this.at++;
    }
  }

  word() {
    this.skip();
    const start = this.at;
    while (this.at < this.bytes.length && !isEnd(this.bytes[this.at])) this.at++;
    return String.fromCharCode(...this.bytes.subarray(start, this.at));
  }

  value(): Value {
    this.skip();
    const { bytes } = this;
    const sign = String.fromCharCode(bytes[this.at]);
    if (sign === "/") {
      this.at++;
      const start = this.at;
      while (this.at < bytes.length && !isEnd(bytes[this.at])) this.at++;
      return new Name(String.fromCharCode(...bytes.subarray(start, this.at)).replace(/#([0-9a-f]{2})/gi, (_, hex: string) => String.fromCharCode(parseInt(hex, 16))));
    }
    if (sign === "(") return this.text();
    if (sign === "[") {
      this.at++;
      const list: Value[] = [];
      for (;;) {
        this.skip();
        if (bytes[this.at] === 93) {
          this.at++;
          return list;
        }
        list.push(this.value());
      }
    }
    if (sign === "<") {
      if (bytes[this.at + 1] !== 60) {
        const end = bytes.indexOf(62, this.at);
        const hex = String.fromCharCode(...bytes.subarray(this.at + 1, end)).replace(/[^0-9a-f]/gi, "");
        this.at = end + 1;
        return new Bytes((hex + (hex.length % 2 ? "0" : "")).replace(/../g, (pair) => String.fromCharCode(parseInt(pair, 16))));
      }
      this.at += 2;
      const map: Dict = new Map();
      for (;;) {
        this.skip();
        if (bytes[this.at] === 62) {
          this.at += 2;
          return map;
        }
        const key = this.value();
        if (!(key instanceof Name)) throw new Error("A name is missing in a dictionary.");
        map.set(key.name, this.value());
      }
    }
    const word = this.word();
    if (word === "true" || word === "false") return word === "true";
    if (word === "null") return null;
    // PDF.js writes this for a number that was already broken in the file.
    if (word === "NaN") return 0;
    const number = Number(word);
    if (!word || Number.isNaN(number)) throw new Error(`Not a value: ${word}`);
    // "12 0 R" points to object 12.
    if (/^\d+$/.test(word)) {
      const back = this.at;
      const gen = this.word();
      if (/^\d+$/.test(gen) && this.word() === "R") return new Ref(number, Number(gen));
      this.at = back;
    }
    return number;
  }

  private text() {
    const { bytes } = this;
    let out = "";
    let depth = 0;
    for (;;) {
      const code = bytes[this.at++];
      if (code === undefined) throw new Error("A text has no end.");
      if (code === 92) {
        const next = bytes[this.at++];
        const octal = /^[0-7]{1,3}/.exec(String.fromCharCode(next, bytes[this.at], bytes[this.at + 1]))?.[0];
        if (octal) {
          this.at += octal.length - 1;
          out += String.fromCharCode(parseInt(octal, 8) & 255);
        } else if (next === 13) {
          if (bytes[this.at] === 10) this.at++;
        } else if (next !== 10) out += ({ n: "\n", r: "\r", t: "\t", b: "\b", f: "\f" } as Record<string, string>)[String.fromCharCode(next)] ?? String.fromCharCode(next);
        continue;
      }
      if (code === 40 && depth++ === 0) continue;
      if (code === 41 && --depth === 0) return new Bytes(out);
      out += String.fromCharCode(code);
    }
  }
}

const escapes: Record<string, string> = { "\n": "\\n", "\r": "\\r", "(": "\\(", ")": "\\)", "\\": "\\\\" };

export function write(value: Value): string {
  if (value === null) return "null";
  if (typeof value === "boolean") return String(value);
  if (typeof value === "number") return Number.isInteger(value) ? String(value) : value.toFixed(5).replace(/\.?0+$/, "");
  if (value instanceof Name) return `/${value.name.replace(/[^!-~]|[()<>[\]{}/%#]/g, (sign) => `#${sign.charCodeAt(0).toString(16).padStart(2, "0")}`)}`;
  if (value instanceof Ref) return `${value.num} ${value.gen} R`;
  if (value instanceof Bytes) return `(${value.text.replace(/[\n\r()\\]/g, (sign) => escapes[sign])})`;
  if (Array.isArray(value)) return `[${value.map(write).join(" ")}]`;
  return `<<${[...value].map(([key, item]) => `${write(new Name(key))} ${write(item)}`).join(" ")}>>`;
}

/** Every letter of the text is one byte. */
export function toBytes(text: string) {
  const bytes = new Uint8Array(text.length);
  for (let index = 0; index < text.length; index++) bytes[index] = text.charCodeAt(index);
  return bytes;
}

async function inflate(bytes: Uint8Array<ArrayBuffer>) {
  return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate"))).arrayBuffer());
}

type Place = { at: number } | { inside: number; index: number };

/** A PDF as PDF.js writes it, with a compressed table of contents and no password. */
export class PdfFile {
  private readonly places = new Map<number, Place>();
  private readonly packs = new Map<number, Value[]>();
  private readonly changes = new Map<number, Value>();
  trailer: Dict = new Map();
  private start = 0;
  private size = 0;

  private constructor(private readonly bytes: Uint8Array<ArrayBuffer>) {}

  static async open(bytes: Uint8Array<ArrayBuffer>) {
    const file = new PdfFile(bytes);
    const tail = String.fromCharCode(...bytes.subarray(-1024));
    file.start = Number(/startxref\s+(\d+)\s+%%EOF\s*$/.exec(tail)?.[1]);
    if (!file.start) throw new Error("The table of contents is missing.");
    const { dict: head, data } = await file.stream(file.start);
    const widths = head.get("W") as number[];
    file.size = head.get("Size") as number;
    const sections = (head.get("Index") as number[] | undefined) ?? [0, file.size];
    let at = 0;
    const field = (width: number, or: number) => {
      let number = width ? 0 : or;
      for (let index = 0; index < width; index++) number = number * 256 + data[at++];
      return number;
    };
    for (let section = 0; section < sections.length; section += 2) {
      for (let num = sections[section]; num < sections[section] + sections[section + 1]; num++) {
        const kind = field(widths[0], 1);
        const second = field(widths[1], 0);
        const third = field(widths[2], 0);
        if (kind === 1) file.places.set(num, { at: second });
        else if (kind === 2) file.places.set(num, { inside: second, index: third });
      }
    }
    file.trailer = head;
    return file;
  }

  /** An object with data behind it. */
  private async stream(at: number) {
    const reader = new Reader(this.bytes, at);
    reader.word();
    reader.word();
    reader.word();
    const head = reader.value() as Dict;
    if (reader.word() !== "stream") throw new Error("There is no data here.");
    if (this.bytes[reader.at] === 13) reader.at++;
    reader.at++;
    const raw = this.bytes.subarray(reader.at, reader.at + (head.get("Length") as number));
    const filter = head.get("Filter");
    if (head.has("DecodeParms") || (filter && !(filter instanceof Name && filter.name === "FlateDecode"))) throw new Error("This kind of packing is not known.");
    return { dict: head, data: filter ? await inflate(raw) : raw };
  }

  async get(ref: Value | undefined): Promise<Value> {
    if (!(ref instanceof Ref)) return ref ?? null;
    const changed = this.changes.get(ref.num);
    if (changed !== undefined) return changed;
    const place = this.places.get(ref.num);
    if (!place) return null;
    if ("at" in place) {
      const reader = new Reader(this.bytes, place.at);
      reader.word();
      reader.word();
      reader.word();
      return reader.value();
    }
    let pack = this.packs.get(place.inside);
    if (!pack) {
      const { dict: head, data } = await this.stream((this.places.get(place.inside) as { at: number }).at);
      const reader = new Reader(data);
      const starts = Array.from({ length: head.get("N") as number }, () => {
        reader.word();
        return Number(reader.word());
      });
      pack = starts.map((start) => new Reader(data, start + (head.get("First") as number)).value());
      this.packs.set(place.inside, pack);
    }
    return pack[place.index];
  }

  async dict(ref: Value | undefined): Promise<Dict> {
    const value = await this.get(ref);
    if (!(value instanceof Map)) throw new Error("This is not a dictionary.");
    return value;
  }

  /** Replaces an object, or adds one. */
  set(value: Value, ref = new Ref(this.size++)) {
    this.changes.set(ref.num, value);
    return ref;
  }

  /** The file with its changes behind it. Nothing in front of them is touched. */
  save(): Uint8Array<ArrayBuffer>[] {
    const nums = [...this.changes.keys()].sort((a, b) => a - b);
    const table = this.size++;
    let text = "\n";
    const places = nums.map((num) => {
      const at = this.bytes.length + text.length;
      text += `${num} 0 obj\n${write(this.changes.get(num)!)}\nendobj\n`;
      return at;
    });
    const start = this.bytes.length + text.length;
    nums.push(table);
    places.push(start);
    const rows = new Uint8Array(nums.length * 6);
    places.forEach((at, index) => {
      rows[index * 6] = 1;
      new DataView(rows.buffer).setUint32(index * 6 + 1, at);
    });
    const head = dict({
      Type: new Name("XRef"),
      Size: this.size,
      Root: this.trailer.get("Root"),
      Info: this.trailer.get("Info"),
      ID: this.trailer.get("ID"),
      Prev: this.start,
      Index: nums.flatMap((num) => [num, 1]),
      W: [1, 4, 1],
      Length: rows.length,
    });
    text += `${table} 0 obj\n${write(head)}\nstream\n`;
    return [this.bytes, toBytes(text), rows, toBytes(`\nendstream\nendobj\nstartxref\n${start}\n%%EOF\n`)];
  }
}

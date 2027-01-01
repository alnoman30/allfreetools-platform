/** Times in a Discord message: <t:seconds:style>. Each reader sees them on the own clock. */

export type Stamp = "t" | "T" | "d" | "D" | "f" | "F" | "s" | "S" | "R";

/** All nine styles, in the order that most people need them. */
export const stamps: readonly { style: Stamp; name: string }[] = [
  { style: "F", name: "Day, date and time" },
  { style: "f", name: "Date and time" },
  { style: "R", name: "Time left, counts down by itself" },
  { style: "t", name: "Time" },
  { style: "D", name: "Date" },
  { style: "d", name: "Short date" },
  { style: "s", name: "Short date and time" },
  { style: "T", name: "Time with seconds" },
  { style: "S", name: "Short date and time with seconds" },
];

/** How a reader's own Discord writes dates: in American or in British English. */
export type Writing = "en-US" | "en-GB";

export const codeFor = (ms: number, style: Stamp) => `<t:${Math.floor(ms / 1000)}:${style}>`;

const short = { year: "numeric", month: "numeric", day: "numeric" } as const;
const options: Record<Exclude<Stamp, "R">, Intl.DateTimeFormatOptions> = {
  t: { timeStyle: "short" },
  T: { timeStyle: "medium" },
  d: short,
  D: { dateStyle: "long" },
  f: { dateStyle: "long", timeStyle: "short" },
  F: { dateStyle: "full", timeStyle: "short" },
  s: { ...short, hour: "numeric", minute: "2-digit" },
  S: { ...short, hour: "numeric", minute: "2-digit", second: "2-digit" },
};
const british: Partial<typeof options> = {
  d: { ...short, month: "2-digit", day: "2-digit" },
  s: { ...options.s, month: "2-digit", day: "2-digit", hour: "2-digit" },
  S: { ...options.S, month: "2-digit", day: "2-digit", hour: "2-digit" },
};

const formats = new Map<string, Intl.DateTimeFormat>();

/** What a reader in this place sees. */
export function showStamp(ms: number, style: Stamp, { zone, writing, now }: { zone: string; writing: Writing; now: number }) {
  if (style === "R") return showLeft(ms, now);
  const key = `${writing} ${style} ${zone}`;
  let format = formats.get(key);
  if (!format) formats.set(key, (format = new Intl.DateTimeFormat(writing, { ...((writing === "en-GB" && british[style]) || options[style]), timeZone: zone })));
  // Browsers put a narrow space before PM.
  return format.format(ms).replace(/\u202f/g, " ");
}

/** "in 3 hours", "a day ago". Rounded the way that chats do it. */
export function showLeft(ms: number, now: number) {
  const away = Math.floor(ms / 1000) - Math.floor(now / 1000);
  const seconds = Math.abs(away);
  const minutes = Math.round(seconds / 60);
  const hours = Math.round(seconds / 3600);
  const days = Math.round(seconds / 86_400);
  const months = Math.round(days / 30.4375);
  const years = Math.round(days / 365.25);
  const [amount, unit] =
    seconds < 45 ? [seconds, "second"] : minutes < 45 ? [Math.max(1, minutes), "minute"] : hours < 22 ? [Math.max(1, hours), "hour"] : days < 26 ? [Math.max(1, days), "day"] : days < 320 ? [Math.max(1, months), "month"] : [Math.max(1, years), "year"];
  const length = amount === 1 && unit !== "second" ? `${unit === "hour" ? "an" : "a"} ${unit}` : `${(amount as number).toLocaleString("en-US")} ${unit}${amount === 1 ? "" : "s"}`;
  if (!seconds) return "now";
  return away > 0 ? `in ${length}` : `${length} ago`;
}

const pattern = /<t:(-?\d{1,13})(?::([tTdDfFsSR]))?>/g;
/** The last second that a date can hold. */
const LAST = 8.64e12;

export type Piece = { text: string } | { code: string; ms: number; style: Stamp };

/** Cuts a message into plain text and times. */
export function readMessage(message: string): Piece[] {
  const pieces: Piece[] = [];
  let at = 0;
  for (const match of message.matchAll(pattern)) {
    const seconds = Number(match[1]);
    if (Math.abs(seconds) > LAST) continue;
    if (match.index > at) pieces.push({ text: message.slice(at, match.index) });
    pieces.push({ code: match[0], ms: seconds * 1000, style: (match[2] as Stamp | undefined) ?? "f" });
    at = match.index + match[0].length;
  }
  if (at < message.length) pieces.push({ text: message.slice(at) });
  return pieces;
}

/** A message without the paid plan can have this many characters. */
export const MESSAGE_LIMIT = 2000;

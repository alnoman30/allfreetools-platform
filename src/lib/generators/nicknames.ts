/** Nicknames made from a name, and if there is one, from something the person likes. */

export type NicknameStyle = "short" | "cute" | "cool" | "funny" | "gamer";

interface Parts {
  /** The first word, as in "Alexander". */
  name: string;
  /** Its first bit, as in "Alex" or "Ben". */
  cut: string;
  /** A bit from further on, as in "Lex". Not every name has one. */
  tail?: string;
  letter: string;
  /** What the person likes, as in "Coffee". */
  like?: string;
}

const upper = (text: string) => text.charAt(0).toLocaleUpperCase("en-US") + text.slice(1);
const vowel = "aeiouàáâãäåèéêëìíîïòóôõöùúûü";

/** The first word, without digits and signs. Capitals inside a name stay, as in "McKenna". */
export function cleanWord(text: string) {
  const word = text
    .trim()
    .split(/\s+/)[0]
    .replace(/[^\p{L}\p{M}’'-]/gu, "")
    .slice(0, 20);
  return upper(word === word.toLocaleUpperCase("en-US") ? word.toLocaleLowerCase("en-US") : word);
}

/** Bits from the middle of a name that would be a word nobody wants to be called. */
const unkind = /^(ham|man|rat|pig|bum|bad|sad|mad|gas|rot|dog|cow|hog|bug|nob|dim|dud|lam|sin|vil|war|hag|gag|ban)$/;

export function partsOf(input: string, liked: string): Parts | undefined {
  const name = cleanWord(input);
  // The longest piece: "neil" in "O’Neil".
  const low = name
    .toLowerCase()
    .split(/[^\p{L}\p{M}]+/u)
    .reduce((best, piece) => (piece.length > best.length ? piece : best));
  if (low.length < 2) return undefined;
  let cut = new RegExp(`^[^${vowel}]*[${vowel}]+[^${vowel}]?`).exec(low)?.[0] ?? low;
  // "Al" and "El" say too little: "Alex" and "Eliz" are better.
  if (cut.length < 3) cut = low.length > 4 ? low.slice(0, vowel.includes(low[3]) ? 3 : 4) : low;
  cut = cut.replace(/iy$/, "i");
  // From a later consonant on: "lex" in "alexander", "liz" in "elizabeth".
  const later = new RegExp(`^[^${vowel}]*[${vowel}]+[^${vowel}]*?([^${vowel}][${vowel}][^${vowel}y])`).exec(low)?.[1];
  const tail = later && later !== cut && !unkind.test(later) && clean(later) ? upper(later) : undefined;
  const like = cleanWord(liked);
  return { name, cut: upper(clean(cut) ? cut : low), tail, letter: name[0], like: like.length > 1 ? like : undefined };
}

const ends = (text: string, list: string) => list.includes(text.slice(-1).toLowerCase());
/** "Ben" becomes "Benny", "Alex" becomes "Alexy", and "Maya" stays as it is. */
function soft(text: string) {
  if (ends(text, `${vowel}y`)) return undefined;
  const double = new RegExp(`[^${vowel}][${vowel}][^${vowel}hwxy]$`, "i").test(text);
  return `${text}${double ? text.slice(-1).toLowerCase() : ""}y`;
}
/** Puts an ending on that starts with a vowel. A vowel before it makes room. */
const plus = (text: string, end: string) => (!ends(text, vowel) ? text + end : text.length > 3 ? text.slice(0, -1) + end : `${text}-${end}`);
/** "Jojo" and "Bebe", for names that start with a consonant and a vowel. */
const twice = (text: string) => (new RegExp(`^[^${vowel}y][${vowel}]`, "i").test(text) ? text.slice(0, 2) + text.slice(0, 2).toLowerCase() : undefined);
const digits: Record<string, string> = { a: "4", e: "3", i: "1", o: "0" };

type Make = (parts: Parts) => string | undefined;
const withLike = (make: (like: string, parts: Parts) => string): Make => (parts) => parts.like && make(parts.like, parts);

const makers: Record<NicknameStyle, readonly Make[]> = {
  short: [
    ({ cut, name }) => (cut === name ? undefined : cut),
    ({ tail }) => tail,
    ({ cut }) => soft(cut),
    ({ cut }) => twice(cut),
    ({ letter }) => (letter === "B" ? undefined : `${letter}.J.`),
    ({ cut }) => `Kid ${cut}`,
    ({ cut }) => (ends(cut, `${vowel}y`) ? undefined : `${cut}o`),
    ({ letter }) => `Just ${letter}`,
    ({ tail }) => tail && soft(tail),
    ({ cut }) => (ends(cut, "sxz") ? undefined : `${cut}s`),
    ({ letter }) => `${letter}-Bee`,
    ({ letter }) => `Super ${letter}`,
  ],
  cute: [
    ({ cut }) => soft(cut) ?? `${cut} Boo`,
    ({ cut }) => `${cut} Bear`,
    ({ cut }) => `${cut} Bean`,
    ({ cut }) => `${cut}kins`,
    ({ cut }) => `${cut}-${cut}`,
    ({ cut }) => `Sunny ${cut}`,
    ({ name }) => `${name} Pie`,
    ({ cut }) => `${cut} Bug`,
    ({ cut }) => `Honey ${cut}`,
    ({ cut }) => `${cut} Muffin`,
    ({ cut }) => `Teeny ${cut}`,
    ({ cut }) => `${cut} Button`,
    ({ tail }) => tail && `${tail}-a-Boo`,
    ({ cut }) => `${cut} Sprout`,
    withLike((like, { cut }) => `Little ${like} ${cut}`),
    withLike((like, { cut }) => `${cut} ${like}pie`),
  ],
  cool: [
    ({ cut }) => `${cut} Nova`,
    ({ cut }) => `Ace ${cut}`,
    ({ letter }) => `Agent ${letter}`,
    ({ cut }) => `DJ ${cut}`,
    ({ cut }) => `Captain ${cut}`,
    ({ cut }) => `Midnight ${cut}`,
    ({ cut }) => `${cut} Zero`,
    ({ name }) => `The ${name} Effect`,
    ({ cut }) => `Neon ${cut}`,
    ({ cut }) => `${cut} Wilde`,
    ({ letter }) => `${letter}-Force`,
    ({ cut }) => `Turbo ${cut}`,
    ({ cut }) => `${cut} Phoenix`,
    ({ tail }) => tail && `${tail} Maverick`,
    withLike((like, { letter }) => `${like} ${letter}`),
    withLike((like) => `The ${like} Legend`),
  ],
  funny: [
    ({ cut }) => plus(cut, "osaurus"),
    ({ cut }) => plus(cut, "inator"),
    ({ cut }) => `${cut}zilla`,
    ({ cut }) => `Professor ${cut}`,
    ({ cut }) => `Sir ${cut}-a-Lot`,
    ({ cut }) => `${cut} McSnack`,
    ({ cut }) => `Count ${plus(cut, "ula")}`,
    ({ cut }) => `Lord ${cut} of Naps`,
    ({ cut }) => `${cut} Noodle`,
    ({ cut }) => `${cut}-tastic`,
    ({ name }) => upper([...name.toLowerCase()].reverse().join("")),
    ({ name }) => `${name} the Fifth`,
    ({ cut }) => `Admiral ${cut}`,
    ({ cut }) => `${cut} von Giggle`,
    withLike((like) => `Sir ${like}`),
    withLike((like) => `The ${like} Whisperer`),
    withLike((like, { cut }) => `${cut} “${like}” McGee`),
  ],
  gamer: [
    ({ cut }) => `${cut}Quest`,
    ({ cut }) => `Pixel${cut}`,
    ({ cut }) => `x${cut}x`,
    ({ cut }) => `${cut}Byte`,
    ({ cut }) => `Shadow${cut}`,
    ({ cut }) => `${cut}404`,
    ({ name }) => {
      const written = [...name].map((letter, at) => (at ? (digits[letter] ?? letter) : letter)).join("");
      return written === name ? undefined : written;
    },
    ({ cut }) => `${cut}XP`,
    ({ cut }) => `Cyber${cut}`,
    ({ cut }) => `${cut}Prime`,
    ({ cut }) => `${cut}_Respawn`,
    ({ cut }) => `Lag${cut}`,
    ({ cut }) => `${cut}Ninja`,
    ({ cut }) => `Boss${cut}`,
    withLike((like, { cut }) => `${like}${cut}`),
    withLike((like, { letter }) => `${like}_${letter}`),
    withLike((like, { cut }) => `${cut}Vs${like}`),
  ],
};

export interface Idea {
  text: string;
  style: NicknameStyle;
}

export const allMakers = (Object.keys(makers) as NicknameStyle[]).flatMap((style) => makers[style].map((make) => ({ style, make })));

/** One idea of every style in turn. This is what everyone sees first. */
export const firstOrder: readonly number[] = allMakers
  .map(({ style, make }, at) => ({ at, place: makers[style].indexOf(make) }))
  .sort((a, b) => a.place - b.place || a.at - b.at)
  .map(({ at }) => at);

/** No nickname should turn into something rude by accident. */
function clean(text: string) {
  const words = text.toLowerCase().split(/[^a-z]+/);
  return !/fuck|shit|cunt|nigg|fagg|whore|slut|nazi|bitch|pussy/.test(words.join("")) && !words.some((word) => /^(ass|asses|cum|cums|cumy|cummy|tit|tits|titty|titt|dic|dics|dico|diccy|dick|dicks|dicky|cock|cocky|cok|fag|fags|nig|nigs|coon|poo|poop|pee|piss|sex|sexy|rape|rap(e|ey|py)|anal|anus|homo|hoe|ho|fat|fatty|twat|wank|kike|spic|gook|jap|japs|japy|paki|tard|perv|porn|nip|nippy|slag|semen|mama|papa|caca|kaka|pipi|pupu|peepee)$/.test(word));
}

/** Ideas in the order of `order`. While someone types, the ideas keep their places and only the name in them changes. */
export function nicknames(parts: Parts, style: NicknameStyle | "all", order: readonly number[]): Idea[] {
  const seen = new Set<string>();
  return order.flatMap((at) => {
    const maker = allMakers[at];
    if (style !== "all" && maker.style !== style) return [];
    const text = maker.make(parts);
    if (!text || text === parts.name || seen.has(text) || !clean(text)) return [];
    seen.add(text);
    return [{ text, style: maker.style }];
  });
}

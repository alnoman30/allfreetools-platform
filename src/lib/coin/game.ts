/** The rules and the counting of Flip a Coin. Pure functions, without the page. */

/** 0 is Heads, 1 is Tails. */
export type Side = 0 | 1;
export type Pair<T> = readonly [T, T];

export const DEFAULT_NAMES: Pair<string> = ["Heads", "Tails"];
export const NAME_LENGTH = 24;
export const MAX_COINS = 10_000;
/** Up to this many are shown as real coins, more as dots. */
export const SHOWN_COINS = 10;
const KEPT = 40;

export type Mode = "one" | "best" | "many";
export type BestOf = "3" | "5" | "7";

export interface Setup {
  /** As typed. An empty name means Heads or Tails. */
  names: Pair<string>;
  mode: Mode;
  best: BestOf;
  coins: number;
}

export const defaultSetup: Setup = { names: ["", ""], mode: "one", best: "3", coins: 10 };

export function sideNames(names: Pair<string>): Pair<string> {
  return [names[0].trim() || DEFAULT_NAMES[0], names[1].trim() || DEFAULT_NAMES[1]];
}

export interface Score {
  count: Pair<number>;
  /** The longest run of each side. */
  longest: Pair<number>;
  /** The run that is going on now. */
  run: { side: Side; length: number };
  /** The latest flips, newest first. */
  last: readonly Side[];
}

export const emptyScore: Score = { count: [0, 0], longest: [0, 0], run: { side: 0, length: 0 }, last: [] };

export function addFlips(score: Score, sides: ArrayLike<number>): Score {
  const count: [number, number] = [...score.count];
  const longest: [number, number] = [...score.longest];
  let { side, length } = score.run;
  for (let i = 0; i < sides.length; i++) {
    const next = sides[i] as Side;
    count[next]++;
    length = next === side ? length + 1 : 1;
    side = next;
    if (length > longest[next]) longest[next] = length;
  }
  const newest = Array.from(sides).slice(-KEPT).reverse() as Side[];
  return { count, longest, run: { side, length }, last: [...newest, ...score.last].slice(0, KEPT) };
}

/** Both shares, rounded so that together they are always 100. */
export function shares(count: Pair<number>): Pair<number> {
  const total = count[0] + count[1];
  if (!total) return [0, 0];
  // One decimal once there are enough flips for it to mean something.
  const step = total >= 200 ? 10 : 1;
  const first = Math.round((count[0] / total) * 100 * step) / step;
  return [first, Math.round((100 - first) * step) / step];
}

export function matchWins(match: readonly Side[]): Pair<number> {
  const second = match.reduce<number>((sum, side) => sum + side, 0);
  return [match.length - second, second];
}

/** A match always plays all its flips. Their number is odd, so there is no tie. */
export function matchWinner(match: readonly Side[], best: BestOf): Side | undefined {
  if (match.length < Number(best)) return undefined;
  const wins = matchWins(match);
  return wins[0] > wins[1] ? 0 : 1;
}

/** One line about where the match stands while flips are left. */
export function matchLine(match: readonly Side[], best: BestOf, names: Pair<string>) {
  const wins = matchWins(match);
  if (wins[0] === wins[1]) return `${wins[0]} to ${wins[1]}${match.length === Number(best) - 1 ? ", the last flip decides" : ""}`;
  const ahead = wins[0] > wins[1] ? 0 : 1;
  const safe = wins[ahead] > Number(best) / 2;
  return `${wins[ahead]} to ${wins[1 - ahead]}${safe ? `, ${names[ahead]} can’t be caught` : ` for ${names[ahead]}`}`;
}

/**
 * The setup as the part of a link after "#". Browsers do not send that part to the
 * server, so the names stay between the people who share the link.
 */
export function setupToHash({ names, mode, best, coins }: Setup) {
  const params = new URLSearchParams();
  if (names[0].trim()) params.set("side1", names[0].trim());
  if (names[1].trim()) params.set("side2", names[1].trim());
  if (mode === "best") params.set("best", best);
  if (mode === "many") params.set("coins", String(coins));
  const text = params.toString();
  return text ? `#${text}` : "";
}

/** Links can hold anything, so only known values get through. */
export function setupFromHash(hash: string): Setup {
  const params = new URLSearchParams(hash.replace(/^#/, ""));
  const name = (key: string) => (params.get(key) ?? "").replace(/\p{C}/gu, "").trim().slice(0, NAME_LENGTH);
  const best = params.get("best");
  const coins = Math.floor(Number(params.get("coins")));
  const setup: Setup = { ...defaultSetup, names: [name("side1"), name("side2")] };
  if (best === "3" || best === "5" || best === "7") return { ...setup, mode: "best", best };
  if (coins >= 2 && coins <= MAX_COINS) return { ...setup, mode: "many", coins };
  return setup;
}

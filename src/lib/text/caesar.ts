/** The Caesar cipher: every letter moves the same number of places in the alphabet. */

export const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
export const turnBy = (key: number) => ((key % 26) + 26) % 26;

export interface ShiftOptions {
  /** Digits move too, by the same key, from 9 on to 0. */
  numbers?: boolean;
  /** All letters become capitals, in groups of five, without the gaps and signs that give words away. */
  groups?: boolean;
}

/** A positive key writes the secret, and the same key below zero reads it. Accents, signs and other alphabets stay. */
export function shift(text: string, key: number, { numbers, groups }: ShiftOptions = {}): string {
  const by = turnBy(key);
  const digit = ((key % 10) + 10) % 10;
  // In groups, a letter with an accent counts as the letter without it.
  const source = groups ? text.normalize("NFD").replace(/[^\p{L}\p{N}]/gu, "") : text;
  const moved = source.replace(numbers ? /[a-z0-9]/gi : /[a-z]/gi, (sign) => {
    const code = sign.charCodeAt(0);
    if (code < 58) return String.fromCharCode(48 + ((code - 48 + digit) % 10));
    const first = code < 91 ? 65 : 97;
    return String.fromCharCode(first + ((code - first + by) % 26));
  });
  return groups ? (moved.toUpperCase().match(/.{1,5}/gsu)?.join(" ") ?? "") : moved;
}

/**
 * How rare it is in English that one letter follows another. 27 rows for the letter before,
 * the last one for the start of a word, and 27 letters each, from "a" for very common to "z"
 * for almost never. Counted from the 60,000 most used English words and how often they are used.
 */
const PAIRS =
  "rihhpkjnipjfierjsffejilohnfflnpdtuqgmwforfrvgjmforzgyierjqessegxghrrerphlfhvvzkthhqpkeqlpfqtlnlgrtiirimoyjxbgnigikloktohiflkofgiojkkkrcgrqtfgrxfyvisueuzfohhzsvnzcgquperkfgyujoifrxgimhyszlwceqspcsxsezwoomftuknikvqzkwfilghhiitptkghdgkqhffpivnvmhfsrrerutjqrtttdovmpscssztzjiprpdnnneuqkogkozmgpmuozkzcfongekpsfzlemqflznijimmzgveeiosdortfxwpinfgzlirhtswhxehqheflephoklnkgrsqhfkmqtjrdlkjjmflnkpkhgeiixfihejhomrefqpoeqqigwrfmrfgzeiihusylxfmnpusszzmzzouztrsrpratuzzzignkidmkofwjkjjfmujghjlovhvdipjpforhgxlllmgippheiumylzchqmsfqtdfzwknpfqzihjjqlwjsdijhihmhqiunfifohveeetovqlqfgwtqbutveyxruwhrzqnspuvzmzkeqroeqveewqmrhfszjjotxrzozefnfpgmzkfwzoqvldqspejppmkzdllmngqqtjyullmelzlhkpqnwwrbeouqcqolezqkprgqsoopjprtghffhhhihihfklihighoigeklgsjrz";

/** The share of each letter in English text, in percent, from the same count. */
export const ENGLISH = [8.2, 1.6, 2.9, 3.7, 12, 2.2, 2.1, 5.1, 7.4, 0.2, 0.9, 4.1, 2.6, 7.1, 7.9, 2, 0.1, 6, 6.4, 9.3, 2.9, 1.1, 2, 0.2, 2.1, 0.1] as const;

/** More letters than this do not make the answer surer. */
const ENOUGH = 3000;

/** Letters as numbers from 0, and 26 for every gap between words. */
function lettersOf(text: string) {
  const out: number[] = [26];
  for (const sign of text.slice(0, ENOUGH * 4)) {
    if (sign === "'" || sign === "’") continue;
    const code = sign.toLowerCase().charCodeAt(0) - 97;
    const letter = code >= 0 && code < 26 && sign.length === 1;
    if (letter) out.push(code);
    else if (out.at(-1) !== 26) out.push(26);
    if (out.length > ENOUGH) break;
  }
  if (out.at(-1) !== 26) out.push(26);
  return out;
}

export interface Guess {
  /** The key that reads the text as English best. */
  key: number;
  /** Clearly better than every other key. */
  sure: boolean;
}

/** Tries all keys. Nothing comes back when there are no letters. */
export function findKey(secret: string): Guess | undefined {
  const letters = lettersOf(secret);
  const count = letters.filter((letter) => letter < 26).length;
  if (!count) return undefined;
  // Secret texts in groups of five have gaps that say nothing about words.
  const gaps = /^\s*(?:[^\s]{5}\s+)+[^\s]{1,5}\s*$/.test(secret) && count >= 10;
  const chain = gaps ? letters.filter((letter) => letter < 26) : letters;
  const scores = Array.from({ length: 26 }, (_, key) => {
    let sum = 0;
    for (let at = 1; at < chain.length; at++) {
      const before = chain[at - 1] < 26 ? (chain[at - 1] - key + 26) % 26 : 26;
      const now = chain[at] < 26 ? (chain[at] - key + 26) % 26 : 26;
      sum += PAIRS.charCodeAt(before * 27 + now) - 97;
    }
    return sum;
  });
  const order = scores.map((score, key) => ({ score, key })).sort((a, b) => a.score - b.score);
  // Every 1.5 stands for a doubling, so with 9 the text is 64 times as likely as with the next key.
  return { key: order[0].key, sure: order[1].score - order[0].score >= 9 };
}

/** The share of each letter of a text, in percent. */
export function shares(text: string): number[] {
  const counts = new Array<number>(26).fill(0);
  let all = 0;
  for (let at = 0; at < text.length; at++) {
    const code = text.charCodeAt(at) | 32;
    if (code < 97 || code > 122) continue;
    counts[code - 97]++;
    all++;
  }
  return counts.map((count) => (all ? (count / all) * 100 : 0));
}

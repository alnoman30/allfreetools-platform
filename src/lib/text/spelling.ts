/** The two spelling alphabets that Americans hear most: the international one, and the one of many police departments. */

export type AlphabetName = "nato" | "police";

const words: Record<AlphabetName, string> = {
  nato: "Alfa Bravo Charlie Delta Echo Foxtrot Golf Hotel India Juliett Kilo Lima Mike November Oscar Papa Quebec Romeo Sierra Tango Uniform Victor Whiskey X-ray Yankee Zulu",
  police: "Adam Boy Charles David Edward Frank George Henry Ida John King Lincoln Mary Nora Ocean Paul Queen Robert Sam Tom Union Victor William X-ray Young Zebra",
};
/** How the international words are said. */
const said =
  "AL-FAH BRAH-VOH CHAR-LEE DELL-TAH ECK-OH FOKS-TROT GOLF HOH-TEL IN-DEE-AH JEW-LEE-ETT KEY-LOH LEE-MAH MIKE NO-VEM-BER OSS-CAH PAH-PAH KEH-BECK ROW-ME-OH SEE-AIR-RAH TANG-GO YOU-NEE-FORM VIK-TAH WISS-KEY ECKS-RAY YANG-KEY ZOO-LOO".split(" ");
const digits = "Zero One Two Three Four Five Six Seven Eight Nine".split(" ");
const digitsSaid = "ZE-RO WUN TOO TREE FOW-ER FIFE SIX SEV-EN AIT NIN-ER".split(" ");
const signs: Record<string, string> = { "-": "Dash", ".": "Point", ",": "Comma", "/": "Slash", "@": "At", _: "Underscore", "&": "And", "#": "Number", "+": "Plus" };

export interface Spelled {
  letter: string;
  word?: string;
  /** How it is said, for the international alphabet. */
  said?: string;
}

export const alphabet = (name: AlphabetName): Spelled[] => words[name].split(" ").map((word, index) => ({ letter: String.fromCharCode(65 + index), word, said: name === "nato" ? said[index] : undefined }));
export const numbers = (name: AlphabetName): Spelled[] => digits.map((word, index) => ({ letter: String(index), word, said: name === "nato" ? digitsSaid[index] : undefined }));

/** The letters of each word, with the words that stand for them. */
export function spell(text: string, name: AlphabetName): Spelled[][] {
  const list = new Map([...alphabet(name), ...numbers(name)].map((entry) => [entry.letter, entry]));
  return text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toUpperCase()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => Array.from(word, (letter) => list.get(letter) ?? { letter, word: signs[letter] }));
}

const back = new Map<string, string>();
for (const name of ["police", "nato"] as const) for (const { letter, word } of [...alphabet(name), ...numbers(name)]) back.set(word!.toLowerCase().replace("-", ""), letter);
for (const [word, letter] of [["alpha", "A"], ["juliet", "J"], ["whisky", "W"], ["niner", "9"], ["fower", "4"], ["fife", "5"], ["tree", "3"], ["charlie", "C"], ["yellow", "Y"], ["dash", "-"], ["hyphen", "-"], ["point", "."], ["slash", "/"]] as const) back.set(word, letter);

/** Turns "Alfa Bravo" back into "AB". Only when most of the text is made of such words. */
export function unspell(text: string): string | undefined {
  const found = text.toLowerCase().replace(/x[- ]ray/g, "xray").split(/[\s,.;]+/).filter(Boolean).map((word) => back.get(word));
  if (found.length < 2 || found.some((letter) => !letter)) return;
  return found.join("");
}

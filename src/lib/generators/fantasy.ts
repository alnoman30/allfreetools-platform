/** Names put together from parts, with rules that keep them easy to say. */

export type FantasyKind = "elf" | "dwarf" | "orc" | "human" | "fairy" | "dragon" | "town" | "kingdom" | "tavern" | "world";
export type Voice = "any" | "feminine" | "masculine";
export type Size = "any" | "short" | "long";

export interface FantasyOptions {
  voice: Voice;
  size: Size;
  /** A capital letter, or an empty text for any. */
  letter: string;
  /** Add a last name, a title or a longer form. */
  full: boolean;
}

export interface FantasyName {
  name: string;
  /** The syllables of the first word, to show how to say it. Empty when it is plain English. */
  parts: readonly string[];
}

type Below = (limit: number) => number;
const words = (text: string) => text.split(" ");

interface Tongue {
  starts: readonly string[];
  middles: readonly string[];
  ends: { any?: readonly string[]; feminine?: readonly string[]; masculine?: readonly string[] };
  /** Two halves of a last name. */
  last?: readonly [readonly string[], readonly string[]];
  /** What goes around the name in its full form. */
  full?: readonly string[];
}

const tongues: Record<Exclude<FantasyKind, "town" | "tavern">, Tongue> = {
  elf: {
    starts: words("Ae Al Ari Bel Cael Cel Dae El Eli Fae Fen Gal Hal Il Ili Lae Lia Lo Mae Mi Nae Nim Ny Or Quel Rae Rin Sae Sil Syl Tae Tha Thal Va Vae Ves Yl Zae"),
    middles: words("la li lo ra re ri ro na ne ni no va ve sha tha the mi me da sa se the"),
    ends: { feminine: words("riel lia wen nia thea lyn rael sha nora lis mira ena ithe wyn nelle"), masculine: words("dor las rion thas mir ron lan dir vor nor thir kor ren dil roth") },
    last: [words("Moon Star Silver Dawn Leaf Wind River Thorn Frost Willow Night Sun Amber Mist"), words("whisper song brook shade bloom gleam walker weaver light fall runner water branch dancer")],
  },
  dwarf: {
    starts: words("Bal Bar Bof Bor Bro Dag Dol Dor Dru Dur Far Gar Gim Glo Gor Gru Hal Hel Hod Jor Kaz Kil Kor Mor Nal Nor Od Orm Ro Skal Storm Thor Thra Tor Ulf Um Var"),
    middles: words("a i o u da di gra ga ri ro mi ne"),
    ends: { feminine: words("da dis hild gra lin ga run dra nis wyn rika"), masculine: words("in im ik rik dur gar grim rin mund dan bur nar din gan") },
    last: [words("Iron Stone Copper Gold Deep Black Hammer Anvil Coal Granite Bronze Flint Ember Barrel"), words("brow beard fist hand delve forge shield foot vein back helm mantle braid grip")],
  },
  orc: {
    starts: words("Az Bol Bra Dro Dur Gash Gla Gog Gra Gro Grum Gul Hur Kar Kra Lug Maz Mog Mug Nar Og Rag Rok Sha Shag Thok Ug Ur Vag Yaz Zog Zug"),
    middles: words("a u o ga gu ra ka zu na ba"),
    ends: { feminine: words("ka sha ra ga na zra tha ba da kha"), masculine: words("bak dush gar goth grak gul mak nak rok rug zak zod thar mog") },
    last: [words("Skull Bone Grim Rust Ash Storm Black Broken Stone Red Iron Thunder Mud War"), words("tusk fang jaw maw hide axe howl scar crusher brand step drum tooth hammer")],
  },
  human: {
    starts: words("Al An Bea Ber Bran Cat Ced Clar Cor Dun Ed El Em Er Fen Gar Ger Har Hel Is Jo Ka Leo Lu Mar Mil Nor Ol Per Ro Ros Sel Tam Theo Ul Vic Wil Wyn"),
    middles: words("a e i o an en ri la li da mi no"),
    ends: { feminine: words("lyn ra beth da na ne sa trice wyn la ina ette"), masculine: words("ric ward mund win bert ren don ton mar gan ris las") },
    last: [words("Ash Black Thorn Hale Winter Raven Green Marsh Wolf Stone Fair Hart Oak Swift"), words("wood ford well croft field more bourne ridge ley ward hurst stead brook march")],
  },
  fairy: {
    starts: words("Be Blu Bri Cli Da Dew El Fa Fi Flo Glim Hum Ivy Ju Li Lu Ma Mi Mo Ni Pe Pip Po Pri Ro Ru Shi Sie Tin Ti Tri Twi Vi Wi Wil Zi"),
    middles: words("la li na ni ri ro mi sa be lo"),
    ends: { feminine: words("belle lia lina nia rose ssa lette la nella wing bee"), masculine: words("kin bin rin fin lo wick dle pin to nop") },
    last: [words("Dew Petal Honey Moth Clover Thistle Bramble Bluebell Acorn Sugar Cobweb Sunbeam Poppy Fern"), words("drop wing dust glow dance puff shine twirl hop whistle spark tail flutter step")],
  },
  dragon: {
    starts: words("Ae Ang Az Bal Dra Er Fa Gor Ign Ka Kry Mal Mor Na Nid Oph Pyr Ra Rha Sar Sek Sha Syr Tha Tia Ur Va Ver Vol Xan Xy Yth Za Zer"),
    middles: words("a i o u ra ri ro ka tha the xi va za ma ne"),
    ends: { any: words("rax thrax gor nir rion vax dros moth gon xis thas ryx zar vyr rath theron syn mar") },
    full: ["the Golden", "the Last", "the Quiet", "the Ash-Winged", "Cloudbreaker", "the Long Winter", "Hoardkeeper", "the Old Flame", "the Unforgiven", "Mountain’s Heart", "the Sleepless", "Dawn-Eater", "the Copper Queen", "Stormcaller", "the Many-Eyed", "of the Drowned Peak"],
  },
  kingdom: {
    starts: words("Al Ar Bel Bryn Cal Car Cor Dal Drav El Er Fal Gal Hal Ist Kal Kor Lor Mal Mer Nor Ost Pel Quor Ras Sel Sol Tal Tor Ul Val Ver Vor Wes Zar"),
    middles: words("a e i o an en or al eth in un ad"),
    ends: { any: words("ia ria mark dor heim gard wyn land mar thia rune vale nor dria mere moor reach") },
    full: ["The Kingdom of", "The Realm of", "The Empire of", "The Free Cities of", "The Duchy of", "The Twin Crowns of", "The Islands of", "The High Court of", "The March of", "The Old Republic of"],
  },
  world: {
    starts: words("Ae Az Cy Dae Ely Eo Fy Gal Hy Il Ka Ly Mi My Ny Oa Ori Oth Pha Qua Rhu Sha Sy Ta Thy Uma Ve Vy Xe Yl Za Zhe"),
    middles: words("la ra na mi ri tha ve lo ro sha ka li ne"),
    ends: { any: words("ra ris thea dara lon mir neth nis rion sia tar vara xis ya dor lume mos") },
    full: ["the Sunken World", "the World of Two Moons", "the Shattered World", "the First World", "the World Below", "the Endless Isles", "the Silent World", "the World Between"],
  },
};

const town = {
  starts: words("Amber Ash Barrow Bramble Bridge Cold Crow Dusk Elder Fern Fox Frost Gold Hazel Heron Iron Juniper King’s Lark Maple Mill Moss North Oak Otter Pine Raven Reed Salt Silver Stone Thorn Under Wether Willow Winter Wolf"),
  ends: words("ford ton bury haven brook watch hollow gate mere wick stead fall moor well bridge field cross wharf"),
  full: ["Old", "Upper", "Lower", "Little", "Great", "New", "Far", "High"],
};

const tavern = {
  starts: words("Amber Bronze Crooked Dancing Dusty Golden Grumpy Howling Jolly Last Laughing Lucky Merry Midnight Moonlit Muddy One-Eyed Painted Quiet Rusty Silver Singing Sleepy Smiling Snoring Tipsy Velvet Wandering Whistling Yawning"),
  ends: words("Badger Barrel Bear Boar Candle Cauldron Crow Dragon Fox Goat Goose Griffin Kettle Lantern Mermaid Mule Otter Owl Pike Pony Ram Rooster Stag Toad Unicorn Wagon Wizard"),
  full: ["Inn", "Tavern", "Alehouse", "Arms", "Rest", "Cellar"],
};

/** Names that already belong to a well-known book, film or game. */
const taken = new Set("odin loki freya arwen elrond legolas galadriel thranduil celeborn haldir gimli gloin balin dwalin thorin durin dori nori ori bofur bombur kili fili oin smaug mordor gondor rohan valinor arnor numenor azog bolg ugluk grishnakh thrall durotan gromm garrosh aragorn boromir faramir eowyn eragon saphira narnia hyrule azeroth tamriel skyrim alduin paarthurnax tyrande malfurion illidan sylvanas tinkerbell silvermist rosetta fawn iridessa maleficent erebor moria elendil".split(" "));

const sayable = (name: string) => !/[^aeiouy]{4,}|[aeiou]{3,}|(.)\1\1|[aeiouy]{4,}/i.test(name) && !/(^|[^a-z])(fag|cum|tit|nig|dik|kok|ass|anal|sex|rape|poo|pee|shit)([^a-z]|$)|shit|fuck|nigg|fagg|cunt|nazi/i.test(name);

/** Where two parts meet, a letter that would stand there twice is written once. */
const fit = (parts: readonly string[]) => parts.map((part, at) => (at && parts[at - 1].at(-1)?.toLowerCase() === part[0] ? part.slice(1) : part)).filter(Boolean);

const startsOf = (kind: FantasyKind) => (kind === "town" ? town.starts : kind === "tavern" ? tavern.starts : tongues[kind].starts);

/** The letters that names of this kind can start with. */
export const lettersFor = (kind: FantasyKind) => [...new Set(startsOf(kind).map((start) => start[0]))].sort();
export const hasVoice = (kind: FantasyKind) => ["elf", "dwarf", "orc", "human", "fairy"].includes(kind);
export const hasSize = (kind: FantasyKind) => kind !== "town" && kind !== "tavern";

/** `turn` picks the title or the long form, so a list does not say "The Kingdom of" five times. */
function fantasyName(kind: FantasyKind, { voice, size, letter, full }: FantasyOptions, below: Below, turn: number): FantasyName {
  const one = <T>(list: readonly T[]) => list[below(list.length)];
  const own = startsOf(kind).filter((start) => !letter || start[0] === letter);
  const starts = own.length ? own : startsOf(kind);

  if (kind === "tavern") return { name: `The ${one(starts)} ${one(tavern.ends)}${full ? ` ${tavern.full[turn % tavern.full.length]}` : ""}`, parts: [] };
  if (kind === "town") {
    const start = one(starts);
    const end = one(town.ends.filter((end) => end !== start.toLowerCase()));
    const name = start.includes("’") ? `${start} ${end[0].toUpperCase()}${end.slice(1)}` : fit([start, end]).join("");
    return { name: full ? `${town.full[turn % town.full.length]} ${name}` : name, parts: [] };
  }

  const tongue = tongues[kind];
  const ends = tongue.ends.any ?? (voice === "any" ? [...tongue.ends.feminine!, ...tongue.ends.masculine!] : tongue.ends[voice]!);
  let parts: string[] = [];
  // The rules throw away some of the names, so it is tried a few times.
  for (let attempt = 0; attempt < 60; attempt++) {
    const middles = size === "short" ? 0 : size === "long" ? 1 + (below(4) === 0 ? 1 : 0) : below(2);
    parts = fit([one(starts), ...Array.from({ length: middles }, () => one(tongue.middles)), one(ends)]);
    const name = parts.join("");
    if (sayable(name) && !taken.has(name.toLowerCase()) && name.length > 3) break;
  }
  const name = parts.join("");
  if (!full) return { name, parts };
  if (tongue.last) {
    const [left, right] = tongue.last;
    const first = one(left);
    return { name: `${name} ${first}${one(right.filter((part) => part !== first.toLowerCase()))}`, parts };
  }
  const around = tongue.full![turn % tongue.full!.length];
  if (kind === "kingdom") return { name: `${around} ${name}`, parts };
  return { name: kind === "world" ? `${name}, ${around}` : `${name} ${around}`, parts };
}

/** A number of different names. */
export function fantasyNames(kind: FantasyKind, options: FantasyOptions, count: number, below: Below): FantasyName[] {
  const names = new Map<string, FantasyName>();
  const from = below(1000);
  for (let attempt = 0; names.size < count && attempt < count * 30; attempt++) {
    const next = fantasyName(kind, options, below, from + attempt);
    names.set(next.name, next);
  }
  return [...names.values()];
}

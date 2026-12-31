"use client";

import { useId, useRef, useState, useSyncExternalStore } from "react";
import { Axe, Beer, Castle, Earth, Flame, House, Leaf, Pickaxe, Sparkles, Sword } from "lucide-react";

import { useGameKeys } from "@/components/games/controls";
import { GamePage, Keys } from "@/components/games/frame";
import { NameStage } from "@/components/generators/name-stage";
import { Chips, type ChipOption } from "@/components/generators/parts";
import { KeptPanel, useFavorites } from "@/components/generators/saved";
import { Segmented, Setting } from "@/components/image/fields";
import { NativeSelect } from "@/components/ui/native-select";
import { Switch } from "@/components/ui/switch";
import { play } from "@/lib/games/sounds";
import { fantasyNames, hasSize, hasVoice, lettersFor, type FantasyKind, type FantasyName, type FantasyOptions, type Size, type Voice } from "@/lib/generators/fantasy";
import { randomBelow } from "@/lib/random";

const kinds: readonly ChipOption<FantasyKind>[] = [
  { value: "elf", label: "Elf", icon: Leaf },
  { value: "dwarf", label: "Dwarf", icon: Pickaxe },
  { value: "orc", label: "Orc", icon: Axe },
  { value: "human", label: "Human", icon: Sword },
  { value: "fairy", label: "Fairy", icon: Sparkles },
  { value: "dragon", label: "Dragon", icon: Flame },
  { value: "town", label: "Town", icon: House },
  { value: "kingdom", label: "Kingdom", icon: Castle },
  { value: "tavern", label: "Tavern", icon: Beer },
  { value: "world", label: "World", icon: Earth },
];
const COUNT = 12;
const extra: Record<FantasyKind, string> = {
  elf: "Last name",
  dwarf: "Last name",
  orc: "Last name",
  human: "Last name",
  fairy: "Last name",
  dragon: "Title",
  town: "Old, Upper, New…",
  kingdom: "Long form",
  tavern: "Inn, Arms, Rest…",
  world: "Byname",
};

const never = () => () => undefined;

/** Names for characters, places and worlds. They are put together here, so there is no list to run out of. */
export function FantasyNames() {
  // Chance starts in the browser. The server sends the page without names.
  const ready = useSyncExternalStore(never, () => true, () => false);
  return ready ? <Names /> : <div className="min-h-170 rounded-panel border border-input bg-card" />;
}

function Names() {
  const id = useId();
  const [kind, setKind] = useState<FantasyKind>("elf");
  const [options, setOptions] = useState<FantasyOptions>({ voice: "any", size: "any", letter: "", full: false });
  const [list, setList] = useState<{ round: number; names: readonly FantasyName[] }>(() => ({ round: 0, names: fantasyNames("elf", options, COUNT, randomBelow) }));
  const [chosen, setChosen] = useState(0);
  const favorites = useFavorites("allfreetools.fantasy-names");
  const area = useRef<HTMLDivElement>(null);
  const letters = lettersFor(kind);

  function make(nextKind = kind, change: Partial<FantasyOptions> = {}) {
    const next = { ...options, ...change };
    // Not every kind has names for every letter.
    if (next.letter && !lettersFor(nextKind).includes(next.letter)) next.letter = "";
    setKind(nextKind);
    setOptions(next);
    setList({ round: list.round + 1, names: fantasyNames(nextKind, next, COUNT, randomBelow) });
    setChosen(0);
    play("tap", { speed: 1.25 });
  }

  useGameKeys(area, (key, event) => {
    if (key === " ") {
      if (!event.repeat) make();
    } else if (key === "ArrowDown" || key === "ArrowRight") setChosen((chosen + 1) % list.names.length);
    else if (key === "ArrowUp" || key === "ArrowLeft") setChosen((chosen + list.names.length - 1) % list.names.length);
    else return false;
  });

  const parts = list.names[chosen]?.parts ?? [];
  return (
    <GamePage
      sample={() => play("tap", { speed: 1.25 })}
      options={
        <>
          <Chips label="Kind of name" value={kind} onChange={(value) => make(value)} options={kinds} className="md:flex-1" />
          <div className="order-1 flex basis-full flex-wrap items-center gap-3">
            {hasVoice(kind) && (
              <Segmented<Voice>
                label="Sound of the name"
                value={options.voice}
                onChange={(voice) => make(kind, { voice })}
                options={[
                  { value: "any", label: "Any" },
                  { value: "feminine", label: "Feminine" },
                  { value: "masculine", label: "Masculine" },
                ]}
                className="max-sm:basis-full sm:w-76"
              />
            )}
            {hasSize(kind) && (
              <Segmented<Size>
                label="Length"
                value={options.size}
                onChange={(size) => make(kind, { size })}
                options={[
                  { value: "any", label: "Any length" },
                  { value: "short", label: "Short" },
                  { value: "long", label: "Long" },
                ]}
                className="max-sm:basis-full sm:w-72"
              />
            )}
            <NativeSelect aria-label="First letter" value={options.letter} onChange={(event) => make(kind, { letter: event.target.value })} className="w-40 max-sm:flex-1">
              <option value="">Any letter</option>
              {letters.map((letter) => (
                <option key={letter} value={letter}>
                  Starts with {letter}
                </option>
              ))}
            </NativeSelect>
            <span className="flex h-11 items-center gap-2.5 text-sm font-medium">
              <Switch id={id} checked={options.full} onCheckedChange={(full) => make(kind, { full })} />
              <label htmlFor={id} className="cursor-pointer">
                {extra[kind]}
              </label>
            </span>
          </div>
        </>
      }
      stage={
        <div ref={area}>
          <NameStage
            round={list.round}
            items={list.names}
            chosen={chosen}
            onChoose={setChosen}
            favorites={favorites}
            more="New names"
            onMore={() => make()}
            below={
              parts.length > 1 && (
                <p className="mt-4 text-h4 text-muted-foreground">
                  <span className="sr-only">Say it in parts: </span>
                  {parts.join(" · ")}
                </p>
              )
            }
          />
        </div>
      }
      side={
        <>
          <Setting title="How the names are made">
            <p className="text-muted-foreground">Each people has its own beginnings, middles and endings. Three soft syllables make an elf, two hard ones make a dwarf. The dots under a name show where one part ends and the next begins.</p>
          </Setting>
          <div className="border-t pt-5 max-lg:hidden pointer-coarse:hidden">
            <Keys
              rows={[
                [["Space"], "New names"],
                [["↑", "↓"], "Go through the list"],
              ]}
            />
          </div>
        </>
      }
    >
      <KeptPanel title="Names you kept" empty="Tap the heart under a name to keep it here, in this browser." favorites={favorites} />
    </GamePage>
  );
}

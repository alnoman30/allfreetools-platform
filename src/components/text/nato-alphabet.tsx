"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Square, Volume2 } from "lucide-react";

import { Segmented, Setting, ToggleRow } from "@/components/image/fields";
import { Panel } from "@/components/money/parts";
import { card, CopyCta } from "@/components/text/parts";
import { Button } from "@/components/ui/button";
import { layout } from "@/components/units/parts";
import { alphabet, numbers, spell, unspell, type AlphabetName, type Spelled } from "@/lib/text/spelling";
import { cn } from "@/lib/utils";

const names: Record<AlphabetName, string> = { nato: "International", police: "US police" };
const examples = ["Smith", "KLM 645", "alex@mail.com"];
const never = () => () => undefined;
/** Voices are part of the device. A few browsers have none. */
const useVoice = () => useSyncExternalStore(never, () => "speechSynthesis" in window, () => false);

/** Spells a word for the phone or the radio, and says it. */
export function NatoAlphabet() {
  const [text, setText] = useState("");
  const [name, setName] = useState<AlphabetName>("nato");
  const [polite, setPolite] = useState(false);
  const [heard, setHeard] = useState<string>();
  const voice = useVoice();
  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  const back = unspell(text);
  const words = spell(back ?? text, name);
  const flat = words.flat();
  const line = (word: readonly Spelled[]) => word.map((sign) => (polite && sign.word && /[A-Z]/.test(sign.letter) ? `${sign.letter} as in ${sign.word}` : (sign.word ?? sign.letter))).join(polite ? ", " : " ");
  const result = back ?? words.map(line).join(polite ? "\n" : " · ");

  function say(signs: readonly (Spelled & { key: string })[]) {
    const { speechSynthesis } = window;
    speechSynthesis.cancel();
    if (heard) return setHeard(undefined);
    signs.forEach((sign, index) => {
      const speech = new SpeechSynthesisUtterance(sign.word ?? sign.letter);
      speech.lang = "en-US";
      speech.rate = 0.9;
      speech.onstart = () => setHeard(sign.key);
      speech.onend = () => index === signs.length - 1 && setHeard(undefined);
      speech.onerror = () => setHeard(undefined);
      speechSynthesis.speak(speech);
    });
  }
  const all = words.flatMap((word, wordIndex) => word.map((sign, index) => ({ ...sign, key: `${wordIndex}-${index}` })));

  return (
    <div className={layout.page}>
      <div className={card}>
        <label htmlFor="nato-text" className="mb-2 block text-sm font-medium">
          What do you want to spell?
        </label>
        <input
          id="nato-text"
          value={text}
          maxLength={200}
          autoComplete="off"
          spellCheck={false}
          placeholder="A name, a code or an email address"
          onChange={(event) => {
            window.speechSynthesis?.cancel();
            setHeard(undefined);
            setText(event.target.value);
          }}
          className="h-14 w-full rounded-control border border-input bg-background px-4 text-lead transition-colors duration-120 placeholder:text-tertiary hover:border-brand-line"
        />
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-muted-foreground">Try</span>
          {examples.map((example) => (
            <button key={example} type="button" aria-pressed={text === example} onClick={() => setText(example)} className="h-9 rounded-control border border-border px-3 font-medium transition-colors duration-120 hover:border-brand-line aria-pressed:border-brand-line aria-pressed:bg-brand-tint aria-pressed:text-brand-text">
              {example}
            </button>
          ))}
        </div>

        <div aria-live="polite" className="mt-5 grid min-h-48 rounded-panel bg-brand-tint p-4 sm:p-6">
          {back ? (
            <div className="grid place-content-center text-center">
              <p className="text-sm text-muted-foreground">Your code words mean</p>
              <p className="mt-2 text-[clamp(2.5rem,8vw,4.5rem)] leading-none font-semibold tracking-[0.04em] wrap-anywhere">{back}</p>
            </div>
          ) : flat.length ? (
            <div className="flex flex-wrap content-start gap-x-8 gap-y-5">
              {words.map((word, wordIndex) => (
                <ol key={wordIndex} className="flex flex-wrap gap-2">
                  {word.map((sign, index) => {
                    const here = heard === `${wordIndex}-${index}`;
                    return (
                      <li key={index} className={cn("grid min-w-[5.25rem] content-start justify-items-center rounded-control px-2 pt-3 sm:min-w-24 sm:px-3 pb-3.5 transition-colors duration-200", here ? "bg-amber text-on-amber" : "bg-card")}>
                        <span className={cn("text-[2.25rem] leading-11 font-semibold", !here && "text-brand-text")}>{sign.letter}</span>
                        <span className="font-medium">{sign.word ?? "–"}</span>
                        {sign.said && <span className={cn("mt-0.5 text-[0.75rem] leading-4", here ? "" : "text-tertiary")}>{sign.said.toLowerCase()}</span>}
                      </li>
                    );
                  })}
                </ol>
              ))}
            </div>
          ) : (
            <p className="grid place-content-center text-center text-muted-foreground">
              Each letter gets a word, so nobody mixes up B and D.
              <span className="mt-1 block">You can also type Alfa Bravo to go back.</span>
            </p>
          )}
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          <CopyCta text={flat.length ? result : undefined}>{back ? "Copy the letters" : "Copy the words"}</CopyCta>
          {voice && (
            <Button variant="outline" disabled={!flat.length} onClick={() => say(all)}>
              {heard ? <Square className="fill-current" /> : <Volume2 strokeWidth={1.75} />}
              {heard ? "Stop" : "Say it"}
            </Button>
          )}
        </div>
      </div>

      <div className="rounded-panel border border-input bg-card p-5">
        <Setting title="Alphabet" hint={name === "nato" ? "For airlines, ships, the military and most call centers." : "Adam, Boy, Charles. Many police departments in the US still use it."}>
          <Segmented<AlphabetName> label="Alphabet" value={name} onChange={setName} options={(["nato", "police"] as const).map((value) => ({ value, label: names[value] }))} />
        </Setting>
        <Setting title="For a phone call">
          <ToggleRow label="Copy it as a sentence" note={`Like “S as in ${name === "nato" ? "Sierra" : "Sam"}”`} checked={polite} onChange={setPolite} />
        </Setting>
      </div>

      <div className="min-w-0 lg:col-span-2">
        <Panel id="alphabet" title={name === "nato" ? "The NATO alphabet, A to Z" : "The US police alphabet, A to Z"} hint={voice ? "Tap a letter to hear it." : undefined}>
          <ul className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(10.5rem,1fr))] gap-2">
            {[...alphabet(name), ...numbers(name)].map((sign) => {
              const key = `chart-${sign.letter}`;
              return (
                <li key={sign.letter}>
                  <button type="button" disabled={!voice} onClick={() => say([{ ...sign, key }])} className={cn("flex h-15 w-full items-center gap-3 rounded-control border px-3 text-left transition-colors duration-120", heard === key ? "border-amber bg-amber/25" : "border-border enabled:hover:border-brand-line enabled:hover:bg-brand-tint")}>
                    <span className="w-7 text-center text-h3 font-semibold text-brand-text">{sign.letter}</span>
                    <span className="min-w-0 leading-5">
                      <span className="block font-medium">{sign.word}</span>
                      {sign.said && <span className="block text-[0.75rem] leading-4 text-tertiary">{sign.said.toLowerCase()}</span>}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Panel>
      </div>
    </div>
  );
}

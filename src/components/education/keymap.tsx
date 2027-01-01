import { cn } from "@/lib/utils";

type KeyPair = readonly [code: string, name: string];
const keysOf = (kind: "Key" | "Digit", names: string, ...rest: KeyPair[]): KeyPair[] => [...[...names].map((name): KeyPair => [`${kind}${name}`, name]), ...rest];

/** The keys that type something, row by row. Each row begins a little further to the right. */
const rows: readonly { from: number; keys: readonly KeyPair[] }[] = [
  { from: 0, keys: keysOf("Digit", "1234567890", ["Minus", "-"], ["Equal", "="]) },
  { from: 0.5, keys: keysOf("Key", "QWERTYUIOP", ["BracketLeft", "["], ["BracketRight", "]"]) },
  { from: 0.75, keys: keysOf("Key", "ASDFGHJKL", ["Semicolon", ";"], ["Quote", "'"]) },
  { from: 1.25, keys: keysOf("Key", "ZXCVBNM", ["Comma", ","], ["Period", "."], ["Slash", "/"]) },
];

const fingers: readonly (readonly [keys: string, name: string])[] = [
  ["1QAZ", "left little finger"],
  ["2WSX", "left ring finger"],
  ["3EDC", "left middle finger"],
  ["45RTFGVB", "left index finger"],
  ["67YUHJNM", "right index finger"],
  ["8IK,", "right middle finger"],
  ["9OL.", "right ring finger"],
  ["0-=P[];'/", "right little finger"],
];
const names = new Map<string, string>([...rows.flatMap((row) => row.keys), ["Space", "Space"]]);
export const keyName = (code: string) => names.get(code) ?? code;

/** "T with the left index finger" */
export function sayKey({ code, shift }: { code: string; shift: boolean }) {
  if (code === "Backspace") return "Go back and correct it";
  if (code === "Space") return "Space with a thumb";
  const name = keyName(code);
  const finger = fingers.find(([keys]) => keys.includes(name))?.[1];
  return `${shift ? "Shift and " : ""}${name}${finger ? ` with the ${finger}` : ""}`;
}

/** A quiet keyboard, drawn with thin lines. It shows the next key, or how often each key was missed. */
export function KeyMap({ next, heat, numbers, className }: { next?: { code: string; shift: boolean }; /** How often each key was missed, with 0 for those that were always right. */ heat?: ReadonlyMap<string, number>; /** With the row of digits. */ numbers?: boolean; className?: string }) {
  const look = (code: string) => {
    const missed = heat?.get(code);
    if (next?.code === code) return "border-amber bg-amber text-on-amber";
    if (missed === undefined) return heat ? "border-border text-tertiary/60" : "border-border text-muted-foreground";
    if (!missed) return "border-brand-line/35 bg-brand-tint text-brand-text";
    return missed > 2 ? "border-[#c2261a] bg-[#c2261a] text-white" : "border-[#e9a79f] bg-error-soft text-error";
  };
  const key = "grid h-(--k) place-items-center rounded-[calc(var(--k)*0.16)] border font-medium transition-colors duration-100";
  return (
    <div aria-hidden className={cn("@container mx-auto w-full max-w-150", className)}>
      <div className="mx-auto grid w-max gap-[calc(var(--k)*0.12)] text-[calc(var(--k)*0.36)] leading-none [--k:min(2.75rem,calc(100cqw/14.2))]">
        {rows.slice(numbers ? 0 : 1).map((row) => (
          <div key={row.from} className="flex gap-[calc(var(--k)*0.12)]" style={{ paddingLeft: `calc(var(--k) * ${(row.from - (numbers ? 0 : 0.5)) * 1.12})` }}>
            {row.keys.map(([code, name]) => (
              <span key={code} data-key={code} className={cn(key, "relative w-(--k)", look(code))}>
                {name}
                {(code === "KeyF" || code === "KeyJ") && <span className="absolute bottom-[14%] h-px w-[26%] bg-current opacity-60" />}
              </span>
            ))}
          </div>
        ))}
        <div style={{ paddingLeft: `calc(var(--k) * ${(numbers ? 3 : 2.5) * 1.12})` }}>
          <span data-key="Space" className={cn(key, "w-[calc(var(--k)*6)]", look("Space"))} />
        </div>
      </div>
    </div>
  );
}

/** What the tester knows about the keys. It works without React and without a page. */

/** Two presses of one key within this time are one press that was counted twice. Fingers need more than 60 ms. */
export const TWICE_WITHIN = 50;
/** The same, from letting go to the next press. */
export const BOUNCE_WITHIN = 20;
/** After this time, a key that is still down may be stuck. */
export const STUCK_AFTER = 8000;

export interface KeyRecord {
  presses: number;
  /** How often one press was counted twice. */
  twice: number;
  downAt: number;
  upAt: number;
}

export interface Press {
  id: number;
  code: string;
  key: string;
  keyCode: number;
  at: number;
  /** Milliseconds from press to release. */
  held?: number;
}

export interface TestState {
  keys: Readonly<Record<string, KeyRecord>>;
  /** In the order in which they went down. */
  down: readonly string[];
  /** The most keys at once, and the same without Shift, Ctrl, Alt and Win. */
  most: number;
  mostPlain: number;
  /** The newest first. */
  recent: readonly Press[];
  /** The groups of keys that were seen together. */
  passed: readonly string[];
}

export const fresh: TestState = { keys: {}, down: [], most: 0, mostPlain: 0, recent: [], passed: [] };

const RECENT = 6;

export const isModifier = (code: string) => /^(Shift|Control|Alt|Meta)(Left|Right)$/.test(code);

/** Keys that some keyboards cannot see together. None of them closes a tab or a window. */
export const groups = [
  { id: "run", name: "Run and jump", keys: ["KeyW", "KeyA", "ShiftLeft", "Space"] },
  { id: "arrows", name: "Arrows and space", keys: ["ArrowUp", "ArrowLeft", "Space"] },
  { id: "near", name: "Six that are close", keys: ["KeyQ", "KeyW", "KeyE", "KeyA", "KeyS", "KeyD"] },
  { id: "hands", name: "Both hands", keys: ["KeyS", "KeyD", "KeyF", "KeyJ", "KeyK", "KeyL"] },
] as const;

export type TestEvent =
  | { type: "press"; code: string; key: string; keyCode: number; at: number }
  | { type: "release"; code: string; at: number }
  /** The page can no longer tell whether these keys are down. */
  | { type: "forget"; codes?: readonly string[] }
  | { type: "reset" };

export function step(state: TestState, event: TestEvent): TestState {
  switch (event.type) {
    case "reset":
      return fresh;
    case "forget": {
      const { codes } = event;
      const down = codes ? state.down.filter((code) => !codes.includes(code)) : [];
      return down.length === state.down.length ? state : { ...state, down };
    }
    case "release": {
      const { code, at } = event;
      const record = state.keys[code];
      if (!record || !state.down.includes(code)) return state;
      const press = state.recent.find((one) => one.code === code);
      return {
        ...state,
        keys: { ...state.keys, [code]: { ...record, upAt: at } },
        down: state.down.filter((other) => other !== code),
        recent: state.recent.map((one) => (one === press ? { ...one, held: Math.max(0, at - record.downAt) } : one)),
      };
    }
    case "press": {
      const { code, key, keyCode, at } = event;
      const before = state.keys[code];
      const again = before !== undefined && (at - before.downAt < TWICE_WITHIN || (before.upAt > before.downAt && at - before.upAt < BOUNCE_WITHIN));
      const down = state.down.includes(code) ? state.down : [...state.down, code];
      const passed = groups.filter((group) => !state.passed.includes(group.id) && group.keys.every((one) => down.includes(one))).map((group) => group.id);
      return {
        keys: { ...state.keys, [code]: { presses: (before?.presses ?? 0) + 1, twice: (before?.twice ?? 0) + (again ? 1 : 0), downAt: at, upAt: before?.upAt ?? -1 } },
        down,
        most: Math.max(state.most, down.length),
        mostPlain: Math.max(state.mostPlain, down.filter((one) => !isModifier(one)).length),
        recent: [{ id: (state.recent[0]?.id ?? 0) + 1, code, key, keyCode, at }, ...state.recent].slice(0, RECENT),
        passed: passed.length ? [...state.passed, ...passed] : state.passed,
      };
    }
  }
}

const named: Record<string, string> = { " ": "Space", Meta: "MetaLeft" };
const symbols: Record<string, string> = { "`": "Backquote", "-": "Minus", "=": "Equal", "[": "BracketLeft", "]": "BracketRight", "\\": "Backslash", ";": "Semicolon", "'": "Quote", ",": "Comma", ".": "Period", "/": "Slash" };

/** The place of a key. Some phones only say what it types, and then the American layout has to do. */
export function codeOf({ code, key, location }: Pick<KeyboardEvent, "code" | "key" | "location">): string | undefined {
  if (code && code !== "Unidentified") return code === "OSLeft" || code === "OSRight" ? code.replace("OS", "Meta") : code;
  if (!key || key === "Unidentified" || key === "Process") return;
  if (/^[a-z]$/i.test(key)) return `Key${key.toUpperCase()}`;
  if (/^\d$/.test(key)) return `${location === 3 ? "Numpad" : "Digit"}${key}`;
  if (/^(Shift|Control|Alt|Meta)$/.test(key)) return `${key}${location === 2 ? "Right" : "Left"}`;
  return symbols[key] ?? named[key] ?? (key.length > 1 ? key : undefined);
}

import type { System } from "./layouts";

export interface KeyName {
  /** On the key. */
  label: string;
  /** On the key when it is small. */
  short?: string;
  /** The second sign of a key, above the first one. */
  upper?: string;
  /** In a sentence or a list. */
  name: string;
}

const signs: Record<string, readonly [label: string, upper: string]> = {
  Backquote: ["`", "~"],
  Digit1: ["1", "!"],
  Digit2: ["2", "@"],
  Digit3: ["3", "#"],
  Digit4: ["4", "$"],
  Digit5: ["5", "%"],
  Digit6: ["6", "^"],
  Digit7: ["7", "&"],
  Digit8: ["8", "*"],
  Digit9: ["9", "("],
  Digit0: ["0", ")"],
  Minus: ["-", "_"],
  Equal: ["=", "+"],
  BracketLeft: ["[", "{"],
  BracketRight: ["]", "}"],
  Backslash: ["\\", "|"],
  Semicolon: [";", ":"],
  Quote: ["'", '"'],
  Comma: [",", "<"],
  Period: [".", ">"],
  Slash: ["/", "?"],
};

/** Label, short label, name. */
type Entry = readonly [label: string, short?: string, name?: string];

const windows: Record<string, Entry> = {
  Escape: ["Esc"],
  Backspace: ["Backspace", "Back"],
  Tab: ["Tab"],
  CapsLock: ["Caps Lock", "Caps"],
  Enter: ["Enter"],
  ShiftLeft: ["Shift", undefined, "Left Shift"],
  ShiftRight: ["Shift", undefined, "Right Shift"],
  ControlLeft: ["Ctrl", undefined, "Left Ctrl"],
  ControlRight: ["Ctrl", undefined, "Right Ctrl"],
  AltLeft: ["Alt", undefined, "Left Alt"],
  AltRight: ["Alt", undefined, "Right Alt"],
  MetaLeft: ["Win", undefined, "Left Windows key"],
  MetaRight: ["Win", undefined, "Right Windows key"],
  ContextMenu: ["Menu", undefined, "Menu key"],
  Space: ["Space", undefined, "Space bar"],
  Fn: ["Fn"],
  PrintScreen: ["PrtSc", "Prt", "Print Screen"],
  ScrollLock: ["ScrLk", "Scr", "Scroll Lock"],
  Pause: ["Pause", "Pse"],
  Insert: ["Insert", "Ins"],
  Delete: ["Delete", "Del"],
  Home: ["Home", "Hm"],
  End: ["End"],
  PageUp: ["PgUp", "Up", "Page Up"],
  PageDown: ["PgDn", "Dn", "Page Down"],
  ArrowUp: ["↑", undefined, "Up arrow"],
  ArrowDown: ["↓", undefined, "Down arrow"],
  ArrowLeft: ["←", undefined, "Left arrow"],
  ArrowRight: ["→", undefined, "Right arrow"],
  NumLock: ["Num", undefined, "Num Lock"],
  NumpadDivide: ["/", undefined, "Number pad /"],
  NumpadMultiply: ["*", undefined, "Number pad *"],
  NumpadSubtract: ["-", undefined, "Number pad -"],
  NumpadAdd: ["+", undefined, "Number pad +"],
  NumpadEqual: ["=", undefined, "Number pad ="],
  NumpadDecimal: [".", undefined, "Number pad ."],
  NumpadEnter: ["Enter", "Ent", "Number pad Enter"],
};

const mac: Record<string, Entry> = {
  Escape: ["esc", undefined, "Esc"],
  Backspace: ["delete", "del", "Delete"],
  Tab: ["tab", undefined, "Tab"],
  CapsLock: ["caps lock", "caps", "Caps Lock"],
  Enter: ["return", "ret", "Return"],
  ShiftLeft: ["shift", undefined, "Left Shift"],
  ShiftRight: ["shift", undefined, "Right Shift"],
  ControlLeft: ["control", "ctrl", "Left Control"],
  ControlRight: ["control", "ctrl", "Right Control"],
  AltLeft: ["option", "opt", "Left Option"],
  AltRight: ["option", "opt", "Right Option"],
  MetaLeft: ["command", "cmd", "Left Command"],
  MetaRight: ["command", "cmd", "Right Command"],
  Fn: ["fn"],
  TouchID: ["Touch ID", "ID"],
  Delete: ["delete", "del", "Forward Delete"],
  Home: ["home", "hm", "Home"],
  End: ["end", undefined, "End"],
  PageUp: ["pg up", "up", "Page Up"],
  PageDown: ["pg dn", "dn", "Page Down"],
  NumLock: ["clear", "clr", "Clear"],
  NumpadEnter: ["enter", "ent", "Number pad Enter"],
};

/** Keys that are on some keyboards, but not on the drawing. */
const others: Record<string, string> = {
  IntlBackslash: "Extra key next to Left Shift",
  IntlRo: "Extra key next to Right Shift",
  IntlYen: "Yen key",
  AudioVolumeUp: "Volume up",
  AudioVolumeDown: "Volume down",
  AudioVolumeMute: "Mute",
  VolumeUp: "Volume up",
  VolumeDown: "Volume down",
  VolumeMute: "Mute",
  MediaPlayPause: "Play and pause",
  MediaTrackNext: "Next track",
  MediaTrackPrevious: "Previous track",
  MediaStop: "Stop",
  LaunchMail: "Mail",
  LaunchApp1: "My computer",
  LaunchApp2: "Calculator",
  // Windows laptops send this one together with Shift and the Windows key.
  F23: "Copilot key (F23)",
};

export function nameOf(code: string, system: System): KeyName {
  const sign = signs[code];
  if (sign) return { label: sign[0], upper: sign[1], name: sign[0] };
  const entry = (system === "mac" ? mac[code] : undefined) ?? windows[code];
  if (entry) return { label: entry[0], short: entry[1], name: entry[2] ?? entry[0] };
  const [, letter] = /^Key(\w)$/.exec(code) ?? [];
  if (letter) return { label: letter, name: letter };
  const [, digit] = /^Numpad(\d)$/.exec(code) ?? [];
  if (digit) return { label: digit, name: `Number pad ${digit}` };
  const name = others[code] ?? code.replace(/([a-z])([A-Z\d])/g, "$1 $2");
  return { label: name, name };
}

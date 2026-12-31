/** The keyboards that can be drawn. Keys go by their place, as in `KeyboardEvent.code`. */

export type System = "windows" | "mac";
export type Size = "full" | "compact" | "laptop";

export interface Cap {
  code: string;
  /** Place and size, counted in normal keys. */
  x: number;
  y: number;
  w: number;
  h: number;
}

/** A group of keys. On a phone, the groups go below each other. */
export interface Block {
  id: "main" | "arrows" | "pad";
  width: number;
  caps: readonly Cap[];
}

export interface Layout {
  width: number;
  height: number;
  blocks: readonly Block[];
}

/** Keys that work inside the keyboard itself. No browser ever hears of them. */
export const silent: ReadonlySet<string> = new Set(["Fn", "TouchID"]);

/** "Tab:1.5" is a wide key, "NumpadAdd:1x2" a tall one, and "_0.5" an empty space. */
function row(y: number, keys: string, { height = 1, from = 0 } = {}): Cap[] {
  let x = from;
  return keys.split(" ").flatMap((key) => {
    if (key[0] === "_") {
      x += Number(key.slice(1));
      return [];
    }
    const [code, size = "1"] = key.split(":");
    const [w, h = height] = size.split("x").map(Number);
    const cap = { code, x, y, w, h };
    x += w;
    return [cap];
  });
}

const F = "F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12";
const numbers = "Backquote Digit1 Digit2 Digit3 Digit4 Digit5 Digit6 Digit7 Digit8 Digit9 Digit0 Minus Equal";
const top = "Tab:1.5 KeyQ KeyW KeyE KeyR KeyT KeyY KeyU KeyI KeyO KeyP BracketLeft BracketRight";
const home = "CapsLock:1.75 KeyA KeyS KeyD KeyF KeyG KeyH KeyJ KeyK KeyL Semicolon Quote";
const bottom = "ShiftLeft:2.25 KeyZ KeyX KeyC KeyV KeyB KeyN KeyM Comma Period Slash";

/** The four rows with the letters. The keys at the right end differ. */
const letters = (y: number, ends: readonly [string, string, string, string]) => [numbers, top, home, bottom].flatMap((keys, index) => row(y + index, `${keys} ${ends[index]}`));
const windowsEnds = ["Backspace:2", "Backslash:1.5", "Enter:2.25", "ShiftRight:2.75"] as const;
const macEnds = ["Backspace:1.5", "Backslash", "Enter:1.75", "ShiftRight:2.25"] as const;

/** Four arrows in the space of three keys, as on most laptops. */
const smallArrows = (x: number, y: number) => [...row(y, `ArrowUp`, { height: 0.5, from: x + 1 }), ...row(y + 0.5, "ArrowLeft ArrowDown ArrowRight", { height: 0.5, from: x })];

const windowsMain: Block = {
  id: "main",
  width: 15,
  caps: [
    ...row(0, "Escape _1 F1 F2 F3 F4 _0.5 F5 F6 F7 F8 _0.5 F9 F10 F11 F12"),
    ...letters(1.25, windowsEnds),
    ...row(5.25, "ControlLeft:1.25 MetaLeft:1.25 AltLeft:1.25 Space:6.25 AltRight:1.25 MetaRight:1.25 ContextMenu:1.25 ControlRight:1.25"),
  ],
};

const arrows = (rows: readonly [string, string, string]): Block => ({
  id: "arrows",
  width: 3,
  caps: [...row(0, rows[0]), ...row(1.25, rows[1]), ...row(2.25, rows[2]), ...row(4.25, "_1 ArrowUp"), ...row(5.25, "ArrowLeft ArrowDown ArrowRight")],
});
const windowsArrows = arrows(["PrintScreen ScrollLock Pause", "Insert Home PageUp", "Delete End PageDown"]);

const layouts: Record<System, Partial<Record<Size, Layout>>> = {
  windows: {
    full: {
      width: 22.5,
      height: 6.25,
      blocks: [
        windowsMain,
        windowsArrows,
        {
          id: "pad",
          width: 4,
          caps: [
            ...row(1.25, "NumLock NumpadDivide NumpadMultiply NumpadSubtract"),
            ...row(2.25, "Numpad7 Numpad8 Numpad9 NumpadAdd:1x2"),
            ...row(3.25, "Numpad4 Numpad5 Numpad6"),
            ...row(4.25, "Numpad1 Numpad2 Numpad3 NumpadEnter:1x2"),
            ...row(5.25, "Numpad0:2 NumpadDecimal"),
          ],
        },
      ],
    },
    compact: { width: 18.25, height: 6.25, blocks: [windowsMain, windowsArrows] },
    laptop: {
      width: 15,
      height: 5.75,
      blocks: [
        {
          id: "main",
          width: 15,
          caps: [
            ...row(0, `Escape:1.5 ${F} Delete:1.5`, { height: 0.75 }),
            ...letters(0.75, windowsEnds),
            ...row(4.75, "ControlLeft:1.25 Fn MetaLeft AltLeft:1.25 Space:5 AltRight:1.25 ControlRight:1.25"),
            ...smallArrows(12, 4.75),
          ],
        },
      ],
    },
  },
  mac: {
    full: {
      width: 22,
      height: 6.25,
      blocks: [
        {
          id: "main",
          width: 14.5,
          caps: [
            ...row(0, `Escape:1.5 ${F} TouchID`),
            ...letters(1.25, macEnds),
            ...row(5.25, "ControlLeft:1.5 AltLeft:1.25 MetaLeft:1.5 Space:6 MetaRight:1.5 AltRight:1.25 ControlRight:1.5"),
          ],
        },
        arrows(["F13 F14 F15", "Fn Home PageUp", "Delete End PageDown"]),
        {
          id: "pad",
          width: 4,
          caps: [
            ...row(0, "F16 F17 F18 F19"),
            ...row(1.25, "NumLock NumpadEqual NumpadDivide NumpadMultiply"),
            ...row(2.25, "Numpad7 Numpad8 Numpad9 NumpadSubtract"),
            ...row(3.25, "Numpad4 Numpad5 Numpad6 NumpadAdd"),
            ...row(4.25, "Numpad1 Numpad2 Numpad3 NumpadEnter:1x2"),
            ...row(5.25, "Numpad0:2 NumpadDecimal"),
          ],
        },
      ],
    },
    laptop: {
      width: 14.5,
      height: 5.75,
      blocks: [
        {
          id: "main",
          width: 14.5,
          caps: [
            ...row(0, `Escape:1.5 ${F} TouchID`, { height: 0.75 }),
            ...letters(0.75, macEnds),
            ...row(4.75, "Fn ControlLeft AltLeft MetaLeft:1.25 Space:5 MetaRight:1.25 AltRight"),
            ...smallArrows(11.5, 4.75),
          ],
        },
      ],
    },
  },
};

/** A Mac has no size without the number pad that differs from the laptop. */
export const sizesOf = (system: System) => (["full", "compact", "laptop"] as const).filter((size) => layouts[system][size]);

export const getLayout = (system: System, size: Size): Layout => layouts[system][size] ?? layouts[system].laptop!;

/** All keys of a keyboard that a browser can hear. */
export const testable = (layout: Layout) => layout.blocks.flatMap((block) => block.caps.map((cap) => cap.code)).filter((code) => !silent.has(code));

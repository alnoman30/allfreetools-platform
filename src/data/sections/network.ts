import type { PageSections } from "../types";

export const networkSections: Record<string, PageSections> = {
  "network-web/keyboard-tester": {
    intro:
      "Is a key dead, or is it the program? This free keyboard tester shows it in a minute. Press the keys one by one. Those that work take on color on the drawing, and the ones that stay white did not answer. It also finds keys that type twice or stay stuck, and shows how many keys your keyboard sees at once. There is nothing to install, and your key presses are not recorded.",
    how: ["How to test a keyboard in three steps", "Choose your keyboard, press each key once, and look for the ones that stay white. The test starts with your first key."],
    features: ["Features of our free keyboard tester", "Every key, one picture, and a clear answer."],
    why: {
      title: "Benefits of testing your keyboard",
      points: [
        ["You know what is broken", "one dead key is a small repair, and a whole row points to the cable or the board."],
        ["Before you buy", "a used laptop can be checked in front of the seller."],
        ["Before you pay for a repair", "if all keys work here, the cause is a setting or a program."],
      ],
    },
    here: {
      title: "Benefits of using this tester",
      points: [
        ["Shows the missing keys", "say that you pressed them all, and the silent ones turn red."],
        ["Finds double typing", "two presses less than 50 milliseconds apart are marked."],
        ["Takes all keys", "Tab, the space bar and F5 are tested and do not move the page."],
        ["Private and free", "what you press stays on the page and is gone when you close it."],
      ],
    },
    uses: {
      title: "When to test a keyboard",
      lead: "Four common cases, and what to look for.",
      items: [
        ["laptop", "Buying a used laptop", "Open this page on it and press every key, also the arrows and the function keys. It takes two minutes."],
        ["food", "After a spill", "Test at once and again the next day. Sugar dries slowly, and keys often fail later."],
        ["game", "Gaming keyboards", "Hold the keys you use together, such as W, Shift and the space bar. If one is missing, the keyboard cannot see that group."],
        ["keyboard", "Letters that come twice", "If “hello” turns into “helllo”, press the key twenty times. A mark next to it means that the switch is worn or dirty."],
      ],
    },
    close: {
      title: "Test your keyboard now",
      text: "Choose your keyboard at the top of this page and press the first key. When you are done, copy the result for the seller or the repair shop. Free, for Windows, Mac and laptops.",
      button: "Start the test",
    },
  },
};

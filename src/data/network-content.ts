import type { ToolContent } from "./types";

/** What the pages of Network & Web say under the tool. */
export const networkContent: Record<string, ToolContent> = {
  "network-web/keyboard-tester": {
    title: "Keyboard Tester: Check Every Key Online",
    lead: "Press the keys one by one. The ones that work take on color, and the broken ones stay white.",
    point: "Works with any keyboard you can connect",
    steps: [
      { title: "Choose your keyboard", body: "Windows or Mac, full size or laptop. Your browser remembers it for the next time." },
      { title: "Press every key once", body: "Go row by row. The space bar on the drawing counts how many are left." },
      { title: "See what is missing", body: "Choose “I pressed them all”. The keys that gave no answer turn red, and you can copy the result." },
    ],
    faqs: [
      { question: "Are my key presses recorded?", answer: "No. They stay on this page, and they are gone when you close it or start again. Nothing is sent to us. Your browser only remembers which keyboard you chose." },
      { question: "Why does a key not light up?", answer: "Press it again, slowly. Then try another USB port or another computer. If the key works there, the cause is a setting or a program and not the keyboard. Fn, the power key and some special keys never reach a browser, so no website can test them." },
      { question: "My keyboard does not have all these keys. What now?", answer: "Try another size first. For single keys, choose “I pressed them all” and click the names of the keys that you do not have. They no longer count." },
      { question: "What does “type twice” mean?", answer: "One press arrived as two, less than 50 milliseconds apart. No finger is that fast. On mechanical keyboards, a worn or dirty switch is the usual cause. Many people call it chatter." },
      { question: "A line of keys gets no check mark. Is my keyboard broken?", answer: "Most likely not. Simple keyboards cannot see every group of three or more keys, because the keys share their wires. That matters for some games, but not for typing." },
      { question: "What are rollover and ghosting?", answer: "Rollover is how many keys a keyboard sees at once. Many USB keyboards stop at six, and Shift, Ctrl, Alt and Win do not count. Ghosting is a key that shows up although nobody pressed it. That is rare today." },
      { question: "Why does the Windows key open the Start menu?", answer: "It belongs to the system, like Alt + Tab. In Chrome and Edge on a computer, choose “Test them too” and the test can have these keys as well. Do not hold Ctrl or Cmd together with W. That closes the tab, and a page cannot stop it." },
      { question: "Does it work with other languages?", answer: "Yes. A key counts by its place, not by what is printed on it. The drawing shows the American layout, and “Types” tells you what the key gives on your computer." },
      { question: "Can I test a keyboard on a phone or tablet?", answer: "Yes, if you connect a real one by USB or Bluetooth. The keyboard on the screen has no keys that could break, and most phones do not tell a page which key you touch." },
    ],
    about: [
      "The test takes all keys after your first one, so Tab, the space bar and F5 do not move or reload the page. Press Esc twice, or choose Stop, and they do their usual work again.",
      "A key that stays down for 8 seconds is marked, because it may be stuck. If you only held it that long, let go and the mark is gone.",
    ],
  },
};

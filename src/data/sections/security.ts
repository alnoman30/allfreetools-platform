import type { PageSections } from "../types";

export const securitySections: Record<string, PageSections> = {
  "security/caesar-cipher": {
    intro:
      "Move every letter three places on, and HELLO becomes KHOOR. That is the whole secret of the Caesar cipher, and still it is fun after two thousand years. Turn the wheel on this page and watch your message change, or paste a secret text and let all 25 keys be tried at once. You also see why it is so easy to break, and can print a wheel to cut out.",
    how: ["How to use the Caesar cipher in three steps", "Type your message, turn the wheel to a key from 1 to 25, and copy the secret text. Whoever knows the key goes the same number of letters back."],
    features: ["Features of our free Caesar cipher", "For puzzles, for class, and for texts that someone else has hidden."],
    why: {
      title: "Benefits of knowing this cipher",
      points: [
        ["A start into secret writing", "key, writing and breaking, with nothing but the alphabet."],
        ["Good for class", "counting, patterns and a bit of Rome in one lesson."],
        ["Spoilers stay hidden", "nobody reads ROT13 by accident."],
      ],
    },
    here: {
      title: "Benefits of using this page",
      points: [
        ["Works both ways", "type into either box, and the other one follows."],
        ["Finds the key", "paste a text, and the key that gives English is set."],
        ["A real wheel", "turn it with the mouse, a finger or the arrow keys."],
        ["One to cut out", "a PDF with two circles for paper and scissors."],
      ],
    },
    uses: {
      title: "Secret texts for fun and class",
      lead: "Which key to take, and how to pass it on.",
      items: [
        ["party", "Treasure hunts", "Give each clue another key, and hide the key in the riddle before. “As many as a spider has legs” is 8."],
        ["school", "Lessons about codes", "Let the class break a text by hand first. Then turn the wheel, and watch the bars of the letters move to their marks."],
        ["game", "Escape rooms and geocaching", "If a clue looks like ordinary words with wrong letters, paste it. When no key fits, it is another cipher."],
        ["chat", "Hiding an answer", "Set ROT13 and post the end of the film. Readers know what to do, and everyone else is safe."],
      ],
    },
    close: {
      title: "Write your first secret now",
      text: "Type a few words at the top of this page, and turn the wheel. If you like dots and dashes better, go to the [Morse Code Translator](text/morse-code-translator). Both are for fun and not for real secrets.",
      button: "Turn the wheel",
    },
  },
};

import type { ToolContent } from "./types";

/** What the pages of Security & Privacy say under the tool. */
export const securityContent: Record<string, ToolContent> = {
  "security/caesar-cipher": {
    title: "Caesar Cipher Encoder and Decoder",
    lead: "Turn the wheel to write a secret text, or paste one to read it. If you do not know the key, it is found for you.",
    explain: {
      title: "The Caesar cipher formula",
      lead: "Number the letters from A = 0 to Z = 25. Add the key to write, and take it away to read. After Z, it goes on with A.",
      formulas: [
        { from: "Letter", by: "+ key", to: "Secret letter" },
        { from: "Secret letter", by: "− key", to: "Letter" },
      ],
      second: "To read it again",
      examples: [
        { from: "A", sum: "0 + 3 = 3", to: "D" },
        { from: "M", sum: "12 + 3 = 15", to: "P" },
        { from: "Y", sum: "24 + 3 = 27, and 27 − 26 = 1", to: "B" },
        { from: "HELLO", sum: "each letter + 3", to: "KHOOR" },
      ],
      method: {
        title: "Write a secret by hand",
        lead: "You need a pen, paper, and a number that only the two of you know.",
        steps: [
          { title: "Write the alphabet", body: "All 26 letters in one row, with a little room below.", sum: "A B C D E F …" },
          { title: "Write it again, moved", body: "Start below A with your key letter. For key 3 that is D. When you reach Z, go on with A.", sum: "D E F G H I …" },
          { title: "Swap the letters", body: "Find each letter in the upper row, and write down the one below. To read, go from the lower row to the upper one.", sum: "CAB becomes FDE" },
        ],
      },
    },
    steps: [
      { title: "Type a message", body: "The secret text appears next to it. Or paste a secret text in the other box to read it." },
      { title: "Choose a key", body: "Turn the wheel, or use plus and minus. Key 3 is the one Caesar used, and 13 is ROT13." },
      { title: "Copy it and send it", body: "Tell your friend the key in another way, not in the same message." },
    ],
    faqs: [
      { question: "How do I read a text when I do not know the key?", answer: "Paste it into “Secret text”. There are only 25 keys, so all of them are tried, and the one that gives English is set for you. With five words or more, this is almost always right. For other languages, look through the list of all keys." },
      { question: "Is the Caesar cipher safe?", answer: "No. It is a puzzle and a piece of history, and anyone can break it in seconds, as this page shows. For passwords and private things, use an app or a program with real encryption." },
      { question: "What is ROT13?", answer: "A Caesar cipher with key 13, half of the alphabet. Doing it twice brings the text back, so the same key writes and reads. People use it to hide the end of a film or the answer to a riddle." },
      { question: "Why is it called Caesar cipher?", answer: "The Roman writer Suetonius tells that Julius Caesar wrote private letters this way and moved each letter by three, so that D stood for A." },
      { question: "What happens to numbers, signs and accents?", answer: "They stay as they are. You can switch on numbers, and then they move too, and go on with 0 after 9. Letters with accents stay, unless you write in groups of five. Then é counts as e." },
      { question: "What are groups of five for?", answer: "Short words give a secret away: a single letter is nearly always A or I. In groups of five, nobody sees where words begin and end. Your friend reads the message without gaps, and puts them back." },
      { question: "What is the difference to a Vigenère cipher?", answer: "Caesar moves every letter by the same number. Vigenère uses a word as its key, and each letter of the word moves one letter of the text, so the same letter does not always become the same one." },
    ],
    about: [
      "To find the key, the text is read with all 25 and compared with how often one letter follows another in English. We tried it on thousands of short pieces of text. From six words on, it found the right key in more than 99 of 100.",
      "The printed wheel works like the one on the screen: your message is on the small circle, and the secret text on the large one.",
    ],
  },
};

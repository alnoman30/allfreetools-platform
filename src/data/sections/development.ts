import type { PageSections } from "../types";

export const developmentSections: Record<string, PageSections> = {
  "development/binary-to-decimal": {
    intro:
      "Binary has only two digits, and still it can write every number. This free binary to decimal converter shows you which one it is: type zeros and ones, and the answer appears with the sum behind it. Each digit is a tile with its worth below, and a tap switches it. It also goes back from decimal, knows fractions and negative numbers, and stays exact for numbers with hundreds of digits.",
    how: ["How to convert binary to decimal in three steps", "Give each digit its worth, from right to left: 1, 2, 4, 8, 16. Add up those with a 1. So 1010 is 8 + 2, which makes 10."],
    features: ["Features of our free binary to decimal converter", "An answer for work, and the way to it for class."],
    why: {
      title: "Benefits of reading binary",
      points: [
        ["Computers make more sense", "you see why 255 and 1,024 turn up everywhere."],
        ["Networks get clear", "a subnet mask is a row of ones and then zeros."],
        ["You can check yourself", "homework and code are quickly compared."],
      ],
    },
    here: {
      title: "Benefits of using this converter",
      points: [
        ["Shows every step", "three ways to work it out, with your own number."],
        ["Exact for long numbers", "up to 1,024 digits, without rounding."],
        ["Signed numbers, too", "two’s complement from 4 to 64 bits."],
        ["Hex and octal", "they stand next to the answer, ready to copy."],
      ],
    },
    uses: {
      title: "Binary for everyday work and study",
      lead: "What to type, and where to look.",
      items: [
        ["study", "Homework and exams", "Do it on paper first. Then type your number and compare each line under “Step by step”."],
        ["web", "Subnet masks", "Open “Masks” in the quick table. 1111 1111 is 255, and 1110 0000 is 224, a mask that begins with three ones."],
        ["code", "Flags and bits", "Type the decimal value from your program, and look at the tiles to see which bits are on."],
        ["repair", "Boards and sensors", "A chip often sends signed numbers. Choose 8 or 16 bits on the side, and read the value with its sign."],
      ],
    },
    close: {
      title: "Convert your number now",
      text: "Type it at the top of this page, or tap the tiles until it fits. For words and letters in zeros and ones, take the [Binary Translator](text/binary-translator). Both are free, without an account.",
      button: "Convert a number",
    },
  },
  "development/xml-formatter": {
    intro:
      "XML from a program often comes as one endless line, and one missing quote makes all of it useless. This free XML formatter gives every tag its own line, colors names and values, and lets you fold what you do not need. If something is broken, it shows the place, says in plain words what is wrong, and fixes most mistakes with one click. Your file stays on your device.",
    how: ["How to format XML in three steps", "Paste your XML or open a file, and the tidy version appears next to it. Fix the mistakes if there are any, and copy or download the result."],
    features: ["Features of our free XML formatter", "It tidies, it checks, and it helps when something is broken."],
    why: {
      title: "Benefits of tidy XML",
      points: [
        ["You find things", "a price or a setting has a line of its own."],
        ["Changes are easy to compare", "one change is one line, and not a whole file."],
        ["Mistakes stand out", "a tag in the wrong place moves everything below it."],
        ["Small for machines", "one line without spaces saves room when you send it."],
      ],
    },
    here: {
      title: "Benefits of using this formatter",
      points: [
        ["Explains and fixes", "not only “error on line 1”, but what is wrong there and how to repair it."],
        ["Careful with your text", "spaces inside of mixed text are never touched."],
        ["Made for long files", "fold, search and scroll through hundreds of thousands of lines."],
        ["Shows the path", "tap a line and copy its XPath for your code."],
      ],
    },
    uses: {
      title: "XML for everyday work",
      lead: "What to paste, and what to set.",
      items: [
        ["code", "Answers from an API", "Paste the SOAP or REST answer as it comes, also out of a log with &lt; or \\\" in it. Then search for the field you need."],
        ["web", "Sitemaps and feeds", "Open the file, and look if anything is marked in red. An & in an address is the usual reason why a feed breaks."],
        ["laptop", "Config and project files", "Use the same spaces as your team, and turn on “Break long tags” if the first tag has many addresses in it."],
        ["paint", "SVG pictures", "Drop the .svg to read its code. “One line” makes it smaller. For photos, there is the [Image Compressor](image/image-compressor)."],
      ],
    },
    close: {
      title: "Tidy up your XML now",
      text: "Paste it at the top of this page, or drop a file. You see the result while you type, and nothing leaves your browser. Free, without an account and without a limit on how often.",
      button: "Format XML",
    },
  },
};

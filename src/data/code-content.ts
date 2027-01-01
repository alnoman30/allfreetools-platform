import type { ToolContent } from "./types";

/** What the pages of Development say under the tool. */
export const codeContent: Record<string, ToolContent> = {
  "development/binary-to-decimal": {
    title: "Binary to Decimal Converter with Steps",
    lead: "Type a binary number and read it in decimal, or the other way round. Long numbers stay exact, and every step is shown.",
    explain: {
      title: "The binary to decimal formula",
      lead: "Every place in a binary number is worth twice as much as the one on its right: 1, 2, 4, 8, 16 and so on. Add up the places that have a 1.",
      formulas: [
        { from: "Digit", by: "× the worth of its place", to: "What it adds" },
        { from: "So far", by: "× 2 + next digit", to: "New number" },
      ],
      second: "Or without the places, from left to right",
      examples: [
        { from: "1010", sum: "8 + 2", to: "10" },
        { from: "1111 1111", sum: "128 + 64 + … + 1", to: "255" },
        { from: "1 0000 0000", sum: "only the 9th place", to: "256" },
        { from: "101.101", sum: "4 + 1 + 0.5 + 0.125", to: "5.625" },
      ],
      method: {
        title: "1011 0101 by hand",
        lead: "All you need is a line with the places above your number.",
        steps: [
          { title: "Write the places", body: "Begin on the right with 1, and double it for each place to the left.", sum: "128, 64, 32, 16, 8, 4, 2, 1" },
          { title: "Keep those with a 1", body: "Cross out every place that has a 0 below it.", sum: "128, 32, 16, 4 and 1" },
          { title: "Add them up", body: "The sum is your number in decimal.", sum: "128 + 32 + 16 + 4 + 1 = 181" },
        ],
      },
    },
    steps: [
      { title: "Type a binary number", body: "Zeros and ones, with or without spaces. A point and a minus work, too. Or type a decimal number in the other box." },
      { title: "Switch the digits", body: "Tap a tile to turn a 0 into a 1. The line below adds up what the ones are worth." },
      { title: "See the steps", body: "Add the places, double, or halve to go back. Copy the answer or a link to it." },
    ],
    faqs: [
      { question: "What is 1010 in decimal?", answer: "10. There is a 1 in the place of 8 and in the place of 2, and 8 + 2 = 10." },
      { question: "How do I convert decimal to binary?", answer: "Type it in the decimal box. By hand, halve the number again and again and write down what is left over each time, a 0 or a 1. Read these from the last to the first. For 10, you get 0, 1, 0, 1, so 1010." },
      { question: "How do negative numbers work?", answer: "On paper you write a minus, and so you can here. Computers have no minus, so the first digit stands for it. This is called two’s complement: in 8 bits, 1111 1011 is −5. The panel on the side shows this for 4 to 64 bits." },
      { question: "Why is 1111 1011 once 251 and once −5?", answer: "The digits are the same. It depends on what a program takes the first one for. As a place it is worth 128, and with a sign it is worth −128. So you need to know which kind of number it is." },
      { question: "What about digits after the point?", answer: "They are worth a half, a quarter, an eighth and so on. 0.1 in binary is 0.5, and 0.01 is 0.25. Every binary fraction has an exact decimal one." },
      { question: "Why does 0.1 never end in binary?", answer: "For the same reason that 1/3 never ends in decimal. Only halves, quarters, eighths and their sums end. That is also why computers sometimes say that 0.1 + 0.2 is 0.30000000000000004." },
      { question: "How long can a number be?", answer: "1,024 binary digits, or 300 decimal ones. All of them are exact. The normal numbers in a browser lose their last digits after 53 bits, so we do not use them." },
      { question: "Can I turn binary into text here?", answer: "No, this page is for numbers. The Binary Translator turns zeros and ones into letters and back." },
    ],
    about: [
      "All numbers are worked out with whole numbers of any size, never with rounded ones. So a number with a hundred digits is right to the last one.",
      "Hex and octal are made from groups of four and three binary digits, which is why they are so handy for computers.",
    ],
  },
  "development/xml-formatter": {
    title: "XML Formatter, Validator and Fixer",
    lead: "Paste messy XML and get it tidy, with colors and folding. Mistakes are explained, and most of them are fixed with one click.",
    steps: [
      { title: "Paste your XML", body: "Or drop a file up to 30 MB. SVG, RSS, sitemaps, SOAP and config files are XML as well." },
      { title: "Fix what is wrong", body: "A mistake is marked and explained. One click mends it, and you see what was changed." },
      { title: "Copy or download it", body: "Easy to read with 2 spaces, 4 spaces or tabs, or all on one line." },
    ],
    faqs: [
      { question: "Does it change my data?", answer: "No. Names, values, quotes, CDATA and signs such as &amp; stay as you typed them. Only the spaces and line breaks between tags change. If a tag has text and other tags mixed in it, we leave all spaces in there alone, because they may matter." },
      { question: "Which mistakes can it fix?", answer: "Tags that are not closed or do not match, missing quotes, curly quotes from Word, a plain & or < in a text, HTML signs such as &nbsp;, text in front of the first line, and XML that came with &lt; or \\\" out of a log. You see every change and can undo it." },
      { question: "Does it check my file against a schema?", answer: "No. It checks if the XML is well-formed, which means that any program can read it. If the right tags are in the right places is written down in a schema (XSD or DTD), and you need another program for that. A DOCTYPE at the beginning is kept as it is, but not checked." },
      { question: "What is the path at the bottom?", answer: "It is called XPath and says where a line stands, such as /catalog/book[2]/title. You can use it in code, in tests or in a question to a colleague. Tap a line and copy it." },
      { question: "What does one line do?", answer: "It takes out everything that is only there for people: spaces and line breaks between tags. The file gets smaller, and programs read it the same way." },
      { question: "Can I format XML with a digital signature?", answer: "To look at it, yes. But do not use the result in place of the original. A signature covers every space, so it is not valid any more after any change." },
      { question: "What about large files?", answer: "Files up to 30 MB work. Only the lines you look at are drawn, so scrolling stays smooth. The work is done by your own device, and a very large file can take a few seconds." },
      { question: "Is my XML uploaded?", answer: "No. Everything happens in your browser, and nothing is sent to us or saved. That matters, because such files often have names, prices or passwords in them." },
    ],
    about: [
      "We wrote our own reader for this page. The one in a browser stops at the first mistake and says little about it. Ours knows what people usually mean, so it can explain a mistake and mend it. We compared it with libxml2, a reader that many programs use, on thousands of test files.",
      "Files in older letters, such as ISO-8859-1 or UTF-16, are read the way their first line says. What you download is always UTF-8.",
    ],
  },
};

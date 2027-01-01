import type { ToolContent } from "./types";

/** What the pages of PDF Tools say under the tool. */
export const pdfContent: Record<string, ToolContent> = {
  "pdf/merge-pdf": {
    title: "Merge PDF Files Free, in Any Order",
    lead: "Join PDFs and pictures into one file. Drag them into order, pick single pages, turn them, and download the result.",
    steps: [
      { title: "Choose your files", body: "PDFs, and JPG, PNG or WebP pictures. Pick them all at once, or drop them on the page one after the other." },
      { title: "Drag them into order", body: "Switch to “Pages” to move, turn or take out single pages. Tap a page to see it large." },
      { title: "Merge and download", body: "The new PDF lands in your downloads. Change something, and merge again as often as you like." },
    ],
    faqs: [
      { question: "Are my files uploaded?", answer: "No. The files are read and joined by your own browser, and the page sends none of them anywhere. That is also why there is no waiting for an upload." },
      { question: "Does the quality get worse?", answer: "No. Pages are copied as they are and not drawn again, so text stays text and pictures keep every pixel. A JPG goes in without being compressed a second time." },
      { question: "How many files can I merge?", answer: "There is no limit from us. Your device has to hold all files in its memory for a moment, so a phone may give up with several hundred megabytes, while a computer takes more." },
      { question: "Can I take only some pages?", answer: "Yes. Type them under the file, such as 1-3, 7. Typing 5-1 turns the order round. Or open “Pages” and remove the ones you do not want." },
      { question: "What happens to links, bookmarks and forms?", answer: "They come along. Links between pages lead to the right place in the new file, and your old bookmarks stand inside the one of their file. If two forms have a field of the same name, one of them gets a new name, so they do not fill each other in." },
      { question: "Can I merge a PDF that has a password?", answer: "Yes, if you know it. Type it on the file, and its pages open. The new PDF has no password, so take care who gets it." },
      { question: "What about digital signatures?", answer: "A signature vouches for one file that nobody has changed. A merged file is a new one, so the signature does not count in it any more. Keep the signed original, and send it along if the signature matters." },
      { question: "Why will a file not open?", answer: "It may be damaged, or only called .pdf. Forms made with Adobe LiveCycle do not work either, because they have no normal pages. Print such a form to PDF in Adobe Reader, and add that file." },
      { question: "How do I print the result on both sides?", answer: "Turn on “Each file on a new sheet”. Files with an odd number of pages then get an empty page at the end, so the next one does not begin on their back." },
    ],
    about: [
      "The pages are read and copied with PDF.js, which Mozilla makes for its browser Firefox. We add the turning, the bookmarks and the empty pages.",
      "Before you get the file, it is opened once more and its pages are counted. If one is missing, nothing is saved and you are told.",
    ],
    point: "Files never leave your device",
  },
};

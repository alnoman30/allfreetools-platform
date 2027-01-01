import type { PageSections } from "../types";

export const pdfSections: Record<string, PageSections> = {
  "pdf/merge-pdf": {
    intro:
      "A contract, its attachments and three photos of receipts are hard to send and easy to lose. This free PDF merger makes one file of them. You see every page, drag files and single pages into order, turn what lies on its side and leave out what nobody needs. Links, bookmarks and form fields stay, and each file gets a bookmark with its name. It all happens in your browser, so your files stay with you.",
    how: ["How to merge PDF files in three steps", "Choose your PDFs, drag them into the order you want, and press the yellow button. The new file is saved to your downloads."],
    features: ["Features of our free PDF merger", "Quick for two files, and exact when every page counts."],
    why: {
      title: "Benefits of one single PDF",
      points: [
        ["Easy to send", "one attachment, and nothing gets forgotten."],
        ["Read in the right order", "nobody opens the last part first."],
        ["Printed in one go", "no more opening and printing file after file."],
        ["Simple to keep", "one name to find it again next year."],
      ],
    },
    here: {
      title: "Benefits of using this merger",
      points: [
        ["Files and pages", "move whole files, or look at every page and sort those."],
        ["Nothing is uploaded", "your browser does the work, on your device."],
        ["Keeps what is inside", "text, links, forms and bookmarks are copied, not drawn again."],
        ["Pictures, too", "JPG, PNG and WebP become pages in between."],
      ],
    },
    uses: {
      title: "PDFs to merge every day",
      lead: "What to add, and which setting helps.",
      items: [
        ["work", "Job applications", "Letter first, then the resume and your certificates. Name the file after yourself, because it goes into a folder with many others."],
        ["receipt", "Receipts and expenses", "Add the photos from your phone. Turn those that lie on their side with the arrow under the picture."],
        ["study", "Scripts and papers", "Type the pages you need under each file, such as 12-18. The bookmarks take you from one text to the next."],
        ["print", "Handouts for a meeting", "Turn on “Each file on a new sheet”, so that every part starts on a page of its own when you print on both sides."],
      ],
    },
    close: {
      title: "Merge your PDFs now",
      text: "Drop your files at the top of this page. There is no account, no watermark and no limit from us. If your photos come from an iPhone as HEIC, turn them into JPG first with [HEIC to JPG](image/heic-to-jpg).",
      button: "Merge PDF files",
    },
  },
};

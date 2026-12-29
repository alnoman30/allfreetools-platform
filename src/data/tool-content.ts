import type { Tool, ToolContent, Workspace } from "./types";

/** Written per tool. Anything missing falls back to the defaults below. */
const content: Record<string, ToolContent> = {
  "pdf/pdf-to-word": {
    lead: "Turn a PDF into a Word file you can edit. Works best with text PDFs, not scans.",
    steps: [
      { title: "Choose your PDF", body: "Drop it on the panel or browse for it. The file label shows how it will be handled." },
      { title: "Pick the pages", body: "All pages are selected. Tap a page to leave it out." },
      { title: "Convert and download", body: "The Word file appears in the same place, ready to save." },
    ],
    faqs: [
      {
        question: "Will the layout stay the same?",
        answer: "Simple pages keep their layout. Pages with many columns or text boxes may need small fixes in Word.",
      },
      {
        question: "Can I convert a scanned PDF?",
        answer: "A scan is a picture of text, so there is nothing to edit yet. Run OCR PDF first, then convert the result.",
      },
      {
        question: "Does it work on a phone?",
        answer: "Yes. The page works in a phone browser, and there is no app to install.",
      },
      {
        question: "What if my PDF has a password?",
        answer: "Unlock it first with the password you know, then convert the unlocked file.",
      },
    ],
    about: [
      "A PDF locks its layout so it looks the same everywhere. That is good for sending and bad for editing. This tool rebuilds the text, headings, images and tables as a Word file, so you can change them.",
      "Scanned pages are pictures of text. Run OCR PDF first, then convert the result.",
    ],
  },
};

const defaultSteps: Record<Workspace, NonNullable<ToolContent["steps"]>> = {
  document: [
    { title: "Choose your file", body: "Drop it on the panel or browse for it. The file label shows how it will be handled." },
    { title: "Check the pages and options", body: "Leave the defaults, or change what you need." },
    { title: "Start and download", body: "The new file appears in the same place, ready to save." },
  ],
  image: [
    { title: "Choose your image", body: "Drop it on the panel or browse for it. The file label shows how it will be handled." },
    { title: "Set quality or size", body: "The preview updates as you change the settings." },
    { title: "Start and download", body: "The new image appears in the same place, ready to save." },
  ],
  media: [
    { title: "Choose your file", body: "Drop it on the panel or browse for it. The file label shows how it will be handled." },
    { title: "Pick format and quality", body: "Leave the defaults, or change what you need." },
    { title: "Start and download", body: "Progress shows on the page while the work is done." },
  ],
  text: [
    { title: "Add your text", body: "Type it, paste it or open a text file." },
    { title: "See the result", body: "The result updates while you type." },
    { title: "Copy or save", body: "Take the result with you in one click." },
  ],
  form: [
    { title: "Fill in the fields", body: "Each field says what it needs." },
    { title: "See the result", body: "The answer updates while you type." },
    { title: "Copy or save", body: "Take the result with you in one click." },
  ],
};

export function getToolContent(tool: Tool) {
  const own = content[`${tool.category}/${tool.slug}`] ?? {};
  return {
    lead: own.lead ?? tool.description,
    steps: own.steps ?? defaultSteps[tool.workspace],
    faqs: own.faqs ?? [],
    about: own.about ?? [],
  };
}

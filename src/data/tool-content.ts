import { getCategory, getRelatedTools } from "@/lib/tools";

import { generatorContent } from "./generator-content";
import { imageContent } from "./image-content";
import type { Tool, ToolContent, Workspace } from "./types";
import { unitContent } from "./unit-content";

/** Written per tool. Anything missing falls back to the defaults below. */
const content: Record<string, ToolContent> = {
  ...imageContent,
  ...generatorContent,
  ...unitContent,
  "pdf/pdf-to-word": {
    lead: "Turn a PDF into a Word file you can edit. Works best with text PDFs, not scans.",
    steps: [
      { title: "Choose your PDF", body: "Drop it on the panel or browse for it. The note on this page says how it is handled." },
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
    { title: "Choose your file", body: "Drop it on the panel or browse for it. The note on this page says how it is handled." },
    { title: "Check the pages and options", body: "Leave the defaults, or change what you need." },
    { title: "Start and download", body: "The new file appears in the same place, ready to save." },
  ],
  image: [
    { title: "Choose your image", body: "Drop it on the panel or browse for it. The note on this page says how it is handled." },
    { title: "Set quality or size", body: "The preview updates as you change the settings." },
    { title: "Start and download", body: "The new image appears in the same place, ready to save." },
  ],
  media: [
    { title: "Choose your file", body: "Drop it on the panel or browse for it. The note on this page says how it is handled." },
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

/** "Page info" becomes "page info", and "PDF" stays "PDF". */
const inSentence = (label: string) => (/^[A-Z][a-z]/.test(label) ? label[0].toLowerCase() + label.slice(1) : label);

const list = (words: readonly string[], last = "and") => (words.length < 2 ? words.join("") : `${words.slice(0, -1).join(", ")} ${last} ${words.at(-1)}`);

/**
 * Questions that can be answered from the registry alone. They only say what is true
 * for the tool as it is now, so a planned tool says that it does not work yet.
 */
function defaultFaqs(tool: Tool): NonNullable<ToolContent["faqs"]> {
  const faqs = [];
  if (tool.status === "planned") {
    faqs.push({ question: "Can I use this tool already?", answer: "Not yet. This page shows how it will work. The tool itself still has to be connected." });
  }
  if (tool.accepts.length) {
    const types = [...new Set(tool.accepts.map((type) => ({ jpeg: "JPG", htm: "HTML", heif: "HEIC" })[type] ?? type.toUpperCase()))];
    faqs.push({
      question: "Which files can I use?",
      answer: `${tool.accepts[0] === "*" ? "Any kind of file." : `${list(types)} files.`} ${tool.multiple ? "You can add several at once." : "One file at a time."}`,
    });
  } else {
    faqs.push({ question: "Do I need a file?", answer: `No. You only enter ${inSentence(tool.input.label)} on the page.` });
  }
  faqs.push(
    tool.runtime === "browser"
      ? { question: "Is anything uploaded?", answer: "No. This tool is made to run in your browser, so what you enter stays on your device." }
      : { question: "Where does the work happen?", answer: "On our servers. The label on this page shows how your file is sent, when it is deleted and what is kept." },
    tool.plan === "free"
      ? { question: "Does it cost anything?", answer: "No. It is part of the free plan." }
      : { question: "Does it cost anything?", answer: "It is part of the Pro plan. The pricing page shows what else is in it." },
  );
  return faqs;
}

function defaultAbout(tool: Tool): NonNullable<ToolContent["about"]> {
  const near = getRelatedTools(tool, 3).map((other) => other.name);
  const category = getCategory(tool.category)?.name;
  return [
    `${tool.description} What goes in: ${inSentence(tool.input.label)}. What comes out: ${inSentence(tool.output.label)}.`,
    ...(category && near.length ? [`You find it under ${category}. Tools that go well with it: ${list(near)}.`] : []),
  ];
}

export function getToolContent(tool: Tool) {
  const own = content[`${tool.category}/${tool.slug}`] ?? {};
  return {
    title: own.title ?? tool.name,
    lead: own.lead ?? tool.description,
    steps: own.steps ?? defaultSteps[tool.workspace],
    faqs: own.faqs ?? defaultFaqs(tool),
    about: own.about ?? defaultAbout(tool),
  };
}

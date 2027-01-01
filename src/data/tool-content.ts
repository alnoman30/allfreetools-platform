import { fileHandling } from "@/config/site";
import { getCategory, getRelatedTools } from "@/lib/tools";

import { codeContent } from "./code-content";
import { financeContent } from "./finance-content";
import { gameContent } from "./game-content";
import { generatorContent } from "./generator-content";
import { educationContent } from "./education-content";
import { healthContent } from "./health-content";
import { homeContent } from "./home-content";
import { imageContent } from "./image-content";
import { marketingContent } from "./marketing-content";
import { networkContent } from "./network-content";
import { pdfContent } from "./pdf-content";
import { securityContent } from "./security-content";
import { socialContent } from "./social-content";
import { textContent } from "./text-content";
import { timeContent } from "./time-content";
import type { Tool, ToolContent, Workspace } from "./types";
import { unitContent } from "./unit-content";

/** Written per tool. Anything missing falls back to the defaults below. */
const content: Record<string, ToolContent> = {
  ...imageContent,
  ...generatorContent,
  ...unitContent,
  ...timeContent,
  ...gameContent,
  ...financeContent,
  ...homeContent,
  ...networkContent,
  ...textContent,
  ...healthContent,
  ...educationContent,
  ...socialContent,
  ...codeContent,
  ...pdfContent,
  ...securityContent,
  ...marketingContent,
};

const defaultSteps: Record<Workspace, NonNullable<ToolContent["steps"]>> = {
  document: [
    { title: "Choose your file", body: "Drop it on the panel or browse for it. The questions below say how it is handled." },
    { title: "Check the pages and options", body: "Leave the defaults, or change what you need." },
    { title: "Start and download", body: "The new file appears in the same place, ready to save." },
  ],
  image: [
    { title: "Choose your image", body: "Drop it on the panel or browse for it. The questions below say how it is handled." },
    { title: "Set quality or size", body: "The preview updates as you change the settings." },
    { title: "Start and download", body: "The new image appears in the same place, ready to save." },
  ],
  media: [
    { title: "Choose your file", body: "Drop it on the panel or browse for it. The questions below say how it is handled." },
    { title: "Pick format and quality", body: "Leave the defaults, or change what you need." },
    { title: "Start and download", body: "Progress shows on the page while the work is done." },
  ],
  text: [
    { title: "Add your text", body: "Type it, paste it or open a text file." },
    { title: "See the result", body: "The result updates while you type." },
    { title: "Copy or save", body: "Take the result with you in one click." },
  ],
  play: [
    { title: "Open this page", body: "It runs right here. There is nothing to install." },
    { title: "Start", body: "Use your mouse, your finger or your keys." },
    { title: "See the result", body: "It shows on the same page, and you can go again." },
  ],
  form: [
    { title: "Fill in the fields", body: "Each field says what it needs." },
    { title: "See the result", body: "The answer updates while you type." },
    { title: "Copy or save", body: "Take the result with you in one click." },
  ],
};

/** "Page info" becomes "page info". "PDF" and "Celsius" stay as they are. */
const inSentence = (label: string) => (/^[A-Z][a-z]/.test(label) && !/^(Celsius|Fahrenheit|Roman|Morse)/.test(label) ? label[0].toLowerCase() + label.slice(1) : label);

const list = (words: readonly string[], last = "and") => (words.length < 2 ? words.join("") : `${words.slice(0, -1).join(", ")} ${last} ${words.at(-1)}`);

const { deletedAfter, kept } = fileHandling;
const onServers = [
  "On our servers, over an encrypted connection.",
  deletedAfter ? `Your file is deleted after ${deletedAfter}.` : "Before this tool opens, we will say here when your file is deleted.",
  kept && `We keep: ${kept}.`,
]
  .filter(Boolean)
  .join(" ");

/**
 * Questions that can be answered from the registry alone. They only say what is true
 * for the tool as it is now, so a planned tool says that it does not work yet.
 */
function defaultFaqs(tool: Tool): NonNullable<ToolContent["faqs"]> {
  const faqs = [];
  if (tool.status === "planned") {
    faqs.push({ question: "Can I use this tool already?", answer: "Not yet. This page shows how it will work. The tool itself still has to be built." });
  }
  if (tool.accepts.length) {
    const types = [...new Set(tool.accepts.map((type) => ({ jpeg: "JPG", htm: "HTML", heif: "HEIC" })[type] ?? type.toUpperCase()))];
    faqs.push({
      question: "Which files can I use?",
      answer: `${tool.accepts[0] === "*" ? "Any kind of file." : `${list(types)} files.`} ${tool.multiple ? "You can add several at once." : "One file at a time."}`,
    });
  } else {
    const answer = tool.workspace === "play" ? "No. Everything happens on this page." : `No. You type it in on the page: ${inSentence(tool.input.label)}.`;
    faqs.push({ question: "Do I need a file?", answer });
  }
  faqs.push(
    tool.runtime === "browser"
      ? { question: "Is anything uploaded?", answer: "No. This tool is made to run in your browser, so what you enter stays on your device." }
      : { question: "Where does the work happen?", answer: onServers },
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
    explain: own.explain,
    steps: own.steps ?? defaultSteps[tool.workspace],
    faqs: own.faqs ?? defaultFaqs(tool),
    about: own.about ?? defaultAbout(tool),
  };
}

/** Three short facts under the tool. Only for tools that work, and only what is true for all of them. */
export function getToolPoints(tool: Tool): readonly string[] {
  if (tool.status !== "live") return [];
  return [
    tool.plan === "free" ? "Free, and no account needed" : "Open to everyone for now, no account needed",
    "Works in your browser, nothing to install",
    content[`${tool.category}/${tool.slug}`]?.point ?? (tool.accepts.length && tool.multiple ? "Takes many files at once" : "Works on phones, tablets and computers"),
  ];
}

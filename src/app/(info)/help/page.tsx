import type { Metadata } from "next";
import Link from "next/link";

import { QuestionList, type Question } from "@/components/ui/question-list";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Help",
  description: "Short answers about finding a tool, your files, your results and what to do when something does not work.",
  alternates: { canonical: "/help/" },
};

const groups: readonly { title: string; questions: readonly Question[] }[] = [
  {
    title: "Getting started",
    questions: [
      {
        question: "How do I find the right tool?",
        answer: (
          <>
            Type what you want to do into the search field, for example “turn kg into lbs”. You can also open the menu, or look through <Link href="/tools/">all tools</Link> by subject.
          </>
        ),
      },
      { question: "Do I need an account?", answer: "No. Every tool that works today opens right away." },
      {
        question: "What does it cost?",
        answer: (
          <>
            Nothing today. Tools with a Pro badge will belong to the Pro plan once it opens. The <Link href="/pricing/">pricing page</Link> shows what is in it.
          </>
        ),
      },
      { question: "What does “Soon” on a tool mean?", answer: "That tool is still being built. Its page already shows what it will do, and the mark goes away once the tool works." },
    ],
  },
  {
    title: "Files and pictures",
    questions: [
      {
        question: "Are my files uploaded?",
        answer: "Not by the tools that work today. They do the work inside your browser, so the file stays on your device. A tool that needs our servers will say so on its own page.",
      },
      { question: "Which files can I use?", answer: "Every tool page says which types it takes, right in the box for your file. A converter such as HEIC to JPG only takes the type in its name." },
      { question: "Can I paste a picture?", answer: "Yes. Copy the picture, open a picture tool and press Ctrl V, or ⌘ V on a Mac." },
      {
        question: "Is there a size limit?",
        answer: "We have not set one for the picture tools. Your own device does the work, so a very large picture can be too much for a phone. If that happens, try the same picture on a computer.",
      },
      {
        question: "Why does the Background Remover need a moment the first time?",
        answer: "It downloads about 50 MB before the first picture. Your browser normally keeps that, so the next time it starts faster.",
      },
    ],
  },
  {
    title: "Results",
    questions: [
      { question: "Where do I find a file I saved?", answer: "In the folder where your browser puts all downloads. On most computers it is called Downloads. On an iPhone, look in the Files app." },
      {
        question: "How exact are the unit converters?",
        answer: "They calculate with the official numbers. A pound, for example, is exactly 0.45359237 kg. Only what you see is rounded.",
      },
      {
        question: "Can I rely on the finance calculators?",
        answer: "They show what the numbers you type add up to. A bank may add fees, taxes or insurance, so ask for its own figures before you sign. This is not financial advice.",
      },
    ],
  },
  {
    title: "When something does not work",
    questions: [
      {
        question: "A tool does not start or looks broken",
        answer: "Reload the page first. If that does not help, update your browser and try again without extensions such as ad blockers. They sometimes stop a part of the page from loading.",
      },
      {
        question: "Something I saved on a page is gone",
        answer: "Your recent tools, your budget and your scores are kept only in the browser you used. They are gone after you clear your browsing data, and a private window forgets them when you close it.",
      },
    ],
  },
];

export default function Page() {
  return (
    <>
      <h1 className="section-title text-center">Help</h1>
      <p className="mx-auto mt-3 max-w-150 text-center text-pretty text-muted-foreground md:text-lead">Short answers to what people ask most.</p>
      <div className="mx-auto mt-10 max-w-180 space-y-12 lg:mt-14">
        {groups.map(({ title, questions }) => (
          <section key={title} aria-label={title}>
            <h2 className="mb-4 text-h3 font-bold">{title}</h2>
            <QuestionList questions={questions} />
          </section>
        ))}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-panel bg-subtle px-6 py-5">
          <p className="font-medium">Did not find your answer?</p>
          <Button asChild variant="amber">
            <Link href="/contact/">Contact us</Link>
          </Button>
        </div>
      </div>
    </>
  );
}

import { ChevronDown } from "lucide-react";

export interface Question {
  question: string;
  answer: React.ReactNode;
}

/** Questions that open on a click. They work without a script. */
export function QuestionList({ questions, firstOpen = false }: { questions: readonly Question[]; firstOpen?: boolean }) {
  return (
    <div className="border-t">
      {questions.map(({ question, answer }, index) => (
        <details key={question} open={firstOpen && index === 0} className="group border-b">
          <summary className="flex list-none items-center justify-between gap-4 rounded-chip py-5 text-h4 leading-6 font-bold hover:text-brand-text [&::-webkit-details-marker]:hidden">
            {question}
            <ChevronDown aria-hidden className="size-5 shrink-0 transition-[rotate] duration-200 group-open:rotate-180" />
          </summary>
          <p className="-mt-1.5 pr-9 pb-5 text-pretty text-muted-foreground [&_a]:font-medium [&_a]:text-brand-text [&_a]:underline [&_a]:underline-offset-4">{answer}</p>
        </details>
      ))}
    </div>
  );
}

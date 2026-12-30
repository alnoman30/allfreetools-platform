import type { Format, FormatFamily } from "@/data/types";
import { cn } from "@/lib/utils";

export const familyInk: Record<FormatFamily, string> = {
  document: "text-family-document",
  image: "text-family-image",
  media: "text-family-media",
  text: "text-family-text",
  data: "text-family-data",
};

const inStyle: Record<FormatFamily, string> = {
  document: "bg-family-document-soft",
  image: "bg-family-image-soft",
  media: "bg-family-media-soft",
  text: "bg-family-text-soft",
  data: "bg-family-data-soft",
};

const piece = "transition-[translate] duration-350 ease-lift";

const outStyle: Record<FormatFamily, string> = {
  document: "bg-family-document",
  image: "bg-family-image",
  media: "bg-family-media",
  text: "bg-family-text",
  data: "bg-family-data",
};

/**
 * What a tool takes and what it gives back. The tinted piece goes in, the solid
 * piece comes out, and color names the family of file. The two click together when the
 * pointer is on the card or row around them (the `group`).
 */
export function IOPair({ input, output, className }: { input: Format; output: Format; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-6 max-w-full font-narrow text-sm leading-6 font-semibold tracking-[0.01em] whitespace-nowrap",
        className,
      )}
    >
      <span className="sr-only">Takes </span>
      <span className={cn("joint-in rounded-l-chip pr-2.75 pl-2 group-hover:translate-x-[1.5px]", piece, familyInk[input.family], inStyle[input.family])}>{input.label}</span>
      <span className="sr-only">, gives </span>
      <span className={cn("joint-out -ml-1 rounded-r-chip pr-2 pl-2.75 text-primary-foreground group-hover:-translate-x-[1.75px]", piece, outStyle[output.family])}>{output.label}</span>
    </span>
  );
}

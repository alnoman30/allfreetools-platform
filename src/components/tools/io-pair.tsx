import type { Format, FormatFamily } from "@/data/types";
import { cn } from "@/lib/utils";

const inStyle: Record<FormatFamily, string> = {
  document: "bg-family-document-soft text-family-document",
  image: "bg-family-image-soft text-family-image",
  media: "bg-family-media-soft text-family-media",
  text: "bg-family-text-soft text-family-text",
  data: "bg-family-data-soft text-family-data",
};

const outStyle: Record<FormatFamily, string> = {
  document: "bg-family-document",
  image: "bg-family-image",
  media: "bg-family-media",
  text: "bg-family-text",
  data: "bg-family-data",
};

/**
 * What a tool takes and what it gives back. The tinted piece goes in, the solid
 * piece comes out, and color names the family of file.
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
      <span className={cn("joint-in rounded-l-chip pr-2.75 pl-2", inStyle[input.family])}>{input.label}</span>
      <span className="sr-only">, gives </span>
      <span className={cn("joint-out -ml-1 rounded-r-chip pr-2 pl-2.75 text-primary-foreground", outStyle[output.family])}>{output.label}</span>
    </span>
  );
}

import { ToolLink } from "@/components/tools/tool-link";
import { getTool } from "@/lib/tools";

const link = /\[([^\]]+)\]\(([a-z0-9-]+\/[a-z0-9-]+)\)/g;

/** A text with links to other tools in it: "[Merge PDF](pdf/merge-pdf)". A wrong link stops the build. */
export function RichText({ children }: { children: string }) {
  const parts = children.split(link);
  return parts.map((part, index) => {
    if (index % 3 === 0) return part;
    if (index % 3 === 2) return null;
    const tool = getTool(parts[index + 1]);
    if (!tool) throw new Error(`There is no tool for this link: ${part} (${parts[index + 1]})`);
    return (
      <ToolLink key={index} tool={tool} prefetch={false} className="font-medium text-brand-text underline underline-offset-4">
        {part}
      </ToolLink>
    );
  });
}

import { fileHandling } from "@/config/site";
import type { Tool, Workspace } from "@/data/types";
import { cn } from "@/lib/utils";

const PENDING = "Time to be confirmed";

const titles: Record<Workspace, string> = {
  document: "What happens to your file",
  image: "What happens to your file",
  media: "What happens to your file",
  text: "What happens to your text",
  form: "What happens to what you enter",
};

/**
 * A short fact sheet, like the label on food: where the work happens, whether
 * the file is uploaded, when it is deleted and what is kept.
 */
export function FileLabel({ tool, className }: { tool: Tool; className?: string }) {
  const rows =
    tool.runtime === "browser"
      ? [
          { label: "Where it runs", value: "In your browser" },
          { label: "Upload", value: "None" },
          { label: "Deleted", value: "Nothing to delete" },
          { label: "We keep", value: "Nothing" },
        ]
      : [
          { label: "Where it runs", value: "On our servers" },
          { label: "Upload", value: "Encrypted (HTTPS)" },
          { label: "Deleted", value: fileHandling.deletedAfter ?? PENDING, pending: fileHandling.deletedAfter === null },
          { label: "We keep", value: fileHandling.kept ?? "To be confirmed", pending: fileHandling.kept === null },
        ];

  return (
    <section aria-label={titles[tool.workspace]} className={cn("rounded-chip border border-foreground bg-card px-6 pt-5 pb-3", className)}>
      <header className="border-b-4 border-foreground pb-4">
        <p className="text-h3 font-semibold">{tool.name}</p>
        <p className="mt-1 text-sm text-muted-foreground">{titles[tool.workspace]}</p>
      </header>
      <dl>
        {rows.map((row) => (
          <div key={row.label} className="flex min-h-11 items-center justify-between gap-4 border-b py-2 text-sm last:border-b-0">
            <dt className="text-muted-foreground">{row.label}</dt>
            <dd className={cn("text-right font-medium", "pending" in row && row.pending && "text-warning")}>{row.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

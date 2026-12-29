import { formatBytes } from "@/lib/format";

/** The old size as a track, the new size as the solid piece inside it. */
export function SizeMeter({ before, after, note }: { before: number; after: number; note?: string }) {
  const share = before ? after / before : 1;
  const saved = Math.round((1 - share) * 100);
  return (
    <div>
      <p className="flex items-baseline justify-between gap-3">
        <span className="text-h2 font-semibold tabular-nums">{formatBytes(after)}</span>
        <span className={saved > 0 ? "font-medium text-success" : "text-muted-foreground"}>
          {saved > 0 ? `${saved}% smaller` : saved < 0 ? `${-saved}% larger` : "Same size"}
        </span>
      </p>
      <div aria-hidden className="mt-2 h-3 overflow-hidden rounded-chip bg-brand-soft">
        <div className="joint-in h-full min-w-3 bg-brand transition-[width] duration-300" style={{ width: `${Math.min(100, share * 100)}%` }} />
      </div>
      <p className="mt-2 text-sm text-muted-foreground">
        {note ?? "Was"} {formatBytes(before)}
      </p>
    </div>
  );
}

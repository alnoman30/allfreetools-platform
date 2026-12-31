import { cn } from "@/lib/utils";

/** Every drawing has this size. Its words stand on top of it, so they are as large on a phone. */
export const WIDTH = 640;
export const HEIGHT = 420;

export interface Mark {
  x: number;
  y: number;
  text: string;
}

/** A quiet panel with a drawing that follows the numbers. */
export function Scene({ label, marks = [], faint, children, note, height, corner, className, ...props }: { label: string; marks?: readonly Mark[]; /** While it shows an example. */ faint?: boolean; note?: React.ReactNode; /** For drawings without words, which can be lower than wide. */ height?: string; /** Stands in the upper corner. */ corner?: string } & Omit<React.ComponentProps<"div">, "aria-label" | "role">) {
  return (
    <div className={cn("relative flex min-h-0 flex-col justify-center overflow-hidden rounded-panel bg-brand-tint", className)}>
      <div {...props} role="img" aria-label={label} className="relative">
        <svg aria-hidden viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className={cn("block w-full transition-opacity duration-300", height, faint && "opacity-45")}>
          {children}
        </svg>
        {marks.map((mark, index) => (
          <span
            key={index}
            aria-hidden
            className={cn("pointer-events-none absolute -translate-1/2 rounded-chip bg-card px-2 py-0.5 text-sm font-semibold whitespace-nowrap tabular-nums", faint && "text-tertiary")}
            style={{ left: `${(mark.x / WIDTH) * 100}%`, top: `${(mark.y / HEIGHT) * 100}%` }}
          >
            {mark.text}
          </span>
        ))}
      </div>
      {corner && (
        <span aria-hidden className={cn("absolute top-3 left-3 rounded-chip bg-card px-2 py-0.5 text-sm font-semibold tabular-nums", faint && "text-tertiary")}>
          {corner}
        </span>
      )}
      {note && <p className="px-4 pb-3 text-center text-sm text-muted-foreground">{note}</p>}
    </div>
  );
}

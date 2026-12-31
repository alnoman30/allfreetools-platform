import { writeResult } from "@/lib/units/number";
import { BAR_KG, loadBar, type Plate } from "@/lib/units/plates";
import { cn } from "@/lib/utils";

/** The colors that plates have in competitions. */
const looks: Record<Plate, string> = {
  25: "h-14 w-3 bg-[#d8412f]",
  20: "h-14 w-2.75 bg-[#2f66d0]",
  15: "h-12 w-2.5 bg-[#f2b91d]",
  10: "h-10 w-2.25 bg-[#2f8f4e]",
  5: "h-7.5 w-2 bg-white",
  2.5: "h-6 w-1.75 bg-[#d8412f]",
  1.25: "h-5 w-1.5 bg-[#cbcfd8]",
};

/** The nearest weight that can be put on a bar, and the plates for one side. */
export function BarLoad({ kg }: { kg?: number }) {
  const load = kg === undefined ? undefined : loadBar(kg);
  const off = load && kg !== undefined ? load.total - kg : 0;
  return (
    <div className="flex min-h-22 items-center gap-4">
      <div aria-hidden className={cn("relative flex h-16 w-28 shrink-0 items-center gap-px overflow-hidden rounded-control bg-brand-tint pl-5", !load && "opacity-60")}>
        <span className="absolute left-0 h-1.25 w-full bg-[#a3abb9]" />
        <span className="absolute left-3.5 h-4.5 w-1.5 rounded-[1px] bg-[#8791a3]" />
        {load?.side.map((plate, index) => <span key={index} className={cn("relative shrink-0 rounded-[2px] shadow-[inset_0_0_0_1px_rgb(16_24_40/0.22)]", looks[plate])} />)}
      </div>
      {load ? (
        <div className="min-w-0 tabular-nums">
          <p className="text-h4 font-semibold">{load.total} kg</p>
          <p className="text-sm leading-5 text-muted-foreground">
            {load.side.length ? `Each side: ${load.side.join(" + ")}` : `Just the ${BAR_KG} kg bar`}
            <br />
            {Math.abs(off) < 0.05 ? "Exactly your weight" : `${writeResult(Math.abs(off), "1")} kg ${off > 0 ? "more" : "less"} than yours`}
          </p>
        </div>
      ) : (
        <p className="text-sm leading-5 text-muted-foreground">From 45 to 1,100 lb, this shows the closest load and its plates.</p>
      )}
    </div>
  );
}

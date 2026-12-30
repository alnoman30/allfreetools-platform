import { writeResult } from "@/lib/units/number";
import { KG_PER_LB } from "@/lib/units/weight";
import { cn } from "@/lib/utils";

const POUNDS = [5, 6, 7, 8, 9, 10, 11];
const OUNCES = Array.from({ length: 16 }, (_, ounce) => ounce);

/** Birth weights: every ounce from 5 to 12 pounds. */
export function BabyChart({ chosen, onPick }: { chosen?: number; onPick: (lb: number) => void }) {
  return (
    <table className="mt-4 w-full table-fixed text-center text-[0.8125rem] tabular-nums sm:text-sm">
      <caption className="sr-only">Baby weight in kilograms, from 5 lb to 11 lb 15 oz</caption>
      <thead>
        <tr className="h-9 text-muted-foreground">
          <th scope="col" className="w-11 font-normal sm:w-16">
            <span className="sr-only">Ounces</span>
          </th>
          {POUNDS.map((pound) => (
            <th key={pound} scope="col" className="font-semibold text-foreground">
              {pound} lb
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {OUNCES.map((ounce) => (
          <tr key={ounce} className="border-t">
            <th scope="row" className="font-normal text-muted-foreground">
              {ounce} oz
            </th>
            {POUNDS.map((pound) => {
              const lb = pound + ounce / 16;
              return (
                <td key={pound} className="p-0">
                  <button
                    type="button"
                    aria-label={`${pound} lb ${ounce} oz, ${writeResult(lb * KG_PER_LB, "2")} kg`}
                    aria-pressed={lb === chosen}
                    onClick={() => onPick(lb)}
                    className={cn("h-9 w-full font-medium transition-colors duration-120 focus-visible:-outline-offset-2", lb === chosen ? "bg-amber/35" : "hover:bg-brand-tint")}
                  >
                    {writeResult(lb * KG_PER_LB, "2")}
                  </button>
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

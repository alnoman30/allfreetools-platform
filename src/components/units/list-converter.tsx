import { ColumnConverter } from "@/components/units/column-converter";
import { writeResult, type Decimals } from "@/lib/units/number";
import { readWeight } from "@/lib/units/weight";

/** Many weights at once, for example a column out of a spreadsheet. */
export function ListConverter({ decimals }: { decimals: Decimals }) {
  return (
    <ColumnConverter
      from="Pounds"
      to="Kilograms"
      hint="Paste a column from a spreadsheet, one weight on each line."
      placeholder={"150\n162.5\n11 st 4 lb"}
      thing="a weight"
      read={(line) => {
        const { kg, problem } = readWeight(line, "lb");
        return kg === undefined ? { wrong: Boolean(problem) } : { text: writeResult(kg, decimals) };
      }}
      sumUp={(lines) => {
        const kg = lines.reduce((sum, line) => sum + (readWeight(line, "lb").kg ?? 0), 0);
        return `${lines.length.toLocaleString("en-US")} ${lines.length === 1 ? "weight" : "weights"}, ${writeResult(kg, decimals)} kg together.`;
      }}
    />
  );
}

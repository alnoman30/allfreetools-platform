import { QuickTable, type QuickList } from "@/components/units/quick-table";
import type { WeightUnit } from "@/lib/units/weight";

export type WeightList = QuickList;

/** The quick table, with the words for weights. */
export function WeightTable({ unit, ...props }: { unit: WeightUnit } & Omit<React.ComponentProps<typeof QuickTable>, "unit" | "name" | "thing">) {
  return <QuickTable thing="weight" name={unit === "kg" ? "Kilograms" : "Pounds"} unit={unit} {...props} />;
}

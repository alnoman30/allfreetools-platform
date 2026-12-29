import { Icon } from "@/components/tools/icon";
import type { FormatFamily } from "@/data/types";
import type { IconName } from "@/lib/icons";
import { cn } from "@/lib/utils";

const sizes = {
  sm: "size-9 rounded-[0.375rem] [&_svg]:size-5",
  md: "size-12 rounded-control [&_svg]:size-6.5",
  lg: "size-13 rounded-control [&_svg]:size-7 md:size-16 md:rounded-panel md:[&_svg]:size-8.5 lg:size-20 lg:[&_svg]:size-11",
};

/** The colors of the format chips, so a tile and the chip next to it belong together. */
const tones: Record<FormatFamily, string> = {
  document: "bg-family-document-soft text-family-document",
  image: "bg-family-image-soft text-family-image",
  media: "bg-family-media-soft text-family-media",
  text: "bg-family-text-soft text-family-text",
  data: "bg-family-data-soft text-family-data",
};

/** The icon of a tool or category on a light tile. What does not work yet is gray, so the ready ones stand out. */
export function IconTile({ name, tone, size = "md", quiet, className }: { name: IconName; tone: FormatFamily; size?: keyof typeof sizes; quiet?: boolean; className?: string }) {
  return (
    <span className={cn("grid shrink-0 place-items-center", sizes[size], quiet ? "bg-muted text-tertiary" : tones[tone], className)}>
      <Icon name={name} />
    </span>
  );
}

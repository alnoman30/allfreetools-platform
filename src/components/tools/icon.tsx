import { icons, type IconName } from "@/lib/icons";

/** Renders an icon named in a data file. Always decorative: the name sits next to it. */
export function Icon({ name, className }: { name: IconName; className?: string }) {
  const Component = icons[name];
  return <Component aria-hidden strokeWidth={1.75} className={className} />;
}

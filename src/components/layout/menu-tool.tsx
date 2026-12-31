import { IconTile } from "@/components/tools/icon-tile";
import { ToolLink } from "@/components/tools/tool-link";
import type { Tool } from "@/data/types";
import { toolIcon } from "@/lib/tools";
import { cn } from "@/lib/utils";

/** One line of the menus and the footer. Tools that are not ready yet have a gray name. */
export function MenuTool({ tool, onClick, size = "xs", className }: { tool: Tool; onClick?: () => void; size?: "xs" | "sm"; className?: string }) {
  const live = tool.status === "live";
  return (
    // No prefetch: a menu has more than a hundred links.
    <ToolLink
      tool={tool}
      prefetch={false}
      onClick={onClick}
      className={cn(
        "flex min-h-8 items-center gap-2.5 rounded-control px-2 py-1 text-sm leading-4.5 transition-colors duration-120 hover:bg-brand-soft hover:text-foreground",
        !live && "text-tertiary",
        className,
      )}
    >
      <IconTile src={toolIcon(tool)} size={size} />
      <span className="min-w-0">
        {tool.name}
        {!live && <span className="sr-only">, coming soon</span>}
      </span>
    </ToolLink>
  );
}

import Link from "next/link";

import type { Tool } from "@/data/types";
import { toolHref } from "@/lib/tools";

type ToolLinkProps = { tool: Tool; prefetch?: false } & Omit<React.ComponentProps<"a">, "href">;

/**
 * A link to a tool. Use this instead of `Link`, because isolated tools only get their
 * special headers when the browser loads their page anew.
 */
export function ToolLink({ tool, prefetch, ...props }: ToolLinkProps) {
  if (tool.isolated) return <a href={toolHref(tool)} {...props} />;
  return <Link href={toolHref(tool)} prefetch={prefetch} {...props} />;
}

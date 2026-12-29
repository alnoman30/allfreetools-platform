import type { Tool } from "@/data/types";

import { FileWorkspace } from "./file-workspace";
import { FormWorkspace } from "./form-workspace";
import { TextWorkspace } from "./text-workspace";

/** Picks the workspace a tool needs. Add a case here for a new kind of tool. */
export function Workspace({ tool }: { tool: Tool }) {
  if (tool.workspace === "text") return <TextWorkspace tool={tool} />;
  if (tool.workspace === "form" || !tool.accepts.length) return <FormWorkspace tool={tool} />;
  return <FileWorkspace tool={tool} />;
}

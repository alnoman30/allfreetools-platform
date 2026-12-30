import { Server, ShieldCheck } from "lucide-react";

import { fileHandling } from "@/config/site";
import type { Tool } from "@/data/types";
import { cn } from "@/lib/utils";

/** One quiet note per tool: where the work happens, and what that means for people's files. */
export function FileLabel({ tool, className }: { tool: Tool; className?: string }) {
  const { Icon, title, body } = note(tool);
  return (
    <aside aria-label="Your privacy" className={cn("flex gap-3.5 rounded-panel bg-brand-soft/70 px-5 py-4.5", className)}>
      <Icon aria-hidden className="size-6 shrink-0 text-brand-text" strokeWidth={1.75} />
      <div>
        <p className="font-semibold">{title}</p>
        <p className="mt-0.5 text-sm leading-5.5 text-pretty text-muted-foreground">{body}</p>
      </div>
    </aside>
  );
}

function note({ runtime, workspace, remembers }: Tool) {
  const typed = workspace === "text" || workspace === "form" || workspace === "play";
  if (runtime === "browser") {
    return {
      Icon: ShieldCheck,
      title: "Stays on your device",
      body: remembers
        ? "What you enter is not sent to us. It stays in this browser until you clear it."
        : workspace === "play"
          ? "This runs on the page itself. Nothing you do here is sent to us."
          : typed
            ? "This page does the work itself. What you enter is not sent to us, so there is nothing to delete."
            : "This page does the work itself. Your file is not uploaded, so there is nothing to delete.",
    };
  }
  const { deletedAfter, kept } = fileHandling;
  return {
    Icon: Server,
    title: "Works on our servers",
    body: [
      `Your ${typed ? "text" : "file"} travels over an encrypted connection.`,
      deletedAfter ? `It is deleted after ${deletedAfter}.` : "Before this tool opens, we will say here when it is deleted.",
      kept && `We keep: ${kept}.`,
    ]
      .filter(Boolean)
      .join(" "),
  };
}

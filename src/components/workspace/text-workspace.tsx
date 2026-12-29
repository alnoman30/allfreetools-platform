"use client";

import { useId, useState } from "react";

import { Button } from "@/components/ui/button";
import { NotConnectedNote } from "@/components/workspace/not-connected-note";
import type { Tool } from "@/data/types";

export function TextWorkspace({ tool }: { tool: Tool }) {
  const id = useId();
  const [text, setText] = useState("");
  const live = tool.status === "live";

  return (
    <div>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label htmlFor={id} className="block text-sm font-medium">
            {tool.input.label}
          </label>
          <textarea
            id={id}
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="Type or paste here"
            className="mt-2 block h-56 w-full resize-y rounded-panel border border-input bg-background p-4 placeholder:text-tertiary placeholder:opacity-100 md:h-68"
          />
        </div>
        <div className="flex flex-col">
          <p className="text-sm font-medium">{tool.output.label}</p>
          <div className="mt-2 grid min-h-28 flex-1 place-items-center rounded-panel bg-subtle p-4 text-center text-sm text-tertiary">
            Your result will appear here.
          </div>
        </div>
      </div>
      <div className="mt-4 flex gap-3">
        <Button type="button" disabled={!live}>
          Start
        </Button>
        <Button type="button" variant="outline" disabled={!text} onClick={() => setText("")}>
          Clear text
        </Button>
      </div>
      {!live && (
        <NotConnectedNote className="mt-4">This tool is not connected yet. What you type stays on this page.</NotConnectedNote>
      )}
    </div>
  );
}

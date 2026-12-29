"use client";

import { useRef, useState } from "react";
import { FileUp } from "lucide-react";

import { Button } from "@/components/ui/button";
import { FileRow } from "@/components/workspace/file-row";
import { NotConnectedNote } from "@/components/workspace/not-connected-note";
import type { Tool } from "@/data/types";
import { acceptAttribute, acceptedFormats, withArticle } from "@/lib/format";
import { acceptsExtension, fileExtension } from "@/lib/search";
import { cn } from "@/lib/utils";

/**
 * Choosing files works: drop, browse, check the type, remove. Processing does
 * not exist yet, so the start button stays off and the page says why. When the
 * API is ready, call `createJob` from "@/lib/api/client" in `start`.
 */
export function FileWorkspace({ tool }: { tool: Tool }) {
  const input = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const live = tool.status === "live";
  const what = tool.multiple ? "your files" : withArticle(tool.input.label);

  function addFiles(list: FileList | null) {
    if (!list?.length) return;
    const chosen = Array.from(list);
    const allowed = chosen.filter((file) => acceptsExtension(tool, fileExtension(file.name)));
    const refused = chosen.filter((file) => !allowed.includes(file));

    if (refused.length) {
      const names = refused.length === 1 ? `“${refused[0].name}”` : `${refused.length} files`;
      setError(`${names} cannot be used here. ${tool.name} takes ${acceptedFormats(tool)}.`);
    } else if (!tool.multiple && allowed.length > 1) {
      setError(`${tool.name} works on one file at a time. We kept “${allowed[0].name}”.`);
    } else {
      setError(null);
    }
    if (allowed.length) setFiles((current) => (tool.multiple ? [...current, ...allowed] : allowed.slice(0, 1)));
  }

  return (
    <div>
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          addFiles(event.dataTransfer.files);
        }}
        className={cn(
          "rounded-panel border-2 border-dashed border-brand-line/60 bg-brand-tint transition-colors duration-120",
          dragging && "border-solid border-brand-line bg-brand-soft",
        )}
      >
        <input
          ref={input}
          type="file"
          className="hidden"
          tabIndex={-1}
          aria-hidden
          multiple={tool.multiple}
          accept={acceptAttribute(tool)}
          onChange={(event) => {
            addFiles(event.target.files);
            event.target.value = "";
          }}
        />
        {files.length === 0 ? (
          <div className="flex min-h-75 flex-col items-center justify-center px-6 py-8 text-center">
            <FileUp aria-hidden className="size-9 text-brand-text" strokeWidth={1.5} />
            <p className="mt-4 text-h3 font-semibold">{dragging ? `Drop to add ${tool.multiple ? "them" : `your ${withArticle(tool.input.label).replace(/^an? /, "")}`}` : `Drop ${what} here`}</p>
            <Button type="button" className="mt-4" onClick={() => input.current?.click()}>
              Browse files
            </Button>
            <p className="mt-4 text-sm text-muted-foreground">Accepts {acceptedFormats(tool)}.</p>
          </div>
        ) : (
          <div className="flex min-h-75 flex-col p-5 md:p-6">
            <ul className="rounded-control bg-background px-4 [&>li:last-child]:border-b-0">
              {files.map((file, index) => (
                <FileRow
                  key={`${file.name}-${file.lastModified}-${index}`}
                  name={file.name}
                  size={file.size}
                  state={{ status: "selected" }}
                  onRemove={() => {
                    setFiles(files.filter((_, position) => position !== index));
                    setError(null);
                  }}
                />
              ))}
            </ul>
            <div className="mt-auto flex flex-wrap items-center gap-3 pt-6">
              <Button type="button" disabled={!live}>
                Start
              </Button>
              <Button type="button" variant="outline" onClick={() => input.current?.click()}>
                {tool.multiple ? "Add more files" : "Choose another file"}
              </Button>
            </div>
          </div>
        )}
      </div>
      <p role="alert" className={error ? "mt-3 rounded-control bg-error-soft px-4 py-3 text-sm text-error" : "sr-only"}>
        {error}
      </p>
      {!live && (
        <NotConnectedNote className="mt-3">
          This tool is not connected yet. You can choose a file to see how the page works, but it stays on your device and nothing is
          changed.
        </NotConnectedNote>
      )}
    </div>
  );
}

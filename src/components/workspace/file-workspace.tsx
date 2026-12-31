"use client";

import { useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { DropZone } from "@/components/workspace/drop-zone";
import { FileRow } from "@/components/workspace/file-row";
import { NotConnectedNote } from "@/components/workspace/not-connected-note";
import type { Tool } from "@/data/types";
import { acceptAttribute, acceptedFormats } from "@/lib/format";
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
  const formats = tool.accepts.includes("*") ? [] : [...new Set(tool.accepts.map((ext) => (ext === "jpeg" ? "JPG" : ext.toUpperCase())))];
  const kind = formats.length === 1 ? `${formats[0]} ` : "";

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
          <DropZone
            label={formats[0] ?? "FILE"}
            drawing={tool.workspace === "image" ? "picture" : "lines"}
            button={tool.multiple ? `Choose ${kind}files` : `Choose ${kind ? `a ${kind}` : "a "}file`}
            hint={`Accepts ${acceptedFormats(tool)}.`}
            dragging={dragging}
            onBrowse={() => input.current?.click()}
          />
        ) : (
          <div className={cn("flex min-h-75 flex-col rounded-panel border border-brand-line bg-brand-tint p-5 transition-colors duration-120 md:p-6", dragging && "bg-brand-soft")}>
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

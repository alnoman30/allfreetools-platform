import { CircleAlert, CircleCheck, FileText, LoaderCircle, X } from "lucide-react";

import { formatBytes } from "@/lib/format";

/** Every state a file can be in. Only "selected" is used until the API exists. */
export type FileState =
  | { status: "selected" }
  | { status: "uploading"; progress?: number }
  | { status: "processing"; progress?: number }
  | { status: "ready" }
  | { status: "failed"; message: string };

const labels = {
  selected: "On this device",
  uploading: "Uploading",
  processing: "Processing",
  ready: "Ready",
} as const;

export function FileRow({ name, size, state, onRemove }: { name: string; size: number; state: FileState; onRemove?: () => void }) {
  const busy = state.status === "uploading" || state.status === "processing";
  const progress = busy ? state.progress : undefined;

  return (
    <li className="relative flex min-h-16 items-center gap-4 border-b py-2">
      {state.status === "failed" ? (
        <CircleAlert aria-hidden className="size-6 shrink-0 text-error" strokeWidth={1.75} />
      ) : state.status === "ready" ? (
        <CircleCheck aria-hidden className="size-6 shrink-0 text-success" strokeWidth={1.75} />
      ) : busy ? (
        <LoaderCircle aria-hidden className="size-6 shrink-0 animate-spin text-brand-text" strokeWidth={1.75} />
      ) : (
        <FileText aria-hidden className="size-6 shrink-0 text-brand-text" strokeWidth={1.75} />
      )}
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium">{name}</span>
        <span className={state.status === "failed" ? "text-sm text-error" : "text-sm text-tertiary"}>
          {state.status === "failed" ? state.message : `${formatBytes(size)}, ${labels[state.status].toLowerCase()}`}
        </span>
      </span>
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${name}`}
          className="grid size-11 shrink-0 place-items-center rounded-control text-tertiary transition-colors duration-120 hover:bg-accent hover:text-foreground"
        >
          <X className="size-5" strokeWidth={1.75} />
        </button>
      )}
      {progress !== undefined && (
        <progress aria-label={`${name}, progress`} value={progress} max={1} className="absolute inset-x-0 -bottom-px h-0.5 w-full accent-brand" />
      )}
    </li>
  );
}

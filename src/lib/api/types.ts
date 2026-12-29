/**
 * Contract between this frontend and the future Go API. Nothing in the UI calls
 * it yet. Agree on these shapes with the backend team before building on them.
 */

export type JobState = "queued" | "processing" | "done" | "failed";

export interface Job {
  id: string;
  /** "category/slug", the same id the registry uses. */
  tool: string;
  state: JobState;
  /** 0 to 1. Missing when the server cannot tell. */
  progress?: number;
  outputs?: { name: string; bytes: number; url: string }[];
  /** ISO time after which the files are gone. Shown to people as is. */
  deletesAt?: string;
  error?: ApiErrorBody;
}

export interface ApiErrorBody {
  /** Stable code for the UI, for example "file_locked" or "file_too_large". */
  code: string;
  message: string;
}

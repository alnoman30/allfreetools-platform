import type { ApiErrorBody, Job } from "./types";

const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");

/** The UI checks this and says "not connected yet" instead of pretending. */
export const isApiConfigured = Boolean(baseUrl);

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly body: ApiErrorBody,
  ) {
    super(body.message);
    this.name = "ApiError";
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  if (!baseUrl) {
    throw new ApiError(0, { code: "not_configured", message: "NEXT_PUBLIC_API_URL is not set." });
  }
  const response = await fetch(`${baseUrl}${path}`, init);
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as ApiErrorBody | null;
    throw new ApiError(response.status, body ?? { code: "unknown", message: response.statusText });
  }
  return (await response.json()) as T;
}

export function createJob(tool: string, files: File[], options: Record<string, unknown>, signal?: AbortSignal) {
  const form = new FormData();
  form.set("tool", tool);
  form.set("options", JSON.stringify(options));
  for (const file of files) form.append("files", file);
  return request<Job>("/v1/jobs", { method: "POST", body: form, signal });
}

export function getJob(id: string, signal?: AbortSignal) {
  return request<Job>(`/v1/jobs/${encodeURIComponent(id)}`, { signal });
}

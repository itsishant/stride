import { mutate } from "swr";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public fields: Record<string, string> = {},
  ) {
    super(message);
  }
}

export const openFresh = (path: string) => window.location.assign(path);

const OFFLINE = "Can't reach Stride right now. Check your connection and try again.";

export async function api<T = void>(path: string, method = "GET", body?: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, OFFLINE);
  }
  const data = await response.json().catch(() => null);
  if (response.ok) return data as T;
  if (response.status === 401 && path !== "/auth/login") openFresh(`/login?next=${window.location.pathname}`);
  throw new ApiError(response.status, data?.message ?? OFFLINE, data?.fields);
}

export const refreshAll = () => mutate(() => true);
export const messageOf = (error: unknown) => (error instanceof ApiError ? error.message : "Something went wrong. Try again.");
export const fieldsOf = (error: unknown) => (error instanceof ApiError ? error.fields : {});

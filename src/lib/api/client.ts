import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { apiConfig } from "./config";
import { endpoints } from "./endpoints";
import { ApiError } from "./errors";
import { SESSION_COOKIE } from "./session-cookie";

export type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
export type Query = Record<string, string | undefined>;

/** Calls that work without being signed in. */
const PUBLIC_PATHS = new Set([endpoints.login, endpoints.forgotPassword, endpoints.health]);

const RETRY_STATUS = new Set([502, 503, 504]);

/**
 * The only place that talks to the backend. Runs on the server, so the backend
 * address and the user's token never reach the browser.
 */
async function request<T>(method: Method, path: string, body?: unknown, query: Query = {}): Promise<T> {
  // Fleet data is per request; never bake it into the build output.
  await connection();
  const config = apiConfig();
  const isPublic = PUBLIC_PATHS.has(path);
  const token = isPublic ? undefined : (await cookies()).get(SESSION_COOKIE)?.value;
  if (!isPublic && !token) signedOut(method);

  if (config.mode === "mock") {
    const { handleMock } = await import("./mock/router");
    return (await handleMock(method, path, body, query)) as T;
  }

  const params = new URLSearchParams(Object.entries(query).filter((e): e is [string, string] => e[1] !== undefined));
  const url = `${config.baseUrl}${path}${params.size ? `?${params}` : ""}`;
  const isForm = body instanceof FormData;
  const init: RequestInit = {
    method,
    headers: {
      Accept: "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      // fetch sets the multipart boundary itself for FormData.
      ...(body !== undefined && !isForm ? { "Content-Type": "application/json" } : {}),
    },
    body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
  };

  // Only reads are retried: repeating a write could run a vehicle command twice.
  const attempts = method === "GET" ? 2 : 1;
  for (let attempt = 1; ; attempt++) {
    const last = attempt === attempts;
    let res: Response;
    let text: string;
    try {
      res = await fetch(url, { ...init, signal: AbortSignal.timeout(config.timeoutMs) });
      text = await res.text();
    } catch (cause) {
      if (!last) continue;
      console.error(`[api] ${method} ${path} failed`, cause);
      throw new ApiError(0, "Network error or timeout");
    }

    if (res.ok) return parseJson(text, method, path) as T;
    if (res.status === 401 && !isPublic) signedOut(method);
    if (!last && RETRY_STATUS.has(res.status)) continue;

    console.error(`[api] ${method} ${path} -> ${res.status}`);
    const message = res.status < 500 ? errorMessage(text) : undefined;
    throw new ApiError(res.status, message ?? `HTTP ${res.status}`, message !== undefined);
  }
}

/** Pages go to the sign-in screen. Writes return a message instead, so an open form is not lost. */
function signedOut(method: Method): never {
  if (method === "GET") redirect("/login?expired=1");
  throw new ApiError(401, "Not signed in");
}

function parseJson(text: string, method: Method, path: string): unknown {
  if (!text) return undefined;
  try {
    return JSON.parse(text);
  } catch {
    console.error(`[api] ${method} ${path} returned invalid JSON`);
    throw new ApiError(502, "Invalid response");
  }
}

/** Backend error bodies are `{ "message": "..." }`. */
function errorMessage(text: string): string | undefined {
  try {
    const { message } = JSON.parse(text);
    return typeof message === "string" && message ? message : undefined;
  } catch {
    return undefined;
  }
}

export const api = {
  get: <T>(path: string, query?: Query) => request<T>("GET", path, undefined, query),
  post: <T>(path: string, body?: unknown) => request<T>("POST", path, body),
  put: <T>(path: string, body?: unknown) => request<T>("PUT", path, body),
  patch: <T>(path: string, body?: unknown) => request<T>("PATCH", path, body),
  delete: <T = void>(path: string) => request<T>("DELETE", path),
};

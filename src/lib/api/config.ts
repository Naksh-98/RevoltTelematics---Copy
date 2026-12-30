import "server-only";

export type ApiConfig = { mode: "mock" } | { mode: "live"; baseUrl: string; timeoutMs: number };

/** Read on every call, not at build time, so one build can run in any environment. */
export function apiConfig(): ApiConfig {
  const mode = process.env.API_MODE || "mock";
  if (mode === "mock") return { mode };
  if (mode !== "live") throw new Error(`API_MODE must be "mock" or "live", got "${mode}"`);

  const baseUrl = process.env.API_BASE_URL?.replace(/\/+$/, "");
  if (!baseUrl) throw new Error("API_BASE_URL is required when API_MODE=live");
  return { mode, baseUrl, timeoutMs: Number(process.env.API_TIMEOUT_MS) || 10_000 };
}

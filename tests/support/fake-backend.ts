import http from "node:http";
import { handleMock } from "@/lib/api/mock/router";
import type { Method } from "@/lib/api/client";
import { BACKEND_URL } from "./backend-url";

/** How the backend misbehaves. Set with `setBackend()` from backend.ts. */
export type BackendMode = "ok" | "down" | "flaky" | "expired" | "expired-writes" | "slow-writes" | "unhealthy";
export type LoggedCall = { method: string; path: string; search: string; auth: string | null };

const SLOW_MS = 6000;

/** Playwright global setup: a real HTTP server that answers like the demo backend. */
export default function startFakeBackend() {
  let mode: BackendMode = "ok";
  let calls: LoggedCall[] = [];
  let hits: Record<string, number> = {};

  const server = http.createServer(async (req, res) => {
    const send = (status: number, body?: unknown) => {
      res.writeHead(status, { "content-type": "application/json" });
      res.end(body === undefined ? "" : JSON.stringify(body));
    };
    const url = new URL(req.url ?? "/", BACKEND_URL);
    if (url.pathname === "/_mode") {
      mode = url.searchParams.get("value") as BackendMode;
      calls = [];
      hits = {};
      return send(204);
    }
    if (url.pathname === "/_calls") return send(200, calls);

    const method = (req.method ?? "GET") as Method;
    const path = url.pathname.replace(/^\/v1/, "");
    const isWrite = method !== "GET";
    calls.push({ method, path, search: url.search, auth: req.headers.authorization ?? null });

    if (mode === "down") return send(500, { message: "INTERNAL DETAIL" });
    if (mode === "unhealthy" && path === "/health") return send(500);
    if (mode === "expired" && !/^\/(auth|health)/.test(path)) return send(401);
    if (mode === "expired-writes" && isWrite) return send(401);
    if (mode === "slow-writes" && isWrite) return void setTimeout(() => send(200, {}), SLOW_MS);
    if (mode === "flaky") {
      const key = `${method} ${path}`;
      hits[key] = (hits[key] ?? 0) + 1;
      if (hits[key] % 2) return send(503);
    }

    try {
      const chunks: Buffer[] = [];
      for await (const chunk of req) chunks.push(chunk);
      const type = req.headers["content-type"] ?? "";
      const raw = new Response(Buffer.concat(chunks), { headers: { "content-type": type } });
      const body = type.includes("multipart") ? await raw.formData() : type.includes("json") ? await raw.json() : undefined;
      const data = await handleMock(method, path, body, Object.fromEntries(url.searchParams));
      if (data === undefined) send(204);
      else send(200, data);
    } catch (e) {
      const { status = 500, message } = e as { status?: number; message: string };
      send(status, { message });
    }
  });

  return new Promise<() => void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(Number(new URL(BACKEND_URL).port), () =>
      resolve(() => {
        server.close();
        server.closeAllConnections();
      }),
    );
  });
}

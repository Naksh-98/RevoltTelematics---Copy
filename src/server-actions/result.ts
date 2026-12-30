import "server-only";
import { unstable_rethrow } from "next/navigation";
import { ApiError } from "@/lib/api/errors";
import type { Result } from "@/types/result";

/**
 * Turn a service call into a Result. Next.js hides thrown error messages from the
 * browser in production, so expected failures are returned instead of thrown.
 */
export async function toResult<T>(call: () => Promise<T>): Promise<Result<T>> {
  try {
    return { ok: true, data: await call() };
  } catch (e) {
    unstable_rethrow(e);
    if (e instanceof ApiError) return { ok: false, error: e.userMessage };
    console.error("[server-action]", e);
    return { ok: false, error: "Something went wrong. Try again." };
  }
}

"use client";

import { useCallback, useRef } from "react";
import { useToast } from "@/components/ui/toast";
import type { Result } from "@/types/result";

/**
 * Runs a server action and shows a toast if it fails.
 * While a call with the same `key` is running, repeats (e.g. a double click) are ignored.
 */
export function useApiAction() {
  const toast = useToast();
  const running = useRef(new Set<string>());

  return useCallback(
    async <T>(key: string, call: () => Promise<Result<T>>): Promise<Result<T>> => {
      if (running.current.has(key)) return { ok: false, error: "Already running" };
      running.current.add(key);
      try {
        const result = await call();
        if (!result.ok) toast(result.error, "error");
        return result;
      } catch {
        // The browser could not reach our own server.
        const error = "Connection lost. Check your network and try again.";
        toast(error, "error");
        return { ok: false, error };
      } finally {
        running.current.delete(key);
      }
    },
    [toast],
  );
}

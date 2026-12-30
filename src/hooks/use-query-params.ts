"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useTransition } from "react";

/** Changes some URL parameters and keeps the others; null removes one. */
export function useQueryParams() {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, start] = useTransition();
  const setParams = useCallback(
    (patch: Record<string, string | null>) => {
      const params = new URLSearchParams(window.location.search);
      for (const [key, value] of Object.entries(patch)) {
        if (value === null) params.delete(key);
        else params.set(key, value);
      }
      start(() => router.replace(`${pathname}?${params}`, { scroll: false }));
    },
    [pathname, router],
  );
  return { setParams, pending };
}

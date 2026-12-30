"use client";

import { useEffect, type RefObject } from "react";

/** Closes an open menu on Escape or a click outside `root`. */
export function useDismiss(open: boolean, close: (reason: "escape" | "outside") => void, root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => !root.current?.contains(e.target as Node) && close("outside");
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close("escape");
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close, root]);
}

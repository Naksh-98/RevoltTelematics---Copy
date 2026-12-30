"use client";

import { useEffect, type ReactNode } from "react";

type ModalProps = {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  /** Tailwind max-width class for the dialog panel. */
  size?: string;
  /** "center" dialog or "right" side drawer. */
  variant?: "center" | "right";
  labelledBy?: string;
};

/** Overlay dialog / drawer. Closes on Escape and backdrop click. */
export function Modal({ open, onClose, children, size = "max-w-2xl", variant = "center", labelledBy }: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const isDrawer = variant === "right";

  return (
    <div
      className={`fixed inset-0 z-[60] m-0! flex bg-inverse-surface/40 backdrop-blur-sm ${
        isDrawer ? "justify-end" : "items-center justify-center p-4"
      }`}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        className={`w-full ${size} bg-surface-container-lowest shadow-2xl ${
          isDrawer ? "flex h-full flex-col overflow-y-auto" : "max-h-[90vh] overflow-y-auto rounded-2xl"
        }`}
      >
        {children}
      </div>
    </div>
  );
}

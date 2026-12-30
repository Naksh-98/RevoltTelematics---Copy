import type { ReactNode } from "react";

/** The mono line under a card, separated by a hairline. */
export function PanelFooter({ children }: { children: ReactNode }) {
  return <div className="mt-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-slate-100 pt-3 font-mono text-[11px] text-slate-500">{children}</div>;
}

export function PanelEmpty({ children = "No data for this time range." }: { children?: ReactNode }) {
  return <p className="flex min-h-24 flex-1 items-center justify-center text-center text-xs text-slate-500">{children}</p>;
}

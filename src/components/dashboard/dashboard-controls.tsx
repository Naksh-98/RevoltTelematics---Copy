"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition, type ComponentProps } from "react";
import { Icon } from "@/components/ui/icon";
import { pollIntervals } from "@/lib/constants/dashboard";
import { RangeControl } from "./range-control";

type Props = ComponentProps<typeof RangeControl> & { initialPollMs?: number; hideRange?: boolean };

/** Time range, automatic refresh and "refresh now". */
export function DashboardControls({ initialPollMs = pollIntervals[0].ms, hideRange, ...range }: Props) {
  const router = useRouter();
  const [pollMs, setPollMs] = useState<number>(initialPollMs);
  const [refreshing, startRefresh] = useTransition();

  useEffect(() => {
    // Wait for the last refresh to finish. When loading takes longer than the interval, overlapping
    // refreshes would keep starting over, and even a click to another page would never complete.
    if (!pollMs || refreshing) return;
    const id = setInterval(() => {
      if (!document.hidden) startRefresh(() => router.refresh());
    }, pollMs);
    return () => clearInterval(id);
  }, [pollMs, refreshing, router]);

  return (
    <div className="flex flex-wrap items-center gap-3">
      {!hideRange && <RangeControl {...range} />}
      <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-600">
        <span className="text-slate-400">Poll:</span>
        <select className="cursor-pointer bg-transparent font-medium text-slate-800 focus:outline-none" value={pollMs} onChange={(e) => setPollMs(Number(e.target.value))}>
          {pollIntervals.map((p) => (
            <option key={p.ms} value={p.ms}>
              {p.label}
            </option>
          ))}
        </select>
      </label>
      <button
        type="button"
        onClick={() => startRefresh(() => router.refresh())}
        className="flex items-center gap-1.5 rounded-xl bg-sky-600 px-3.5 py-1.5 text-xs font-medium text-white shadow-xs transition-colors hover:bg-sky-700"
      >
        <Icon name="refresh" className={`text-[16px] ${refreshing ? "animate-spin" : ""}`} />
        <span>Poll Now</span>
      </button>
    </div>
  );
}

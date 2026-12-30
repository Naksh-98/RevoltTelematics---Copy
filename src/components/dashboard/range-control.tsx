"use client";

import { Icon } from "@/components/ui/icon";
import { useQueryParams } from "@/hooks/use-query-params";
import { useTransientState } from "@/hooks/use-transient-state";
import { timeRanges } from "@/lib/constants/dashboard";
import { rangeLabel } from "@/lib/time-range";
import type { SavedRange } from "@/types/dashboard";
import { RangePicker } from "./range-picker";

type Props = {
  range: string;
  /** URL parameter that holds the range. */
  param?: string;
  /** Set to also offer custom ranges. */
  custom?: { timezone: string; saved: SavedRange[]; onSave?: (saved: SavedRange[]) => Promise<void> };
};

export function RangeControl({ range, param = "range", custom }: Props) {
  const { setParams } = useQueryParams();
  const [picking, setPicking] = useTransientState(false);
  const isPreset = timeRanges.some((r) => r === range);
  const button = (active: boolean) => `rounded-lg px-3 py-1.5 transition-colors ${active ? "bg-white font-semibold text-sky-700 shadow-2xs" : "text-slate-600 hover:text-slate-900"}`;

  return (
    <div className="inline-flex max-w-full flex-wrap rounded-xl border border-slate-200/60 bg-slate-100 p-1 text-xs font-medium">
      {timeRanges.map((r) => (
        <button key={r} type="button" onClick={() => setParams({ [param]: r })} className={button(r === range)}>
          {r}
        </button>
      ))}
      {custom && (
        <button type="button" onClick={() => setPicking(true)} aria-label="Custom time range" className={`flex items-center gap-1 ${button(!isPreset)}`}>
          <Icon name="calendar_month" className="text-[15px]" />
          {isPreset ? "Custom" : (custom.saved.find((s) => s.range === range)?.label ?? rangeLabel(range, custom.timezone))}
        </button>
      )}
      {picking && custom && (
        <RangePicker
          range={range}
          {...custom}
          onClose={() => setPicking(false)}
          onPick={(next) => {
            setPicking(false);
            setParams({ [param]: next });
          }}
        />
      )}
    </div>
  );
}

"use client";

import { useState } from "react";
import type { Bar } from "./panel-data";
import { PanelEmpty, PanelFooter } from "./panel-parts";

type Props = { bars: Bar[]; format: (value: number) => string; footer: string; /** Bars that touch, as in a histogram. */ joined?: boolean };

const MAX_LABELS = 8;

export function BarPanel({ bars, format, footer, joined }: Props) {
  const [active, setActive] = useState<number | null>(null);
  if (bars.length === 0) return <PanelEmpty />;

  const top = Math.max(0, ...bars.map((b) => b.value));
  const bottom = Math.min(0, ...bars.map((b) => b.value));
  const span = top - bottom || 1;
  const showValues = bars.length <= MAX_LABELS;
  const labelEvery = Math.ceil(bars.length / 5);
  const shown = active === null ? null : bars[active];

  return (
    <div className="flex flex-1 flex-col">
      <div className={`flex min-h-36 flex-1 items-stretch pt-5 ${joined || !showValues ? "gap-0.5" : "gap-3"}`}>
        {bars.map((b, i) => (
          <div
            key={`${b.label}${i}`}
            tabIndex={0}
            role="img"
            aria-label={`${b.label}: ${format(b.value)}`}
            onPointerEnter={() => setActive(i)}
            onPointerLeave={() => setActive(null)}
            onFocus={() => setActive(i)}
            onBlur={() => setActive(null)}
            className="relative min-w-0 flex-1 rounded focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:outline-none"
          >
            {showValues && (
              <span className="absolute inset-x-0 -translate-y-full truncate pb-1 text-center font-mono text-[10px] text-slate-500" style={{ top: `${((top - Math.max(0, b.value)) / span) * 100}%` }}>
                {format(b.value)}
              </span>
            )}
            <span
              className={`absolute inset-x-0 transition-colors ${b.value < 0 ? "rounded-b-lg" : joined ? "rounded-t" : "rounded-t-lg"} ${active === i ? "bg-emerald-600" : "bg-emerald-500/80"}`}
              style={{ top: `${((top - Math.max(0, b.value)) / span) * 100}%`, height: `${Math.max((Math.abs(b.value) / span) * 100, b.value === 0 ? 0 : 1)}%` }}
            />
          </div>
        ))}
      </div>
      <div className={`mt-1.5 flex font-mono text-[11px] font-semibold text-slate-700 ${joined || !showValues ? "gap-0.5" : "gap-3"}`} aria-hidden="true">
        {bars.map((b, i) => (
          <span key={`${b.label}${i}`} title={b.label} className={`min-w-0 flex-1 text-center ${showValues && !joined ? "truncate" : "whitespace-nowrap"}`}>
            {showValues && !joined ? b.label : i % labelEvery === 0 ? b.label.split("–")[0] : ""}
          </span>
        ))}
      </div>
      <PanelFooter>
        <span>{footer}</span>
        <span className="text-slate-700">{shown ? `${shown.label}: ${format(shown.value)}` : `Highest ${format(Math.max(...bars.map((b) => b.value)))}`}</span>
      </PanelFooter>
    </div>
  );
}

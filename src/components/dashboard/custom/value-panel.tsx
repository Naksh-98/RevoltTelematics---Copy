import { Icon } from "@/components/ui/icon";
import type { DashboardData, Panel } from "@/types/dashboard";
import { aggregateLabel, aggregateSeries, formatAggregate, formatReading, joinAggregate, type PanelSeries } from "./panel-data";
import { PanelEmpty } from "./panel-parts";

type Props = { panel: Panel; series: PanelSeries[]; data: DashboardData };

const share = (value: number, min: number, max: number) => (max > min ? Math.min(1, Math.max(0, (value - min) / (max - min))) : 0);

/** Same layout as the default dashboard's figures: number, badge, bar, details. */
export function ValuePanel({ panel, series, data }: Props) {
  const { aggregate: how = "last", decimals, prefix, suffix } = panel.options;
  const value = aggregateSeries(series, how);
  if (series.length === 0 || value === null) return <PanelEmpty />;
  const { field } = series[0];
  const { number, unit } = formatAggregate(field, value, how, decimals);
  const inRange = !field.states && how !== "sum" && how !== "count" && how !== "distinct";
  const detail = (label: string, kind: "min" | "avg" | "max") => {
    const v = aggregateSeries(series, kind);
    return v === null ? "" : `${label}: ${joinAggregate(formatAggregate(field, v, kind, decimals))}`;
  };

  return (
    <div className="flex flex-1 flex-col justify-between">
      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
          <p className="min-w-0 break-words">
            {prefix && <span className="mr-1 text-xs font-medium text-slate-500">{prefix}</span>}
            <span className="text-2xl font-bold tracking-tight text-slate-900">
              {number}
              {unit === "%" && unit}
            </span>
            {unit && unit !== "%" && <span className="ml-1 text-xs font-medium text-slate-500">{unit}</span>}
            {suffix && <span className="ml-1 text-xs font-medium text-slate-500">{suffix}</span>}
          </p>
          <span className="inline-flex shrink-0 items-center gap-1 rounded bg-sky-50 px-1.5 py-0.5 text-[10px] font-semibold text-sky-700">
            {how === "last" && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-sky-500" />}
            {aggregateLabel(how)}
          </span>
        </div>
        {inRange && (
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-sky-500 transition-all duration-500" style={{ width: `${share(value, field.min, field.max) * 100}%` }} />
          </div>
        )}
      </div>
      <div className="mt-3 flex flex-col gap-1 border-t border-slate-100 pt-2 font-mono text-[10px] text-slate-500">
        {!field.states && (
          <div className="flex flex-wrap justify-between gap-x-2">
            <span>{detail("Low", "min")}</span>
            <span>{detail("High", "max")}</span>
          </div>
        )}
        <div className="flex flex-wrap justify-between gap-x-2">
          <span>{field.label}</span>
          <span>{data.kind === "fleet" ? `${series.length} devices` : !field.states && detail("Avg", "avg")}</span>
        </div>
      </div>
    </div>
  );
}

const ARC = Math.PI * 40;

export function GaugePanel({ panel, series }: Omit<Props, "data">) {
  const { decimals, percent } = panel.options;
  const value = aggregateSeries(series, "last");
  if (series.length === 0 || value === null) return <PanelEmpty />;
  const { field } = series[0];
  const { min = field.min, max = field.max } = panel.options;
  const filled = share(value, min, max);
  return (
    <div className="flex flex-1 flex-col items-center justify-center">
      <div className="relative w-full max-w-44">
        <svg viewBox="0 0 100 56" className="w-full" aria-hidden="true">
          <path d="M10,50 A40,40 0 0 1 90,50" fill="none" stroke="#f1f5f9" strokeWidth="9" strokeLinecap="round" />
          {filled > 0 && <path d="M10,50 A40,40 0 0 1 90,50" fill="none" stroke="#0ea5e9" strokeWidth="9" strokeLinecap="round" strokeDasharray={`${filled * ARC} ${ARC}`} />}
        </svg>
        <p className="absolute inset-x-0 bottom-0 text-center text-xl font-bold tracking-tight text-slate-900">{percent ? `${Math.round(filled * 100)}%` : formatReading(field, value, decimals)}</p>
      </div>
      <p className="mt-1 flex w-full max-w-44 justify-between px-2 font-mono text-[10px] text-slate-500">
        <span>{formatReading(field, min)}</span>
        <span>{formatReading(field, max)}</span>
      </p>
    </div>
  );
}

/** Same tiles as the default dashboard's peripheral matrix. */
export function StatusTile({ icon, label, state, on, title }: { icon: string; label: string; state: string; on: boolean; title?: string }) {
  return (
    <div title={title} className="flex min-w-0 flex-col justify-between gap-1.5 rounded-xl border border-slate-100 bg-slate-50 p-2.5">
      <div className="flex min-w-0 items-center gap-1.5">
        <Icon name={icon} filled={on} className={`text-[16px] ${on ? "text-emerald-600" : "text-slate-400"}`} />
        <span className="truncate text-[11px] font-medium text-slate-800">{label}</span>
      </div>
      <span className={`truncate rounded-md px-1.5 py-0.5 text-center text-[10px] font-semibold ${on ? "bg-emerald-100/70 text-emerald-700" : "bg-slate-200/60 text-slate-600"}`}>{state}</span>
    </div>
  );
}

export function LedPanel({ panel, series }: Omit<Props, "data">) {
  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
      {series.map((s) => {
        const value = s.points.at(-1)?.[1];
        const on = value !== undefined && (value > 0) !== Boolean(panel.options.inverted);
        return <StatusTile key={s.field.id} icon="lightbulb" label={s.field.label} state={value === undefined ? "No data" : formatReading(s.field, value)} on={on} />;
      })}
    </div>
  );
}

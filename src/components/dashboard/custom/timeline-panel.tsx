import { seriesColors } from "@/lib/constants/panels";
import { formatDuration, timeFormatter } from "@/lib/time-range";
import type { DashboardData } from "@/types/dashboard";
import { stateSegments, type PanelSeries } from "./panel-data";
import { PanelEmpty } from "./panel-parts";

type Props = { series: PanelSeries[]; data: DashboardData; onPickRange?: (range: string) => void };

// Colours are never repeated; later states share grey and are told apart by their names.
const colorOf = (state: number) => seriesColors[state] ?? "#64748b";

export function TimelinePanel({ series, data, onPickRange }: Props) {
  const [first] = series;
  if (!first || first.points.length === 0) return <PanelEmpty />;
  const states = first.field.states ?? [];
  const segments = stateSegments(first.points, data.to);
  const start = segments[0].from;
  const total = data.to - start || 1;
  const time = timeFormatter(data.timezone, { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
  const totals = states.map((name, state) => ({ name, state, ms: segments.filter((s) => s.state === state).reduce((sum, s) => sum + s.to - s.from, 0) }));
  const current = segments[segments.length - 1].state;

  return (
    <div className="flex flex-1 flex-col justify-between gap-4">
      <ul className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-100 bg-slate-50 p-2.5 font-mono text-xs">
        {totals.map((t) => (
          <li key={t.name} className={`flex items-center gap-1.5 rounded-md border bg-white px-2 py-1 ${t.state === current ? "border-sky-200 font-bold text-sky-700" : "border-slate-200 text-slate-600"}`}>
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: colorOf(t.state) }} />
            {t.name} ({formatDuration(t.ms)}){t.state === current && " now"}
          </li>
        ))}
      </ul>
      <div className="flex h-12 gap-0.5" role="group" aria-label={`${first.field.label} over time`}>
        {segments.map((s) => {
          const label = `${states[s.state] ?? s.state}, ${time(s.from)} to ${time(s.to)}, ${formatDuration(s.to - s.from)}`;
          const width = (s.to - s.from) / total;
          const style = { flexGrow: Math.max(width, 0.002), flexBasis: 0, background: colorOf(s.state) };
          const content = width > 0.12 && <span className="block truncate px-2 font-mono text-[11px] font-semibold text-white">{states[s.state] ?? s.state}</span>;
          const shape = "min-w-0 overflow-hidden rounded transition-opacity hover:opacity-80 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-1 focus-visible:outline-none";
          return onPickRange && s.to > s.from ? (
            <button key={s.from} type="button" title={label} aria-label={`Open ${label}`} onClick={() => onPickRange(`${Math.round(s.from)}-${Math.round(s.to)}`)} className={shape} style={style}>
              {content}
            </button>
          ) : (
            <div key={s.from} role="img" title={label} aria-label={label} className={`flex items-center ${shape}`} style={style}>
              {content}
            </div>
          );
        })}
      </div>
      <div className="flex justify-between border-t border-slate-100 pt-3 font-mono text-[11px] text-slate-500" aria-hidden="true">
        <span>{time(start)}</span>
        <span className="font-semibold text-slate-700">{time(data.to)}</span>
      </div>
    </div>
  );
}

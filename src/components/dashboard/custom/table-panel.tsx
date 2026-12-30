import { timeFormatter } from "@/lib/time-range";
import type { DashboardData, Panel, TelemetryField } from "@/types/dashboard";
import { byDevice, formatNumber, toRows, type PanelSeries } from "./panel-data";
import { PanelEmpty } from "./panel-parts";

type Props = { panel: Panel; series: PanelSeries[]; data: DashboardData };

/** All readings of one device, or the latest reading of each device in a fleet. */
export function TablePanel({ panel, series, data }: Props) {
  const { decimals, ascending, hex } = panel.options;
  if (series.every((s) => s.points.length === 0)) return <PanelEmpty />;
  const isFleet = data.kind === "fleet";
  const time = timeFormatter(data.timezone, { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const fields = [...new Map(series.map((s) => [s.field.id, s.field])).values()];

  const show = (field: TelemetryField, v: number | undefined) => {
    if (v === undefined) return "—";
    if (field.states) return field.states[v] ?? String(v);
    if (hex && Number.isInteger(v)) return `${v < 0 ? "-" : ""}0x${Math.abs(v).toString(16).toUpperCase()}`;
    return field.unit === "°" && decimals === undefined ? v.toFixed(5) : formatNumber(v, decimals);
  };

  const rows = isFleet
    ? [...byDevice(series)].map(([device, own]) => ({ key: device, cells: fields.map((f) => show(f, own.find((s) => s.field.id === f.id)?.points.at(-1)?.[1])) }))
    : toRows(series).map(([t, values]) => ({ key: time(t), cells: values.map((v, i) => show(series[i].field, v)) }));
  if (!isFleet && !ascending) rows.reverse();

  return (
    <div className="max-h-72 flex-1 overflow-auto rounded-xl border border-slate-100">
      <table className="w-full text-left text-xs">
        <thead className="sticky top-0 bg-slate-50 text-[11px] text-slate-500">
          <tr>
            <th scope="col" className="px-3 py-2 font-semibold">
              {isFleet ? "Device" : "Time"}
            </th>
            {fields.map((f) => (
              <th key={f.id} scope="col" className="px-3 py-2 text-right font-semibold whitespace-nowrap">
                {f.label}
                {f.unit && ` (${f.unit})`}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 font-mono text-slate-800">
          {rows.map((row, i) => (
            <tr key={`${row.key}${i}`}>
              <td className="px-3 py-1.5 whitespace-nowrap text-slate-500">{row.key}</td>
              {row.cells.map((cell, c) => (
                <td key={fields[c].id} className="px-3 py-1.5 text-right whitespace-nowrap">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

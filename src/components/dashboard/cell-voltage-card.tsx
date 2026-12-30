import { Icon } from "@/components/ui/icon";
import type { VehicleTelemetry } from "@/types/dashboard";

// Bar height scale: 3.60 V → 0 %, 4.20 V → 100 %.
const pct = (v: number) => Math.round(((v - 3.6) / 0.6) * 100);

export function CellVoltageCard({ cells }: { cells: VehicleTelemetry["cells"] }) {
  const { voltages, deltaThreshold } = cells;
  const min = Math.min(...voltages);
  const max = Math.max(...voltages);
  const delta = +(max - min).toFixed(2);
  const balanced = delta <= deltaThreshold;

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-slate-900">{voltages.length}S Individual Cell Voltage Distribution</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Delta spread within safe parameters (Δ {delta.toFixed(2)}V ≤ {deltaThreshold.toFixed(2)}V threshold)
          </p>
        </div>
        <span
          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold ${
            balanced ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-amber-200 bg-amber-50 text-amber-700"
          }`}
        >
          <Icon name={balanced ? "check_circle" : "warning"} className="text-[14px]" />
          {balanced ? "Balanced" : "Imbalanced"}
        </span>
      </div>

      <div className="grid h-32 auto-cols-fr grid-flow-col items-end gap-3 pt-2 pb-1">
        {voltages.map((v, i) => (
          <div key={i} className="flex h-full flex-col items-center justify-end gap-1.5">
            <span className="font-mono text-[10px] text-slate-400">{v.toFixed(2)}V</span>
            <div className="w-full rounded-t-lg bg-emerald-500/80 transition-all hover:bg-emerald-500" style={{ height: `${pct(v)}%` }} />
            <span className="font-mono text-xs font-semibold text-slate-700">C{i + 1}</span>
          </div>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
        <span>
          BMS Passive Shunts: <strong className="font-mono text-slate-800">STANDBY</strong>
        </span>
        <span className="font-mono text-slate-700">
          Min {min.toFixed(2)}V / Max {max.toFixed(2)}V (Δ {delta.toFixed(2)}V)
        </span>
      </div>
    </div>
  );
}

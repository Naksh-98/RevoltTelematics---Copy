import type { VehicleTelemetry } from "@/types/dashboard";
import { smoothPath } from "./smooth-path";

const W = 400;
const H = 120;
// Map °C to SVG y: 20°C at the bottom edge, 2 px per degree (70°C → y=20).
const y = (t: number) => H - (t - 20) * 2;

export function ThermalChart({ thermal }: { thermal: VehicleTelemetry["thermal"] }) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-slate-900">Thermal Gradient Telemetry &amp; Drift History</h2>
          <p className="mt-0.5 text-xs text-slate-500">Real-time heat dissipation curves across core EV powertrain</p>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-xs font-medium">
          {thermal.series.map((s) => (
            <span key={s.key} className="flex items-center gap-1.5 text-slate-700">
              <span className={`h-2.5 w-2.5 rounded-full ${s.dot}`} /> {s.label} {s.data.at(-1)}°C
            </span>
          ))}
        </div>
      </div>

      <div className="relative h-40 w-full">
        <svg className="h-full w-full" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label="Temperature history for motor, MCU and pack">
          <line x1="0" x2={W} y1={y(thermal.limitC)} y2={y(thermal.limitC)} stroke="#f43f5e" strokeDasharray="4 4" strokeWidth="1.2" opacity="0.4" />
          <line x1="0" x2={W} y1="70" y2="70" stroke="#f1f5f9" strokeWidth="1" />
          {thermal.series.map((s) => (
            <path key={s.key} d={smoothPath(s.data, W, y)} fill="none" stroke={s.color} strokeLinecap="round" strokeWidth={s.width} vectorEffect="non-scaling-stroke" />
          ))}
        </svg>
        <span className="absolute top-0 right-0 font-mono text-[10px] text-rose-500/80">Ceiling Limit {thermal.limitC}°C</span>
      </div>

      <div className="flex items-center justify-between border-t border-slate-100 pt-3 font-mono text-[11px] text-slate-400">
        <span>T-60 min</span>
        <span>T-45 min</span>
        <span>T-30 min</span>
        <span>T-15 min</span>
        <span className="font-semibold text-slate-700">Live (Nominal Thermal Drift)</span>
      </div>
    </div>
  );
}

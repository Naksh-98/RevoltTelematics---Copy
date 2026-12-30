import type { VehicleTelemetry } from "@/types/dashboard";
import { smoothPath } from "./smooth-path";
import { statTextTone } from "./tones";

const W = 400;
const H = 100;
// Both series share a 0–100 scale (km/h and %).
const y = (v: number) => H - v;

export function SocSpeedChart({ socSpeed }: { socSpeed: VehicleTelemetry["socSpeed"] }) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold text-slate-900">SoC Depletion vs Speed &amp; Charging Profile</h2>
          <p className="mt-0.5 text-xs text-slate-500">Discharge rate correlation with vehicle velocity &amp; fast charge readiness</p>
        </div>
        <div className="flex items-center gap-3 font-mono text-xs">
          <span className="flex items-center gap-1 text-sky-600">
            <span className="h-0.5 w-2 bg-sky-500" /> Velocity (km/h)
          </span>
          <span className="flex items-center gap-1 text-emerald-600">
            <span className="h-0.5 w-2 bg-emerald-500" /> SoC %
          </span>
        </div>
      </div>
      <svg className="h-32 w-full" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label="Battery state of charge and vehicle speed over the current trip">
        <line x1="0" x2={W} y1="50" y2="50" stroke="#f1f5f9" />
        <path d={smoothPath(socSpeed.soc, W, y)} fill="none" stroke="#10b981" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
        <path d={smoothPath(socSpeed.speed, W, y)} fill="none" stroke="#0284c7" strokeDasharray="3 3" strokeWidth="1.8" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="grid grid-cols-3 gap-3 border-t border-slate-100 pt-3 text-center text-xs">
        {socSpeed.charging.map((s) => (
          <div key={s.label}>
            <p className="text-[11px] text-slate-400">{s.label}</p>
            <p className={`font-mono font-bold ${statTextTone[s.tone]}`}>{s.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

import { Icon } from "@/components/ui/icon";
import type { RouteInfo } from "@/types/dashboard";
import { statTextTone } from "./tones";

export function RouteCard({ route }: { route: RouteInfo }) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Icon name="near_me" className="text-[20px] text-sky-600" />
          <div>
            <h2 className="text-sm font-bold text-slate-900">Spatial Vector &amp; Route Tracking</h2>
            <p className="font-mono text-[11px] text-slate-400">Live GPS stream • {route.satellites} satellites</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-medium text-slate-500">
            Heading: {route.heading}
          </span>
          <span className="rounded-md bg-emerald-50 px-2 py-0.5 font-mono text-xs font-semibold text-emerald-600">
            HDOP {route.hdop}
          </span>
        </div>
      </div>

      <div
        className="relative h-56 w-full overflow-hidden rounded-xl border border-slate-200/60 bg-slate-100 bg-cover bg-center"
        style={{ backgroundImage: "url('/images/route-map.png')" }}
      >
        <div className="absolute inset-0 flex flex-col justify-between bg-gradient-to-t from-slate-950/70 via-transparent to-slate-900/20 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-lg bg-white/95 px-2.5 py-1 font-mono text-[11px] font-semibold text-slate-800 shadow-xs backdrop-blur-md">
              LAT {route.lat} · LON {route.lon}
            </span>
            <span className="rounded-lg bg-sky-600 px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider text-white uppercase">
              GPS Locked ({route.satellites} Sats)
            </span>
          </div>
          <div className="flex items-end justify-between gap-2 text-white">
            <div>
              <p className="text-[11px] font-medium tracking-wider text-slate-300 uppercase">Active Route Segment</p>
              <p className="text-sm font-semibold">{route.corridor}</p>
            </div>
            <span className="shrink-0 rounded-md bg-slate-900/80 px-2.5 py-1 font-mono text-xs text-sky-200">Alt {route.altitude}</span>
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 border-t border-slate-100 pt-4 text-center">
        {route.stats.map((s) => (
          <div key={s.label}>
            <p className="text-[11px] font-medium text-slate-400">{s.label}</p>
            <p className={`mt-0.5 font-mono text-sm font-bold ${statTextTone[s.tone]}`}>{s.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

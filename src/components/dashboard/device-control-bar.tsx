import { Icon } from "@/components/ui/icon";
import type { TimeRange, Vehicle } from "@/types/dashboard";
import { DashboardControls } from "./dashboard-controls";

export function DeviceControlBar({ vehicle, range }: { vehicle: Vehicle; range: TimeRange }) {
  const online = vehicle.status === "Online";

  return (
    <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs lg:flex-row lg:items-center">
      <div className="flex items-center gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-sky-100 bg-sky-50 text-sky-600">
          <Icon name="moped" className="text-[26px]" />
        </div>
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-base font-bold tracking-tight text-slate-900 md:text-lg">
              {vehicle.deviceId} · {vehicle.model}
            </h1>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                online ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-amber-200 bg-amber-50 text-amber-700"
              }`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${online ? "bg-emerald-500" : "bg-amber-500"}`} /> {vehicle.status}
            </span>
          </div>
          <p className="mt-0.5 font-mono text-xs text-slate-500">
            VIN: {vehicle.vin} • {vehicle.bus} • {vehicle.node}
          </p>
        </div>
      </div>

      <DashboardControls range={range} />
    </section>
  );
}

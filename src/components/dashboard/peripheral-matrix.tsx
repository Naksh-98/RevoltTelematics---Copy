import { Icon } from "@/components/ui/icon";
import type { ControllerInfo, Peripheral } from "@/types/dashboard";
import { chipTone, peripheralIconTone } from "./tones";

export function PeripheralMatrix({ peripherals, controller }: { peripherals: Peripheral[]; controller: ControllerInfo }) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold text-slate-900">Peripheral Status Matrix</h2>
          <p className="mt-0.5 text-xs text-slate-500">{peripherals.length} active VCU low-level line sensors</p>
        </div>
        <span className="font-mono text-xs text-slate-400">{controller.vcuVersion}</span>
      </div>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {peripherals.map((p) => (
          <div key={p.name} className="flex flex-col justify-between gap-1.5 rounded-xl border border-slate-100 bg-slate-50 p-2.5">
            <div className="flex items-center gap-1.5">
              <Icon name={p.icon} className={`text-[16px] ${peripheralIconTone[p.tone]}`} />
              <span className="text-[11px] font-medium text-slate-800">{p.name}</span>
            </div>
            <span className={`rounded-md px-1.5 py-0.5 text-center text-[10px] font-semibold ${chipTone[p.tone]}`}>{p.state}</span>
          </div>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 font-mono text-xs text-slate-500">
        <span>
          Aux 12V: <strong className="text-slate-800">{controller.aux12v}</strong>
        </span>
        <span>
          VCU Loop: <strong className="text-emerald-600">{controller.vcuLoop}</strong>
        </span>
        <span>
          BMS CAN: <strong className="text-slate-800">{controller.bmsId}</strong>
        </span>
      </div>
    </div>
  );
}

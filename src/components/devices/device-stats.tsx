import { Icon } from "@/components/ui/icon";
import type { FleetStat } from "@/types/devices";

export function DeviceStats({ stats, onTriage }: { stats: FleetStat[]; onTriage: () => void }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((s) => (
        <div key={s.label} className="flex flex-col justify-between rounded-2xl bg-surface-container-lowest p-4 shadow-sm">
          <div className="flex items-center justify-between text-outline">
            <span className="font-label-sm text-label-sm tracking-wider uppercase">{s.label}</span>
            {s.icon && <Icon name={s.icon} className={`text-[20px] ${s.iconTone}`} />}
            {s.pulse && (
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-secondary opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-secondary" />
              </span>
            )}
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className={`font-metric-lg text-metric-lg ${s.valueTone}`}>{s.value}</span>
            <span className={`text-body-sm font-medium ${s.unitTone}`}>{s.unit}</span>
          </div>
          <div className="mt-2 flex items-center justify-between gap-2 pt-2">
            <span className="text-body-sm text-on-surface-variant">{s.footLeft}</span>
            {s.action ? (
              <button type="button" onClick={onTriage} className="font-label-sm text-label-sm text-primary hover:underline">
                {s.action}
              </button>
            ) : (
              <span className="font-metric-mono text-label-sm text-outline">{s.footRight}</span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

import { Icon } from "@/components/ui/icon";
import type { DbcStat } from "@/types/dbc";

export function DbcStats({ stats }: { stats: DbcStat[] }) {
  return (
    <div className="grid grid-cols-1 gap-space-md sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((s) => (
        <div key={s.label} className="flex flex-col gap-2 rounded-xl border border-outline-variant/30 bg-surface-container-lowest p-space-lg shadow-sm">
          <div className="flex items-start justify-between gap-2">
            <span className="font-label-sm text-label-sm tracking-wider text-on-surface-variant uppercase">{s.label}</span>
            {s.badge && <span className="rounded-full bg-secondary-container/60 px-2.5 py-0.5 font-label-sm text-label-sm text-on-secondary-container">{s.badge}</span>}
            {s.icon && <Icon name={s.icon} className="text-[20px] text-outline" />}
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="flex items-baseline gap-1.5">
              <span className="font-metric-lg text-metric-lg text-on-surface">{s.value}</span>
              {s.valueSuffix && <span className={`text-title-md ${s.valueSuffix === "Active" ? "text-secondary" : "text-on-surface-variant"}`}>{s.valueSuffix}</span>}
            </span>
            <span className="font-metric-mono text-[12px] text-secondary">{s.right}</span>
          </div>
          <div className="flex items-center justify-between gap-2 text-body-sm">
            <span className="flex items-center gap-1.5 text-on-surface-variant">
              {s.footLeft === "100% Validated" && <span className="h-1.5 w-1.5 rounded-full bg-secondary" />}
              {s.footLeft}
            </span>
            <span className={`font-metric-mono text-[12px] ${s.footRight === "Live Feed" ? "text-secondary" : "text-on-surface"}`}>{s.footRight}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

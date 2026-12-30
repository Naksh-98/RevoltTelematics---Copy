import type { ReactNode } from "react";
import { Icon } from "@/components/ui/icon";
import type { AlertMetricsData } from "@/types/alerts";

function Tile({ label, icon, iconClass, children, bar }: { label: string; icon: string; iconClass: string; children: ReactNode; bar: ReactNode }) {
  return (
    <div className="flex flex-col justify-between gap-3 rounded-2xl bg-surface-container-lowest p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-center justify-between gap-2">
        <span className="font-label-sm text-label-sm tracking-wider text-on-surface-variant uppercase">{label}</span>
        <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${iconClass}`}>
          <Icon name={icon} className="text-[16px]" />
        </div>
      </div>
      <div className="space-y-1">{children}</div>
      <div className="flex h-1 w-full overflow-hidden rounded-full bg-surface-container">{bar}</div>
    </div>
  );
}

export function AlertMetrics({ metrics: m }: { metrics: AlertMetricsData }) {
  const { active } = m;
  const pct = (n: number) => `${(n / active.total) * 100}%`;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Tile
        label="Active Incidents"
        icon="notification_important"
        iconClass="bg-error-container text-on-error-container"
        bar={
          <>
            <div className="h-full bg-error" style={{ width: pct(active.critical) }} />
            <div className="h-full bg-amber-400" style={{ width: pct(active.warning) }} />
            <div className="h-full bg-primary" style={{ width: pct(active.info) }} />
          </>
        }
      >
        <div className="flex items-baseline gap-2 text-metric-lg text-on-surface">
          {active.total} <span className="text-label-sm font-normal text-on-surface-variant">Active</span>
        </div>
        <div className="flex items-center gap-2 pt-1 font-metric-mono text-body-sm text-on-surface-variant">
          <span className="font-medium text-error">{active.critical} Crit</span>•<span>{active.warning} Warn</span>•<span>{active.info} Info</span>
        </div>
      </Tile>

      <Tile label="Mean Time to Acknowledge" icon="timer" iconClass="bg-surface-container-high text-primary" bar={<div className="h-full bg-secondary" style={{ width: `${m.mtta.bar}%` }} />}>
        <div className="text-metric-lg text-on-surface">{m.mtta.value}</div>
        <div className="flex items-center gap-1.5 pt-1 text-body-sm text-on-surface-variant">
          <span className="inline-flex items-center font-medium text-secondary">
            <Icon name="arrow_downward" className="text-[12px]" /> {m.mtta.change}
          </span>
          vs. rolling 7d average
        </div>
      </Tile>

      <Tile label="Top Triggering Rule" icon="battery_alert" iconClass="bg-surface-container-high text-on-surface" bar={<div className="h-full bg-error" style={{ width: `${m.topRule.bar}%` }} />}>
        <div className="truncate text-title-md text-on-surface">{m.topRule.name}</div>
        <div className="flex items-center justify-between gap-2 pt-1 text-body-sm">
          <span className="font-metric-mono font-medium text-error">{m.topRule.condition}</span>
          <span className="rounded-full bg-error-container px-2 py-0.5 text-label-sm text-on-error-container">{m.topRule.instances} instances</span>
        </div>
      </Tile>

      <Tile label="Geofence Compliance" icon="share_location" iconClass="bg-secondary-fixed text-on-secondary-fixed" bar={<div className="h-full bg-secondary" style={{ width: `${m.geofence.bar}%` }} />}>
        <div className="text-metric-lg text-on-surface">{m.geofence.value}</div>
        <div className="flex items-center gap-2 pt-1 text-body-sm text-on-surface-variant">
          <span className="h-2 w-2 animate-pulse rounded-full bg-amber-500" /> {m.geofence.note}
        </div>
      </Tile>
    </div>
  );
}

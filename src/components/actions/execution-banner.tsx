"use client";

import { Icon } from "@/components/ui/icon";
import type { ActiveExecution, FleetAction } from "@/types/actions";

type Props = {
  action: FleetAction;
  execution: ActiveExecution;
  detailsOpen: boolean;
  onToggleDetails: () => void;
  onViewPayload: () => void;
  onDownloadCsv: () => void;
  onInspectFailure: (key: string, label: string) => void;
};

export function ExecutionBanner({ action, execution: ex, detailsOpen, onToggleDetails, onViewPayload, onDownloadCsv, onInspectFailure }: Props) {
  const pct = (n: number) => (action.scope ? (n / action.scope) * 100 : 0);
  const done = pct(action.completed);

  return (
    <section className="flex flex-col gap-space-lg rounded-2xl border border-outline-variant/30 bg-surface-container-lowest p-space-xl shadow-sm">
      <div className="flex flex-col justify-between gap-space-lg lg:flex-row lg:items-start">
        <div className="flex items-start gap-space-lg">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-surface-container-low text-primary">
            <Icon name="system_update_alt" className="text-[28px]" />
          </div>
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-secondary-container/60 px-2 py-0.5 font-label-sm text-label-sm tracking-wide text-on-secondary-container uppercase">
                Active Fleet Execution
              </span>
              <span className="font-metric-mono text-[11px] text-on-surface-variant">ID: {ex.id}</span>
              <span className="h-1 w-1 rounded-full bg-outline-variant" />
              <span className="flex items-center gap-1 font-label-sm text-label-sm text-secondary">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-secondary" /> Live Handshake
              </span>
            </div>
            <h2 className="font-headline-lg text-headline-lg tracking-tight text-on-surface">{ex.title}</h2>
            <div className="flex flex-col gap-1 text-body-sm text-on-surface-variant">
              <span className="flex items-center gap-1.5">
                <Icon name="directions_car" className="text-[15px] text-outline" />
                Target Scope: <strong className="font-metric-mono font-medium text-on-surface">{ex.targetScope}</strong>
              </span>
              <span className="flex items-center gap-1.5">
                <Icon name="person" className="text-[15px] text-outline" />
                Triggered By: <span className="font-metric-mono text-on-surface">{ex.triggeredBy}</span>
              </span>
              <span className="flex items-center gap-1.5">
                <Icon name="schedule" className="text-[15px] text-outline" />
                Triggered At: <span className="font-metric-mono text-on-surface">{ex.triggeredAt}</span>
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-row flex-wrap gap-space-sm lg:flex-col lg:items-stretch">
          <button
            type="button"
            onClick={onViewPayload}
            className="flex items-center gap-1.5 rounded-lg bg-surface-container px-3.5 py-2 font-label-md text-label-md text-on-surface transition-colors hover:bg-surface-container-high"
          >
            <Icon name="code" className="text-[17px]" /> View JSON Payload
          </button>
          <button
            type="button"
            onClick={onDownloadCsv}
            className="flex items-center gap-1.5 rounded-lg bg-surface-container px-3.5 py-2 font-label-md text-label-md text-on-surface transition-colors hover:bg-surface-container-high"
          >
            <Icon name="download" className="text-[17px]" /> Download Report (CSV)
          </button>
          <button
            type="button"
            onClick={onToggleDetails}
            aria-expanded={detailsOpen}
            className="flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 font-label-md text-label-md text-on-primary shadow-sm transition-colors hover:bg-primary-container"
          >
            <Icon name="troubleshoot" className="text-[17px]" /> {detailsOpen ? "Hide Details" : "View Full Details"}
          </button>
        </div>
      </div>

      {/* Convergence bar */}
      <div className="rounded-xl border border-outline-variant/30 bg-surface-container-lowest p-space-lg">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <span className="font-label-md text-label-md tracking-wide text-on-surface uppercase">Fleet Convergence</span>
            <span className="font-metric-mono text-title-md font-semibold text-secondary">{done.toFixed(1)}%</span>
          </div>
          <div className="flex flex-wrap items-center gap-4 font-metric-mono text-[11px]">
            <span className="flex items-center gap-1.5 text-secondary">
              <span className="h-2.5 w-2.5 rounded-sm bg-secondary" /> {action.completed} Completed ({Math.round(done)}%)
            </span>
            <span className="flex items-center gap-1.5 text-primary">
              <span className="h-2.5 w-2.5 rounded-sm bg-primary" /> {action.inProgress} In Progress ({Math.round(pct(action.inProgress))}%)
            </span>
            <span className="flex items-center gap-1.5 text-error">
              <span className="h-2.5 w-2.5 rounded-sm bg-error" /> {action.failed} Failed/Aborted ({Math.round(pct(action.failed))}%)
            </span>
          </div>
        </div>
        <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-surface-container-high">
          <div className="h-full bg-secondary" style={{ width: `${done}%` }} />
          <div className="h-full border-l-2 border-surface-container-lowest bg-primary" style={{ width: `${pct(action.inProgress)}%` }} />
          <div className="h-full border-l-2 border-surface-container-lowest bg-error" style={{ width: `${pct(action.failed)}%` }} />
        </div>
      </div>

      {/* Failure breakdown */}
      <div className="grid grid-cols-1 gap-space-md md:grid-cols-3">
        {ex.failureCases.map((f) => (
          <div key={f.key} className="flex items-center gap-space-md rounded-xl border border-outline-variant/30 bg-surface-container-lowest p-space-lg">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-error-container/50 text-error">
              <Icon name={f.icon} className="text-[22px]" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-label-sm text-label-sm tracking-wide text-on-surface-variant uppercase">{f.label}</p>
              <p className="flex items-baseline gap-1.5">
                <span className="font-headline-sm text-headline-sm font-bold text-on-surface">{f.count}</span>
                <span className="text-body-sm text-on-surface-variant">devices</span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => onInspectFailure(f.key, f.label)}
              className="rounded-lg border border-outline-variant/40 px-3 py-1.5 font-label-md text-label-md text-on-surface transition-colors hover:bg-surface-container"
            >
              Inspect
            </button>
          </div>
        ))}
      </div>

      {detailsOpen && (
        <div className="grid grid-cols-1 gap-space-md rounded-xl border border-outline-variant/30 bg-surface-container-low/40 p-space-lg sm:grid-cols-2 lg:grid-cols-4">
          {ex.flightDetails.map((d) => (
            <div key={d.label} className="rounded-lg bg-surface-container-lowest p-space-md">
              <p className="text-body-sm text-on-surface-variant">{d.label}</p>
              <p className={`mt-1 font-metric-mono text-metric-mono font-semibold ${d.tone}`}>{d.value}</p>
              <p className="mt-1 text-body-sm text-on-surface-variant">{d.note}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

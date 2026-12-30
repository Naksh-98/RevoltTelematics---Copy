"use client";

import { Icon } from "@/components/ui/icon";
import type { NodeRow, NodeState } from "@/types/actions";

export type NodeFilter = NodeState | "ALL";

const states: NodeFilter[] = ["ALL", "Completed", "Downloading", "Flashing", "Verification", "Failed"];

const stateChip: Record<NodeState, string> = {
  Flashing: "bg-primary text-on-primary",
  Downloading: "bg-primary-fixed text-primary",
  Verification: "bg-tertiary-fixed text-tertiary",
  Completed: "bg-secondary-container/70 text-on-secondary-container",
  Failed: "bg-error-container text-error",
};
const stateBar: Record<NodeState, string> = {
  Flashing: "bg-primary",
  Downloading: "bg-primary-container",
  Verification: "bg-tertiary-container",
  Completed: "bg-secondary",
  Failed: "bg-error",
};
const tagCls: Record<NodeState, string> = {
  Flashing: "bg-surface-container text-on-surface-variant",
  Downloading: "bg-surface-container text-on-surface-variant",
  Verification: "bg-surface-container text-on-surface-variant",
  Completed: "bg-surface-container text-on-surface-variant",
  Failed: "bg-error-container/60 text-error",
};
const rowIcon: Record<NodeState, { name: string; cls: string }> = {
  Flashing: { name: "sensors", cls: "text-primary" },
  Downloading: { name: "sensors", cls: "text-outline" },
  Verification: { name: "sensors", cls: "text-secondary" },
  Completed: { name: "check_circle", cls: "text-secondary" },
  Failed: { name: "error", cls: "text-error" },
};

type Props = {
  actionId: string;
  nodes: NodeRow[];
  counts: Record<NodeFilter, number>;
  filter: NodeFilter;
  highlight: string | null;
  onFilter: (f: NodeFilter) => void;
  onRawPayload: (imei: string) => void;
  onLogs: (imei: string) => void;
};

export function NodeMatrix({ actionId, nodes, counts, filter, highlight, onFilter, onRawPayload, onLogs }: Props) {
  return (
    <div className="flex flex-col gap-space-md border-t border-outline-variant/30 p-space-lg">
      <div className="flex flex-wrap items-center gap-3">
        <span className="rounded bg-primary px-2.5 py-1 font-label-sm text-label-sm tracking-wide text-on-primary uppercase">Drill-Down View</span>
        <h4 className="font-headline-sm text-headline-sm text-on-surface">Target Node Telemetry Matrix</h4>
        <span className="font-metric-mono text-[11px] text-on-surface-variant">(Filtered by {actionId})</span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-body-sm text-on-surface-variant">Filter state:</span>
        {states.map((s) => {
          const active = s === filter;
          const failed = s === "Failed";
          return (
            <button
              key={s}
              type="button"
              onClick={() => onFilter(s)}
              className={`rounded-full px-3 py-1 font-label-md text-label-md transition-colors ${
                active
                  ? "bg-primary text-on-primary"
                  : failed
                    ? "bg-error-container text-error hover:bg-error-container/70"
                    : "bg-surface-container-low text-on-surface hover:bg-surface-container"
              }`}
            >
              {s === "ALL" ? "All" : s} ({counts[s].toLocaleString("en-US")})
            </button>
          );
        })}
      </div>

      <div className="overflow-x-auto rounded-xl border border-outline-variant/30">
        <table className="w-full min-w-[860px] border-collapse text-left">
          <thead>
            <tr className="bg-surface-container-high/60 font-label-sm text-label-sm tracking-wider text-on-surface-variant uppercase">
              <th className="px-space-lg py-3">Vehicle IMEI / Node ID</th>
              <th className="px-3 py-3">Updated At</th>
              <th className="px-3 py-3">Action State</th>
              <th className="px-3 py-3">Error Code / Diagnostic Reason</th>
              <th className="px-3 py-3">Node Progress (%)</th>
              <th className="px-3 py-3 text-right">More Options</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-container-low bg-surface-container-lowest">
            {nodes.length === 0 && (
              <tr>
                <td colSpan={6} className="px-3 py-8 text-center text-body-md text-on-surface-variant">
                  No node telemetry for this filter yet.
                </td>
              </tr>
            )}
            {nodes.map((n) => {
              const failed = n.state === "Failed";
              return (
                <tr key={n.imei} className={`transition-colors ${highlight && failed ? "bg-error-container/20" : "hover:bg-surface-container-low/50"}`}>
                  <td className="px-space-lg py-3">
                    <div className="flex items-center gap-2">
                      <Icon name={rowIcon[n.state].name} className={`text-[17px] ${rowIcon[n.state].cls}`} />
                      <span className="font-metric-mono text-metric-mono text-on-surface">{n.imei}</span>
                      <span className={`rounded px-1.5 py-0.5 font-metric-mono text-[10px] ${tagCls[n.state]}`}>{n.tag}</span>
                    </div>
                  </td>
                  <td className="px-3 py-3 font-metric-mono text-metric-mono text-on-surface-variant">{n.updatedAt}</td>
                  <td className="px-3 py-3">
                    <span className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-label-sm text-label-sm ${stateChip[n.state]}`}>
                      <span className="h-1.5 w-1.5 rounded-full bg-current" /> {n.state}
                    </span>
                  </td>
                  <td className={`px-3 py-3 font-metric-mono text-metric-mono ${failed ? "text-error" : n.state === "Downloading" ? "text-on-surface" : "text-secondary"}`}>
                    {n.code}
                  </td>
                  <td className="w-52 px-3 py-3">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-container-high">
                        <div className={`h-full rounded-full ${stateBar[n.state]}`} style={{ width: `${n.progress}%` }} />
                      </div>
                      <span className={`w-10 text-right font-metric-mono text-[11px] ${failed ? "text-error" : "text-primary"}`}>{n.progress}%</span>
                    </div>
                  </td>
                  <td className="px-3 py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button type="button" title="View Raw Device Payload" onClick={() => onRawPayload(n.imei)} className="rounded p-1 text-on-surface-variant hover:bg-surface-container hover:text-primary">
                        <Icon name="data_object" className="text-[18px]" />
                      </button>
                      <button type="button" title="Action Progress Logs" onClick={() => onLogs(n.imei)} className="rounded p-1 text-on-surface-variant hover:bg-surface-container hover:text-primary">
                        <Icon name="segment" className="text-[18px]" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

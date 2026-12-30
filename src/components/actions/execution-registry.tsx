"use client";

import { useEffect, useMemo, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { useTransientState } from "@/hooks/use-transient-state";
import { actionTypes } from "@/lib/constants/actions";
import type { ActionStatus, FleetAction } from "@/types/actions";

const statusCls: Record<ActionStatus, string> = {
  "In Progress": "bg-primary-fixed text-on-primary-fixed",
  Success: "bg-secondary-container/60 text-on-secondary-container",
  Queued: "bg-surface-container text-on-surface-variant",
  Failed: "bg-error-container text-on-error-container",
};
const statusDot: Record<ActionStatus, string> = {
  "In Progress": "bg-primary animate-pulse",
  Success: "bg-secondary",
  Queued: "bg-outline",
  Failed: "bg-error",
};

type Props = {
  actions: FleetAction[];
  selectedId: string;
  onSelect: (id: string) => void;
  onRefresh: () => void;
  onViewPayload: () => void;
  onShowLogs: (id: string) => void;
  onRetryFailed: (id: string) => void;
  onCancel: (id: string) => void;
};

export function ExecutionRegistry({ actions, selectedId, onSelect, onRefresh, onViewPayload, onShowLogs, onRetryFailed, onCancel }: Props) {
  const [query, setQuery] = useState("");
  const [type, setType] = useState("All Action Types");
  const [menuFor, setMenuFor] = useTransientState<string | null>(null);

  useEffect(() => {
    if (!menuFor) return;
    const close = () => setMenuFor(null);
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, [menuFor, setMenuFor]);

  const rows = useMemo(() => {
    const q = query.trim().toUpperCase();
    return actions.filter(
      (a) =>
        (type === "All Action Types" || a.type === type) &&
        (!q || [a.id, a.type, a.triggeredBy].some((v) => v.toUpperCase().includes(q))),
    );
  }, [actions, query, type]);

  return (
    <>
      <div className="flex flex-col justify-between gap-space-md border-b border-outline-variant/30 p-space-lg md:flex-row md:items-center">
        <div className="flex items-center gap-3">
          <Icon name="list_alt" className="text-[22px] text-primary" />
          <h3 className="font-headline-sm text-headline-sm text-on-surface">Execution Registry</h3>
          <span className="font-metric-mono text-[11px] text-on-surface-variant">Total: {actions.length} Recorded Runs</span>
        </div>
        <div className="flex flex-wrap items-center gap-space-sm">
          <div className="relative">
            <Icon name="filter_list" className="absolute top-2 left-2.5 text-[17px] text-outline" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter Action ID, Initiator..."
              className="h-9 w-64 rounded-lg border border-outline-variant/40 bg-surface-container-low/60 pr-3 pl-8 text-body-sm text-on-surface placeholder:text-outline focus:border-primary focus:outline-none"
            />
          </div>
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="h-9 rounded-lg border border-outline-variant/40 bg-surface-container-lowest px-3 text-body-sm text-on-surface focus:border-primary focus:outline-none"
          >
            <option>All Action Types</option>
            {actionTypes.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={onRefresh}
            title="Refresh Table"
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-surface-container text-primary hover:bg-surface-container-high"
          >
            <Icon name="autorenew" className="text-[18px]" />
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[960px] border-collapse text-left">
          <thead>
            <tr className="border-b border-outline-variant/30 bg-surface-container-low/50 font-label-sm text-label-sm tracking-wider text-on-surface-variant uppercase">
              <th className="px-space-lg py-3">Action ID</th>
              <th className="px-3 py-3">Action Type</th>
              <th className="px-3 py-3">Triggered At</th>
              <th className="px-3 py-3">Triggered By</th>
              <th className="px-3 py-3">Target Scope</th>
              <th className="px-3 py-3">Device Convergence</th>
              <th className="px-3 py-3">Status</th>
              <th className="px-3 py-3 text-right">Options</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-container-low text-body-md">
            {rows.length === 0 && (
              <tr>
                <td colSpan={8} className="px-3 py-8 text-center text-on-surface-variant">
                  No executions match this filter.
                </td>
              </tr>
            )}
            {rows.map((a) => {
              const active = a.id === selectedId;
              const pct = a.scope ? Math.round((a.completed / a.scope) * 100) : 0;
              return (
                <tr
                  key={a.id}
                  onClick={() => onSelect(a.id)}
                  className={`cursor-pointer transition-colors ${active ? "bg-surface-container-low" : "hover:bg-surface-container-low/50"}`}
                >
                  <td className="px-space-lg py-3">
                    <span className={`flex items-center gap-2 font-metric-mono text-metric-mono ${active ? "text-primary" : "text-on-surface"}`}>
                      <Icon name={active ? "radio_button_checked" : "radio_button_unchecked"} className={`text-[18px] ${active ? "text-primary" : "text-outline"}`} />
                      {a.id}
                    </span>
                  </td>
                  <td className="px-3 py-3 font-metric-mono text-metric-mono text-on-surface">{a.type}</td>
                  <td className="px-3 py-3 font-metric-mono text-metric-mono text-on-surface-variant">{a.triggeredAt}</td>
                  <td className="px-3 py-3 font-metric-mono text-metric-mono text-on-surface-variant">{a.triggeredBy}</td>
                  <td className="px-3 py-3">
                    <span className="rounded bg-surface-container px-2 py-1 font-metric-mono text-body-sm font-medium text-on-surface">
                      {a.scope.toLocaleString("en-US")} {a.scopeUnit}
                    </span>
                  </td>
                  <td className="w-56 px-3 py-3">
                    <div className="mb-1 flex items-center justify-between font-metric-mono text-[11px]">
                      <span className="text-on-surface-variant">
                        {a.completed} / {a.inProgress} / {a.failed}
                      </span>
                      <span className={`font-semibold ${pct === 100 ? "text-secondary" : pct === 0 ? "text-outline" : "text-secondary"}`}>{pct}%</span>
                    </div>
                    <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-surface-container-high">
                      <div className="h-full bg-secondary" style={{ width: `${(a.completed / a.scope) * 100}%` }} />
                      <div className="h-full bg-primary" style={{ width: `${(a.inProgress / a.scope) * 100}%` }} />
                      <div className="h-full bg-error" style={{ width: `${(a.failed / a.scope) * 100}%` }} />
                    </div>
                  </td>
                  <td className="px-3 py-3">
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-label-sm text-label-sm ${statusCls[a.status]}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${statusDot[a.status]}`} />
                      {a.status}
                    </span>
                  </td>
                  <td className="relative px-3 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.nativeEvent.stopImmediatePropagation();
                        setMenuFor(menuFor === a.id ? null : a.id);
                      }}
                      aria-label={`Options for ${a.id}`}
                      className="rounded p-1 text-outline hover:bg-surface-container hover:text-on-surface"
                    >
                      <Icon name="more_vert" className="text-[18px]" />
                    </button>
                    {menuFor === a.id && (
                      <div className="absolute top-10 right-3 z-20 w-48 rounded-lg bg-surface-container-lowest py-1 text-left shadow-xl ring-1 ring-outline-variant/30">
                        {a.status === "Queued" ? (
                          <MenuItem icon="delete" danger onClick={() => onCancel(a.id)}>
                            Abort Queued
                          </MenuItem>
                        ) : (
                          <>
                            <MenuItem icon="code" onClick={onViewPayload}>View Payload</MenuItem>
                            <MenuItem icon="terminal" onClick={() => onShowLogs(a.id)}>Progress Logs</MenuItem>
                            {a.status === "In Progress" && (
                              <>
                                <MenuItem icon="restart_alt" onClick={() => onRetryFailed(a.id)}>Retry Failed</MenuItem>
                                <MenuItem icon="cancel" danger onClick={() => onCancel(a.id)}>Cancel Remaining</MenuItem>
                              </>
                            )}
                          </>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}

function MenuItem({ icon, children, onClick, danger }: { icon: string; children: string; onClick: () => void; danger?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center gap-2 px-3 py-1.5 text-body-sm transition-colors hover:bg-surface-container-low ${danger ? "text-error" : "text-on-surface"}`}
    >
      <Icon name={icon} className="text-[16px]" />
      {children}
    </button>
  );
}

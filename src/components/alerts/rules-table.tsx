"use client";

import { Icon } from "@/components/ui/icon";
import type { Rule, Severity } from "@/types/alerts";

const sev: Record<Severity, { chip: string; dot: string }> = {
  Critical: { chip: "bg-error-container text-on-error-container", dot: "bg-error" },
  Warning: { chip: "bg-amber-100 text-amber-900", dot: "bg-amber-500" },
  Info: { chip: "bg-surface-container-high text-primary", dot: "bg-primary" },
};

type Props = {
  rules: Rule[];
  compiledCount: number;
  onToggle: (rule: Rule) => void;
  onEdit: (rule: Rule) => void;
  onDelete: (id: string) => void;
};

export function RulesTable({ rules, compiledCount, onToggle, onEdit, onDelete }: Props) {
  return (
    <section className="space-y-4 overflow-hidden rounded-2xl bg-surface-container-lowest p-6 shadow-sm">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-headline-sm text-headline-sm text-on-surface">Configured Telemetry Rules</h2>
          <p className="text-body-sm text-on-surface-variant">Deterministic threshold evaluation and escalation policies running on edge broker</p>
        </div>
        <div className="flex shrink-0 items-center gap-2 text-label-sm text-on-surface-variant">
          {compiledCount} compiled • Evaluation: Continuous (100ms)
          <span className="h-2 w-2 rounded-full bg-secondary" />
        </div>
      </div>

      <div className="-mx-6 overflow-x-auto">
        <table className="w-full min-w-[920px] border-collapse text-left text-body-sm">
          <thead>
            <tr className="border-b border-surface-container bg-surface-container-low font-label-sm text-label-sm tracking-wider text-on-surface-variant uppercase">
              <th className="px-6 py-3">Rule Name</th>
              <th className="px-4 py-3">Evaluation Condition</th>
              <th className="px-4 py-3">Severity</th>
              <th className="px-4 py-3">Active Channels</th>
              <th className="px-4 py-3 text-center">Status</th>
              <th className="px-6 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-container">
            {rules.length === 0 && (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-on-surface-variant">
                  No rules yet. Use Create Alert Rule to add one.
                </td>
              </tr>
            )}
            {rules.map((r) => (
              <tr key={r.id} className={`transition-colors hover:bg-surface-container-low/60 ${r.enabled ? "" : "opacity-70"}`}>
                <td className="px-6 py-3">
                  <div className="font-medium text-on-surface">{r.name}</div>
                  <div className="font-metric-mono text-[11px] text-outline">{r.id}</div>
                </td>
                <td className="px-4 py-3 font-metric-mono text-on-surface-variant">{r.expression}</td>
                <td className="px-4 py-3">
                  <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-label-sm text-label-sm ${sev[r.severity].chip}`}>
                    <span className={`h-1.5 w-1.5 rounded-full ${sev[r.severity].dot}`} /> {r.severity}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {r.channels.length === 0 && <span className="text-outline">None</span>}
                    {r.channels.map((c) => (
                      <span key={c} className="rounded bg-surface-container px-2 py-0.5 text-label-sm font-medium text-on-surface">
                        {c}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3 text-center">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={r.enabled}
                    aria-label={`${r.name} enabled`}
                    onClick={() => onToggle(r)}
                    className={`inline-flex h-5 w-9 items-center rounded-full p-0.5 transition-colors ${r.enabled ? "bg-primary" : "bg-outline-variant"}`}
                  >
                    <span className={`h-4 w-4 rounded-full bg-white transition-transform ${r.enabled ? "translate-x-4" : ""}`} />
                  </button>
                </td>
                <td className="px-6 py-3 text-right whitespace-nowrap">
                  <button type="button" onClick={() => onEdit(r)} aria-label={`Edit ${r.name}`} title="Edit rule" className="rounded-lg p-1 text-outline hover:bg-surface-container hover:text-on-surface">
                    <Icon name="edit" className="text-[18px]" />
                  </button>
                  <button type="button" onClick={() => onDelete(r.id)} aria-label={`Delete ${r.name}`} title="Delete rule" className="rounded-lg p-1 text-outline hover:bg-surface-container hover:text-error">
                    <Icon name="delete" className="text-[18px]" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

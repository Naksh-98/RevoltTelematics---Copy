"use client";

import { useState, type FormEvent } from "react";
import { Icon } from "@/components/ui/icon";
import { Modal } from "@/components/ui/modal";
import { ruleBuilder } from "@/lib/constants/alerts";
import type { Rule, Severity } from "@/types/alerts";

const labelCls = "font-label-sm text-label-sm tracking-wider text-on-surface-variant uppercase";
const fieldCls = "h-10 w-full rounded-xl bg-surface-container-low px-3 text-body-md text-on-surface focus:ring-1 focus:ring-primary focus:outline-none";

type Props = {
  open: boolean;
  editing: Rule | null;
  onClose: () => void;
  onSave: (rule: Omit<Rule, "id" | "enabled"> & { id?: string }) => void;
};

const firstWord = (s: string) => s.split(" ")[0];
const matches = (channel: string, target: string) => firstWord(channel) === firstWord(target);

/** Create / edit an alert rule. Mount with a `key` so the form resets per rule. */
export function RuleModal({ open, editing, onClose, onSave }: Props) {
  const { metrics, severities, targets } = ruleBuilder;
  const known = editing ? metrics.findIndex((m) => editing.expression.startsWith(m.signal)) : 0;
  // -1: the rule uses an expression this form cannot build, so it is kept as is.
  const [metricIdx, setMetricIdx] = useState(known);
  const custom = metricIdx < 0;
  const metric = metrics[Math.max(metricIdx, 0)];
  const [threshold, setThreshold] = useState(() => (known >= 0 && editing?.expression.match(/>\s*(-?[\d.]+)/)?.[1]) || String(metric.def));
  // When editing, keep the rule's original expression until the user changes the builder.
  const [touched, setTouched] = useState(false);

  const duration = editing ? (editing.expression.match(/ FOR \w+$/)?.[0] ?? "") : " FOR 5s";
  const expression = editing && (custom || !touched) ? editing.expression : `${metric.signal} > ${threshold || "…"}${duration}`;

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const old = editing?.channels ?? [];
    // Keep the rule's own channel names (e.g. "Slack #telemetry") and channels this form does not list.
    const chosen = targets.filter((t) => f.get(t.label) === "on").map((t) => old.find((c) => matches(c, t.label)) ?? t.label);
    const unlisted = old.filter((c) => !targets.some((t) => matches(c, t.label)));
    onSave({
      id: editing?.id,
      name: String(f.get("name")).trim(),
      severity: String(f.get("severity")) as Severity,
      expression,
      channels: [...chosen, ...unlisted],
    });
  };

  return (
    <Modal open={open} onClose={onClose} size="max-w-xl" labelledBy="rule-title">
      <form onSubmit={submit} className="space-y-5 p-6">
        <div className="flex items-start justify-between">
          <div>
            <h3 id="rule-title" className="font-headline-sm text-headline-sm text-on-surface">
              {editing ? "Edit Telematics Rule" : "New Telematics Rule"}
            </h3>
            <p className="text-body-sm text-on-surface-variant">Configure CAN signal thresholds and emergency dispatches</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-xl p-1.5 text-outline hover:bg-surface-container hover:text-on-surface">
            <Icon name="close" className="text-[20px]" />
          </button>
        </div>

        <label className="block space-y-1">
          <span className={labelCls}>Rule Descriptor</span>
          <input name="name" required defaultValue={editing?.name} placeholder="e.g. Battery Cell Temp Exceeded" className={fieldCls} />
        </label>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block space-y-1">
            <span className={labelCls}>Target Metric</span>
            <select
              value={metricIdx}
              onChange={(e) => {
                const i = Number(e.target.value);
                setMetricIdx(i);
                if (i >= 0) setThreshold(String(metrics[i].def));
                setTouched(true);
              }}
              className={fieldCls}
            >
              {known < 0 && <option value={-1}>Custom expression</option>}
              {metrics.map((m, i) => (
                <option key={m.signal} value={i}>
                  {m.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1">
            <span className={labelCls}>Severity</span>
            <select name="severity" defaultValue={editing?.severity ?? "Critical"} className={fieldCls}>
              {severities.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="block space-y-1">
          <span className={labelCls}>Threshold Condition</span>
          {!custom && <span className="flex items-center gap-2">
            <span className="font-metric-mono text-body-md font-medium whitespace-nowrap text-on-surface">VALUE &gt;</span>
            <input
              type="number"
              step="any"
              required
              value={threshold}
              onChange={(e) => {
                setThreshold(e.target.value);
                setTouched(true);
              }}
              className={`${fieldCls} font-metric-mono`}
            />
            <span className="w-8 text-body-sm text-on-surface-variant">{metric.unit}</span>
          </span>}
          <span className="block font-metric-mono text-[11px] text-primary">{expression}</span>
        </label>

        <fieldset className="space-y-1">
          <legend className={labelCls}>Routing Channels</legend>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1">
            {targets.map((t) => (
              <label key={t.label} className="inline-flex cursor-pointer items-center gap-2 text-body-sm text-on-surface">
                <input type="checkbox" name={t.label} defaultChecked={editing ? editing.channels.some((c) => matches(c, t.label)) : t.checked} className="accent-primary" />
                {editing?.channels.find((c) => matches(c, t.label)) ?? t.label}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="rounded-xl px-4 py-2 font-label-md text-label-md text-on-surface-variant hover:bg-surface-container">
            Cancel
          </button>
          <button type="submit" className="rounded-xl bg-primary px-5 py-2 font-label-md text-label-md text-on-primary shadow-sm hover:bg-primary-container">
            Save &amp; Deploy Rule
          </button>
        </div>
      </form>
    </Modal>
  );
}

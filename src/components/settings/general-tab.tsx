"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { Icon } from "@/components/ui/icon";
import { useToast } from "@/components/ui/toast";
import { useApiAction } from "@/hooks/use-api-action";
import { canRetentionDays, hardwareTypes, samplingRates, timezones } from "@/lib/constants/settings";
import { updateWorkspace } from "@/server-actions/settings";
import type { WorkspaceSettings } from "@/types/settings";
import { toOptions, type Option } from "@/components/ui/item-form";
import { card, field, fieldLabel, primaryButton } from "@/components/ui/form-styles";

export function GeneralTab({ workspace: w }: { workspace: WorkspaceSettings }) {
  const [form, setForm] = useState(w);
  const [saving, setSaving] = useState(false);
  const run = useApiAction();
  const toast = useToast();
  const set = (patch: Partial<WorkspaceSettings>) => setForm((f) => ({ ...f, ...patch }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const { projectName, hardwareType, timezone, canRetentionDays, samplingHz, autoArchive } = form;
    const result = await run("save-workspace", () => updateWorkspace({ projectName, hardwareType, timezone, canRetentionDays, samplingHz, autoArchive }));
    setSaving(false);
    if (result.ok) toast("Settings saved");
  };

  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(w.workspaceId);
      toast("Workspace ID copied");
    } catch {
      toast("Could not copy. Select the text and copy it yourself.", "error");
    }
  };

  return (
    <form onSubmit={submit} className="space-y-6">
      <Section title="Workspace Information" text="Core workspace identifiers, hardware classification, and regional time settings.">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="projectName" className={fieldLabel}>
              Project Name
            </label>
            <input id="projectName" required value={form.projectName} onChange={(e) => set({ projectName: e.target.value })} className={field} />
          </div>
          <div>
            <label htmlFor="workspaceId" className={fieldLabel}>
              Workspace ID
            </label>
            <div className="relative">
              <input id="workspaceId" readOnly value={w.workspaceId} className={`${field} bg-slate-50 pr-10 font-mono text-slate-500`} />
              <button type="button" onClick={copyId} aria-label="Copy workspace ID" className="absolute inset-y-0 right-0 flex w-9 items-center justify-center text-slate-400 hover:text-sky-600">
                <Icon name="content_copy" className="text-[16px]" />
              </button>
            </div>
          </div>
          <Select id="hardwareType" label="Hardware Type" value={form.hardwareType} options={toOptions(hardwareTypes)} onChange={(v) => set({ hardwareType: v })} />
          <Select id="timezone" label="Timezone" value={form.timezone} options={timezones} onChange={(v) => set({ timezone: v })} />
        </div>
      </Section>

      <Section title="Data Retention & Telemetry" text="Configure CAN bus log storage windows, ingestion frequency, and device lifecycle rules.">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <Select id="canRetention" label="Raw CAN Log Retention" value={String(form.canRetentionDays)} options={toOptions(canRetentionDays, " Days")} onChange={(v) => set({ canRetentionDays: Number(v) })} />
          <Select id="samplingRate" label="Telemetry Sampling Rate" value={String(form.samplingHz)} options={toOptions(samplingRates, " Hz")} onChange={(v) => set({ samplingHz: Number(v) })} />
        </div>
        <div className="mt-5 flex items-center justify-between gap-4 border-t border-slate-100 pt-4">
          <div>
            <p id="auto-archive-label" className="text-xs font-semibold text-slate-800">
              Auto-Archive Inactive Devices
            </p>
            <p className="mt-0.5 text-xs text-slate-500">Automatically move nodes offline for more than 30 consecutive days to cold archive.</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={form.autoArchive}
            aria-labelledby="auto-archive-label"
            onClick={() => set({ autoArchive: !form.autoArchive })}
            className={`inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors ${form.autoArchive ? "bg-sky-600" : "bg-slate-300"}`}
          >
            <span className={`h-5 w-5 rounded-full bg-white shadow transition-transform ${form.autoArchive ? "translate-x-5" : ""}`} />
          </button>
        </div>
      </Section>

      <div className="flex justify-end">
        <button type="submit" disabled={saving} className={primaryButton}>
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </form>
  );
}

function Section({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <section className={card}>
      <div className="border-b border-slate-200/80 bg-slate-50/90 px-5 py-4">
        <h2 className="text-sm font-bold text-slate-900">{title}</h2>
        <p className="mt-0.5 text-xs text-slate-500">{text}</p>
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

function Select({ id, label, value, options, onChange }: { id: string; label: string; value: string; options: Option[]; onChange: (value: string) => void }) {
  return (
    <div>
      <label htmlFor={id} className={fieldLabel}>
        {label}
      </label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={field}>
        {/* Keep a value the backend knows but this list does not. */}
        {!options.some((o) => o.value === value) && <option value={value}>{value}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

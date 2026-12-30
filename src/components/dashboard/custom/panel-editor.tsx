"use client";

import { useEffect, useState, type FormEvent } from "react";
import { field as inputClass, fieldLabel, primaryButton, secondaryButton } from "@/components/ui/form-styles";
import { Icon } from "@/components/ui/icon";
import { Modal } from "@/components/ui/modal";
import { useApiAction } from "@/hooks/use-api-action";
import { filterOperators, panelOptions, panelSizes, panelType, panelTypes, type OptionField } from "@/lib/constants/panels";
import { deviceMetadata } from "@/lib/device-metadata";
import { getPanelChoices } from "@/server-actions/dashboards";
import type { DashboardKind, Panel, PanelFilter, PanelOptions, PanelType, TelemetryField } from "@/types/dashboard";

const newPanel: Panel = { id: "", type: "line", title: "", size: "medium", fields: [], filters: [], options: {} };

type Choices = { streams: string[]; sessionTypes: { value: string; label: string }[] };

type Props = {
  /** Leave out to add a new panel. */
  panel?: Panel;
  kind: DashboardKind;
  fields: TelemetryField[];
  onClose: () => void;
  onSave: (panel: Panel) => Promise<void>;
};

const canShow = (type: PanelType, f: TelemetryField) => {
  const { accepts } = panelType(type);
  return !accepts || (accepts === "state") === Boolean(f.states);
};

function findProblem(draft: Panel, known: TelemetryField[]): string | null {
  const info = panelType(draft.type);
  const { text, url, min, max } = draft.options;
  if (draft.type === "text" && !text?.trim()) return "Write some text";
  if (draft.type === "iframe" && !/^https:\/\/[^/\s]+/.test(url ?? "")) return "Enter an address that starts with https://";
  if (info.maxFields > 0 && !info.fieldsOptional && known.length === 0) return "Pick what to show";
  if (min !== undefined && max !== undefined && min >= max) return "The start must be below the end";
  return null;
}

export function PanelEditor({ panel, kind, fields, onClose, onSave }: Props) {
  const types = panelTypes.filter((t) => t.kinds.includes(kind));
  const [draft, setDraft] = useState<Panel>(panel ?? { ...newPanel, type: types[0].value });
  const [saving, setSaving] = useState(false);
  const [choices, setChoices] = useState<Choices | null>(null);
  const run = useApiAction();
  const set = (patch: Partial<Panel>) => setDraft((d) => ({ ...d, ...patch }));
  const setOptions = (patch: PanelOptions) => setDraft((d) => ({ ...d, options: { ...d.options, ...patch } }));

  const needsChoices = draft.type === "streams" || draft.type === "sessions";
  useEffect(() => {
    if (!needsChoices || choices) return;
    let current = true;
    void run("panel-choices", getPanelChoices).then((r) => current && r.ok && setChoices(r.data));
    return () => {
      current = false;
    };
  }, [needsChoices, choices, run]);

  const info = panelType(draft.type);
  const known = draft.fields.flatMap((id) => fields.find((f) => f.id === id) ?? []);
  const usable = fields.filter((f) => canShow(draft.type, f));
  const streams = [...new Set(usable.map((f) => f.stream))];
  // A line chart has one axis, so all its fields need the same unit.
  const unit = draft.type === "line" && known.length > 0 ? known[0].unit : undefined;
  const problem = findProblem(draft, known);

  const setType = (type: PanelType) => {
    const next = panelType(type);
    const kept = known.filter((f) => canShow(type, f) && (type !== "line" || f.unit === known[0].unit)).slice(0, next.maxFields);
    const names = panelOptions[type]?.map((o) => o.name) ?? [];
    const options = Object.fromEntries(Object.entries(draft.options).filter(([name]) => names.includes(name as keyof PanelOptions))) as PanelOptions;
    // Ends chosen for a gauge make no sense as chart axis, and the other way round.
    delete options.min;
    delete options.max;
    set({ type, fields: kept.map((f) => f.id), filters: next.canFilter ? draft.filters : [], options });
  };

  const toggleField = (f: TelemetryField, on: boolean) => {
    if (info.maxFields === 1) {
      set({ fields: [f.id] });
      if (draft.type === "gauge") setOptions({ min: f.min, max: f.max });
      return;
    }
    const ids = known.map((k) => k.id);
    set({ fields: on ? [...ids, f.id] : ids.filter((id) => id !== f.id) });
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (problem) return;
    setSaving(true);
    await onSave({ ...draft, title: draft.title.trim() || known.map((f) => f.label).join(", ") || info.label, fields: known.map((f) => f.id) });
    setSaving(false);
  };

  const groupings =
    kind === "fleet"
      ? [{ value: "device", label: "Device" }, ...deviceMetadata.map((m) => ({ value: `meta:${m.key}`, label: m.label }))]
      : [{ value: "time", label: "Time" }, ...fields.filter((f) => f.states).map((f) => ({ value: f.id, label: f.label }))];

  return (
    <Modal open onClose={onClose} size="max-w-2xl" labelledBy="panel-editor-title">
      <form onSubmit={submit} className="space-y-5 p-6">
        <h2 id="panel-editor-title" className="text-sm font-bold text-slate-900">
          {panel ? "Edit Panel" : "Add Panel"}
        </h2>

        <fieldset>
          <legend className={fieldLabel}>Panel Type</legend>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {types.map((t) => (
              <label
                key={t.value}
                className="flex cursor-pointer flex-col items-center gap-1 rounded-xl border border-slate-200 px-1 py-2.5 text-center text-[11px] font-medium text-slate-600 has-checked:border-sky-500 has-checked:bg-sky-50 has-checked:text-sky-700 has-focus-visible:ring-2 has-focus-visible:ring-sky-500"
              >
                <input type="radio" name="type" checked={draft.type === t.value} onChange={() => setType(t.value)} className="sr-only" />
                <Icon name={t.icon} className="text-[20px]" />
                {t.label}
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <label htmlFor="panel-title" className={fieldLabel}>
            Title <span className="font-normal text-slate-500">(Optional)</span>
          </label>
          <input id="panel-title" value={draft.title} onChange={(e) => set({ title: e.target.value })} className={inputClass} />
        </div>

        {info.maxFields > 0 && (
          <fieldset>
            <legend className={fieldLabel}>
              {info.maxFields === 1 ? "Field" : `Fields (up to ${info.maxFields})`} {info.fieldsOptional && <span className="font-normal text-slate-500">(Optional)</span>}
            </legend>
            <div className="max-h-56 space-y-3 overflow-y-auto rounded-xl border border-slate-200 p-3">
              {streams.map((stream) => (
                <div key={stream}>
                  <p className="mb-1 font-mono text-[11px] text-slate-500">{stream}</p>
                  <div className="grid gap-x-4 sm:grid-cols-2">
                    {usable
                      .filter((f) => f.stream === stream)
                      .map((f) => {
                        const checked = draft.fields.includes(f.id);
                        const disabled = !checked && info.maxFields > 1 && (known.length >= info.maxFields || (unit !== undefined && f.unit !== unit));
                        return (
                          <label key={f.id} className={`flex items-center gap-2 py-1 text-xs ${disabled ? "text-slate-400" : "cursor-pointer text-slate-800"}`}>
                            <input type={info.maxFields === 1 ? "radio" : "checkbox"} name="field" checked={checked} disabled={disabled} onChange={(e) => toggleField(f, e.target.checked)} className="accent-sky-600" />
                            {f.label}
                            {f.unit && <span className="text-slate-500">{f.unit}</span>}
                          </label>
                        );
                      })}
                  </div>
                </div>
              ))}
            </div>
            {draft.type === "line" && <p className="mt-1 text-[11px] text-slate-500">Lines share one axis, so they need the same unit.</p>}
          </fieldset>
        )}

        {info.canFilter && <Filters filters={draft.filters} fields={fields} onChange={(filters) => set({ filters })} />}

        {(panelOptions[draft.type] || needsChoices) && (
          <fieldset>
            <legend className={fieldLabel}>Settings</legend>
            <div className="grid gap-4 rounded-xl border border-slate-200 p-3 sm:grid-cols-2">
              {draft.type === "bar" && <SelectInput label="One Bar For Each" value={draft.options.groupBy ?? groupings[0].value} choices={groupings} onChange={(groupBy) => setOptions({ groupBy })} />}
              {draft.type === "sessions" && (
                <SelectInput label="Session Type" value={draft.options.sessionType ?? ""} choices={[{ value: "", label: "All" }, ...(choices?.sessionTypes ?? [])]} onChange={(sessionType) => setOptions({ sessionType: sessionType || undefined })} />
              )}
              {draft.type === "streams" && (
                <div className="sm:col-span-2">
                  <p className="mb-1 text-[11px] text-slate-500">Choose none to show every stream.</p>
                  <div className="grid gap-x-4 sm:grid-cols-2">
                    {choices?.streams.map((name) => {
                      const chosen = draft.options.streams ?? [];
                      return <CheckInput key={name} label={name} checked={chosen.includes(name)} onChange={(on) => setOptions({ streams: on ? [...chosen, name] : chosen.filter((s) => s !== name) })} />;
                    })}
                  </div>
                </div>
              )}
              {panelOptions[draft.type]?.map((o) => (
                // Picking another field for a gauge also changes its ends, so those boxes start again.
                <OptionInput key={`${o.name}${draft.type === "gauge" ? draft.fields[0] : draft.type}`} option={o} fallback={o.name === "aggregate" && draft.type !== "value" ? "avg" : undefined} value={draft.options[o.name]} onChange={(value) => setOptions({ [o.name]: value })} />
              ))}
            </div>
          </fieldset>
        )}

        <fieldset>
          <legend className={fieldLabel}>Width</legend>
          <div className="flex rounded-xl border border-slate-200 bg-slate-100 p-1">
            {panelSizes.map((o) => (
              <label
                key={o.value}
                className="flex flex-1 cursor-pointer items-center justify-center rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 has-checked:bg-white has-checked:font-semibold has-checked:text-sky-700 has-checked:shadow-2xs has-focus-visible:ring-2 has-focus-visible:ring-sky-500"
              >
                <input type="radio" name="size" checked={draft.size === o.value} onChange={() => set({ size: o.value })} className="sr-only" />
                {o.label}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="flex items-center justify-end gap-2.5 border-t border-slate-200 pt-4">
          {problem && <p className="mr-auto text-xs text-slate-500">{problem}</p>}
          <button type="button" onClick={onClose} className={secondaryButton}>
            Cancel
          </button>
          <button type="submit" disabled={saving || problem !== null} className={primaryButton}>
            {saving ? "Saving..." : panel ? "Save Panel" : "Add Panel"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

type Choice = { value: string; label: string };

function SelectInput({ label, value, choices, onChange }: { label: string; value: string; choices: Choice[]; onChange: (value: string) => void }) {
  return (
    <label className={fieldLabel}>
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value)} className={`mt-1.5 font-normal ${inputClass}`}>
        {choices.map((c) => (
          <option key={c.value} value={c.value}>
            {c.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function CheckInput({ label, checked, onChange }: { label: string; checked: boolean; onChange: (on: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 py-1 text-xs text-slate-800">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="accent-sky-600" />
      {label}
    </label>
  );
}

type OptionValue = PanelOptions[keyof PanelOptions];

function OptionInput({ option: o, value, fallback, onChange }: { option: OptionField; value: OptionValue; fallback?: string; onChange: (value: OptionValue) => void }) {
  if (o.type === "check") return <CheckInput label={o.label} checked={value === true} onChange={(on) => onChange(on || undefined)} />;
  if (o.type === "select") return <SelectInput label={o.label} value={String(value ?? fallback ?? o.choices?.[0].value ?? "")} choices={o.choices ?? []} onChange={(v) => onChange(v || undefined)} />;
  if (o.type === "number") {
    return (
      <label className={fieldLabel}>
        {o.label}
        <input
          type="number"
          step="any"
          defaultValue={typeof value === "number" ? value : ""}
          placeholder={o.placeholder}
          onChange={(e) => onChange(Number.isNaN(e.target.valueAsNumber) ? undefined : e.target.valueAsNumber)}
          className={`mt-1.5 font-normal ${inputClass}`}
        />
      </label>
    );
  }
  const common = { value: String(value ?? ""), placeholder: o.placeholder, className: `mt-1.5 font-normal ${inputClass}` };
  return (
    <label className={`${fieldLabel} ${o.type === "text" ? "" : "sm:col-span-2"}`}>
      {o.label}
      {o.type === "textarea" ? <textarea {...common} rows={4} onChange={(e) => onChange(e.target.value || undefined)} /> : <input {...common} type={o.type} onChange={(e) => onChange(e.target.value || undefined)} />}
    </label>
  );
}

function Filters({ filters, fields, onChange }: { filters: PanelFilter[]; fields: TelemetryField[]; onChange: (filters: PanelFilter[]) => void }) {
  const update = (index: number, patch: Partial<PanelFilter>) => onChange(filters.map((f, i) => (i === index ? { ...f, ...patch } : f)));
  const small = inputClass.replace("w-full", "min-w-0 flex-1");
  return (
    <fieldset>
      <legend className={fieldLabel}>
        Only When <span className="font-normal text-slate-500">(Optional)</span>
      </legend>
      <div className="space-y-2">
        {filters.map((f, i) => {
          const states = fields.find((x) => x.id === f.field)?.states;
          return (
            <div key={i} className="flex flex-wrap items-center gap-2">
              <select aria-label={`Filter ${i + 1} field`} value={f.field} onChange={(e) => update(i, { field: e.target.value, value: 0 })} className={small}>
                {fields.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.label}
                  </option>
                ))}
              </select>
              <select aria-label={`Filter ${i + 1} comparison`} value={f.operator} onChange={(e) => update(i, { operator: filterOperators.find((o) => o.value === e.target.value)?.value ?? "eq" })} className={small}>
                {filterOperators.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
              {states ? (
                <select aria-label={`Filter ${i + 1} value`} value={f.value} onChange={(e) => update(i, { value: Number(e.target.value) })} className={small}>
                  {states.map((s, state) => (
                    <option key={s} value={state}>
                      {s}
                    </option>
                  ))}
                </select>
              ) : (
                <input aria-label={`Filter ${i + 1} value`} type="number" step="any" required defaultValue={f.value} onChange={(e) => !Number.isNaN(e.target.valueAsNumber) && update(i, { value: e.target.valueAsNumber })} className={small} />
              )}
              <button type="button" aria-label={`Remove filter ${i + 1}`} onClick={() => onChange(filters.filter((_, x) => x !== i))} className="flex p-1.5 text-slate-500 hover:text-rose-600">
                <Icon name="close" className="text-[16px]" />
              </button>
            </div>
          );
        })}
        <button type="button" disabled={fields.length === 0} onClick={() => onChange([...filters, { field: fields[0].id, operator: "gt", value: 0 }])} className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600 hover:text-sky-700">
          <Icon name="add" className="text-[16px]" /> Add Filter
        </button>
      </div>
    </fieldset>
  );
}

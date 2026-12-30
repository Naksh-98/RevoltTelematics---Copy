"use client";

import { useState, type FormEvent } from "react";
import { Icon } from "@/components/ui/icon";
import { Modal } from "@/components/ui/modal";
import { field, fieldLabel, primaryButton, secondaryButton } from "./form-styles";

export type Option = { value: string; label: string };
export type Field = {
  name: string;
  label: string;
  type?: "text" | "email" | "number" | "select" | "choice" | "checks" | "textarea";
  /** For "select", "choice" and "checks" (several; the value is comma-separated). */
  options?: Option[];
  placeholder?: string;
  optional?: boolean;
  /** HTML pattern, and the text explaining it. */
  pattern?: string;
  hint?: string;
  half?: boolean;
};
export type Values = Record<string, string>;

export const toOptions = (values: (string | number)[], suffix = ""): Option[] => values.map((v) => ({ value: String(v), label: `${v}${suffix}` }));

type Props = {
  title: string;
  subtitle: string;
  submitLabel: string;
  fields: Field[];
  initial?: Values;
  onClose: () => void;
  onSubmit: (values: Values) => Promise<void>;
};

/** Create / edit dialog built from a list of fields. */
export function ItemForm({ title, subtitle, submitLabel, fields, initial = {}, onClose, onSubmit }: Props) {
  const [saving, setSaving] = useState(false);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setSaving(true);
    await onSubmit(Object.fromEntries(fields.map((f) => [f.name, f.type === "checks" ? form.getAll(f.name).join(",") : String(form.get(f.name) ?? "").trim()])));
    setSaving(false);
  };

  return (
    <Modal open onClose={onClose} size="max-w-lg" labelledBy="item-form-title">
      <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-4">
        <div>
          <h2 id="item-form-title" className="text-sm font-bold text-slate-900">
            {title}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>
        </div>
        <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800">
          <Icon name="close" className="text-[18px]" />
        </button>
      </div>
      <form onSubmit={submit} className="p-6">
        <div className="grid grid-cols-2 gap-4">
          {fields.map((f, i) => (
            <FieldInput key={f.name} field={f} initial={initial[f.name]} autoFocus={i === 0} />
          ))}
        </div>
        <div className="mt-5 flex justify-end gap-2.5 border-t border-slate-200 pt-4">
          <button type="button" onClick={onClose} className={secondaryButton}>
            Cancel
          </button>
          <button type="submit" disabled={saving} className={primaryButton}>
            {saving ? "Saving..." : submitLabel}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function FieldInput({ field: f, initial, autoFocus }: { field: Field; initial?: string; autoFocus: boolean }) {
  const id = `field-${f.name}`;
  const hintId = f.hint ? `${id}-hint` : undefined;
  const width = f.half ? "col-span-2 sm:col-span-1" : "col-span-2";
  const options = f.options ?? [];

  if (f.type === "choice") {
    return (
      <fieldset className={width}>
        <legend className={fieldLabel}>{f.label}</legend>
        <div className="flex rounded-xl border border-slate-200 bg-slate-100 p-1">
          {options.map((o, i) => (
            <label
              key={o.value}
              className="flex flex-1 cursor-pointer items-center justify-center rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 has-checked:bg-white has-checked:font-semibold has-checked:text-sky-700 has-checked:shadow-2xs has-focus-visible:ring-2 has-focus-visible:ring-sky-500"
            >
              <input type="radio" name={f.name} value={o.value} defaultChecked={initial === undefined ? i === 0 : initial === o.value} className="sr-only" />
              {o.label}
            </label>
          ))}
        </div>
      </fieldset>
    );
  }

  if (f.type === "checks") {
    const selected = initial ? initial.split(",") : [];
    // Keep values the backend knows but this list does not.
    const all = [...options, ...toOptions(selected.filter((v) => !options.some((o) => o.value === v)))];
    return (
      <fieldset className={width}>
        <legend className={fieldLabel}>{f.label}</legend>
        {all.length === 0 ? (
          <p className="text-xs text-slate-500">Nothing to choose from yet.</p>
        ) : (
          <div className="grid max-h-36 grid-cols-1 gap-x-4 overflow-y-auto rounded-xl border border-slate-200 px-3 py-2 sm:grid-cols-2">
            {all.map((o) => (
              <label key={o.value} className="flex min-w-0 cursor-pointer items-center gap-2 py-1 text-xs text-slate-800">
                <input type="checkbox" name={f.name} value={o.value} defaultChecked={selected.includes(o.value)} className="shrink-0 accent-sky-600" />
                <span className="truncate">{o.label}</span>
              </label>
            ))}
          </div>
        )}
        {f.hint && <p className="mt-1 text-[11px] text-slate-500">{f.hint}</p>}
      </fieldset>
    );
  }

  const common = { id, name: f.name, required: !f.optional, defaultValue: initial, autoFocus, "aria-describedby": hintId, className: field };
  return (
    <div className={width}>
      <label htmlFor={id} className={fieldLabel}>
        {f.label} {f.optional && <span className="font-normal text-slate-500">(Optional)</span>}
      </label>
      {f.type === "select" ? (
        <select {...common}>
          {/* Keep a value the backend knows but this list does not. */}
          {initial !== undefined && !options.some((o) => o.value === initial) && <option value={initial}>{initial}</option>}
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      ) : f.type === "textarea" ? (
        <textarea {...common} rows={2} placeholder={f.placeholder} />
      ) : (
        <input {...common} type={f.type ?? "text"} min={f.type === "number" ? 1 : undefined} pattern={f.pattern} title={f.pattern ? f.hint : undefined} placeholder={f.placeholder} />
      )}
      {f.hint && (
        <p id={hintId} className="mt-1 text-[11px] text-slate-500">
          {f.hint}
        </p>
      )}
    </div>
  );
}

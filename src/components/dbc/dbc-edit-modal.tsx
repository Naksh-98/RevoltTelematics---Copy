"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Icon } from "@/components/ui/icon";
import { Modal } from "@/components/ui/modal";
import { parseDbc } from "@/lib/dbc";
import type { DbcProfile } from "@/types/dbc";

export type DbcEdit = Pick<DbcProfile, "file" | "version" | "platform" | "description" | "status"> & { source: string };

const fieldCls = "h-10 w-full rounded-lg bg-surface-container-low px-3 text-body-md text-on-surface focus:ring-1 focus:ring-primary focus:outline-none";
const statuses: DbcProfile["status"][] = ["Active", "Testing", "Draft"];

type Props = { profile: DbcProfile; takenNames: string[]; onClose: () => void; onSave: (edit: DbcEdit) => void };

export function DbcEditModal({ profile, takenNames, onClose, onSave }: Props) {
  const [file, setFile] = useState(profile.file);
  const [source, setSource] = useState(profile.source);
  const parsed = useMemo(() => parseDbc(source), [source]);

  const problem = !/\.dbc$/i.test(file.trim())
    ? "File name must end with .dbc"
    : takenNames.includes(file.trim())
      ? "Another DBC already uses this name"
      : parsed.messages.length === 0
        ? "No CAN messages (BO_) found in the DBC text"
        : null;

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (problem) return;
    const f = new FormData(e.currentTarget);
    onSave({
      file: file.trim(),
      version: String(f.get("version")).trim(),
      platform: String(f.get("platform")).trim(),
      description: String(f.get("description")).trim(),
      status: String(f.get("status")) as DbcProfile["status"],
      source,
    });
  };

  return (
    <Modal open onClose={onClose} size="max-w-4xl" labelledBy="edit-dbc-title">
      <form onSubmit={submit} className="space-y-4 p-6">
        <div className="flex items-start justify-between">
          <h3 id="edit-dbc-title" className="font-headline-sm text-headline-sm text-on-surface">
            View / Edit DBC
          </h3>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-1 text-outline hover:bg-surface-container">
            <Icon name="close" className="text-[20px]" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="space-y-1">
            <span className="font-label-md text-label-md">File Name</span>
            <input value={file} onChange={(e) => setFile(e.target.value)} required className={`${fieldCls} font-metric-mono`} />
          </label>
          <label className="space-y-1">
            <span className="font-label-md text-label-md">Vehicle Platform</span>
            <input name="platform" required defaultValue={profile.platform} className={fieldCls} />
          </label>
          <label className="space-y-1 sm:col-span-2">
            <span className="font-label-md text-label-md">Description</span>
            <input name="description" defaultValue={profile.description} className={fieldCls} />
          </label>
          <label className="space-y-1">
            <span className="font-label-md text-label-md">Version</span>
            <input name="version" required defaultValue={profile.version} className={fieldCls} />
          </label>
          <label className="space-y-1">
            <span className="font-label-md text-label-md">Status</span>
            <select name="status" defaultValue={profile.status} className={fieldCls}>
              {statuses.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
        </div>

        <label className="block space-y-1">
          <span className="font-label-md text-label-md">DBC Text</span>
          <textarea
            value={source}
            onChange={(e) => setSource(e.target.value)}
            spellCheck={false}
            wrap="off"
            rows={14}
            className="w-full resize-y rounded-lg bg-inverse-surface p-3 font-metric-mono text-[12px] leading-relaxed text-inverse-on-surface focus:ring-2 focus:ring-primary focus:outline-none"
          />
        </label>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p role="status" className={`text-body-sm ${problem ? "text-error" : "text-on-surface-variant"}`}>
            {problem ?? `${parsed.messages.length} messages, ${parsed.signalCount} signals${parsed.skipped ? `, ${parsed.skipped} malformed lines skipped` : ""}`}
          </p>
          <div className="flex gap-3">
            <button type="button" onClick={onClose} className="rounded-lg bg-surface-container px-4 py-2 font-label-md text-label-md hover:bg-surface-container-high">
              Cancel
            </button>
            <button
              type="submit"
              disabled={problem !== null}
              className="rounded-lg bg-primary px-4 py-2 font-label-md text-label-md text-on-primary hover:bg-primary-container disabled:cursor-not-allowed disabled:opacity-50"
            >
              Save Changes
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}

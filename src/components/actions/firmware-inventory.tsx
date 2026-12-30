"use client";

import { useRef, useState, type DragEvent, type FormEvent } from "react";
import { Icon } from "@/components/ui/icon";
import { useToast } from "@/components/ui/toast";
import { useApiAction } from "@/hooks/use-api-action";
import { setFirmwareEnabled, uploadFirmware } from "@/server-actions/fleet-actions";
import { hardwareRevisions } from "@/lib/constants/actions";
import type { Firmware, FirmwareStatus } from "@/types/actions";

/** Keep below `serverActions.bodySizeLimit` in next.config.ts. */
const MAX_BYTES = 32 * 1024 * 1024;

const statusCls: Record<FirmwareStatus, string> = {
  Active: "bg-secondary-container/60 text-on-secondary-container",
  Testing: "bg-tertiary-fixed text-on-tertiary-fixed",
  Deprecated: "bg-surface-container text-on-surface-variant",
};

const fieldCls =
  "h-9 w-full rounded-lg border border-outline-variant/40 bg-surface-container-low/60 px-3 text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:outline-none";

type Props = {
  rows: Firmware[];
  onChange: (update: (prev: Firmware[]) => Firmware[]) => void;
  uploadRef: React.RefObject<HTMLDivElement | null>;
};

export function FirmwareInventory({ rows, onChange, uploadRef }: Props) {
  const toast = useToast();
  const run = useApiAction();
  const [uploading, setUploading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const toggle = async (fw: Firmware) => {
    const result = await run(`firmware:${fw.version}`, () => setFirmwareEnabled(fw.version, !fw.enabled));
    if (!result.ok) return;
    onChange((prev) => prev.map((r) => (r.version === fw.version ? result.data : r)));
    toast(`${fw.version} status shifted to ${result.data.enabled ? "Active (Ready for OTA)" : "Inactive"}`, "published_with_changes");
  };

  const reset = () => {
    formRef.current?.reset();
    setFile(null);
  };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!file) return toast("Choose a .bin or .hex file first", "info");
    if (file.size > MAX_BYTES) return toast("File is larger than 32 MB", "error");
    const form = new FormData(e.currentTarget);
    form.set("file", file);
    setUploading(true);
    const result = await run("upload-firmware", () => uploadFirmware(form));
    setUploading(false);
    if (!result.ok) return;
    onChange((prev) => [result.data, ...prev]);
    toast(`Firmware ${result.data.version} uploaded`, "verified");
    reset();
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files?.[0];
    if (f) {
      setFile(f);
      toast(`Payload staged: ${f.name}`, "inventory_2");
    }
  };

  return (
    <div className="grid grid-cols-1 gap-space-lg xl:grid-cols-12">
      <section className="overflow-hidden rounded-2xl border border-outline-variant/30 bg-surface-container-lowest shadow-sm xl:col-span-8">
        <div className="flex flex-wrap items-center justify-between gap-space-md border-b border-outline-variant/30 p-space-lg">
          <div className="flex items-center gap-3">
            <Icon name="developer_board" className="text-[22px] text-primary" />
            <div>
              <h3 className="font-headline-sm text-headline-sm text-on-surface">Active Firmware Repositories</h3>
              <p className="text-body-sm text-on-surface-variant">VCU Target Architectures</p>
            </div>
          </div>
          <span className="flex items-center gap-1.5 rounded-full bg-secondary-container/40 px-3 py-1 font-label-sm text-label-sm text-on-secondary-container">
            <Icon name="verified" className="text-[15px]" /> Dual-Bank Integrity Verified
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-left">
            <thead>
              <tr className="bg-surface-container-low/50 font-label-sm text-label-sm tracking-wider text-on-surface-variant uppercase">
                {["Version", "Binary File Name", "Binary Size", "Status", "Created At", "Created By", "SHA256 Checksum", "Actions"].map((h) => (
                  <th key={h} className={`px-3 py-3 first:pl-space-lg ${h === "Actions" ? "text-right" : ""}`}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container-low text-body-md">
              {rows.map((r) => (
                <tr key={r.version} className="hover:bg-surface-container-low/50">
                  <td className="py-3 pr-3 pl-space-lg font-metric-mono text-metric-mono font-semibold text-primary">{r.version}</td>
                  <td className="px-3 py-3 font-metric-mono text-[12px] text-on-surface">{r.file}</td>
                  <td className="px-3 py-3 font-metric-mono text-[12px] text-on-surface-variant">{r.size}</td>
                  <td className="px-3 py-3">
                    <span className={`rounded-full px-2.5 py-0.5 font-label-sm text-label-sm ${statusCls[r.status]}`}>{r.status}</span>
                  </td>
                  <td className="px-3 py-3 font-metric-mono text-[12px] text-on-surface-variant">{r.createdAt}</td>
                  <td className="px-3 py-3 font-metric-mono text-[12px] text-on-surface-variant">{r.createdBy}</td>
                  <td className="px-3 py-3 font-metric-mono text-[12px] text-outline" title={r.sha256}>
                    {r.sha256.slice(0, 10)}…
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={r.enabled}
                        title="Toggle Active State"
                        onClick={() => toggle(r)}
                        className={`relative inline-flex h-5 w-9 items-center rounded-full p-0.5 transition-colors ${r.enabled ? "bg-secondary" : "bg-surface-container-high"}`}
                      >
                        <span className={`h-4 w-4 rounded-full bg-surface-container-lowest shadow transition-transform ${r.enabled ? "translate-x-4" : "translate-x-0"}`} />
                      </button>
                      <button type="button" title="Download Binary" onClick={() => toast(`Downloading binary file: ${r.file}`, "download")} className="rounded p-1 text-on-surface-variant hover:bg-surface-container hover:text-primary">
                        <Icon name="download" className="text-[18px]" />
                      </button>
                      <button type="button" title="Edit Firmware Version" onClick={() => toast(`Editing version meta descriptor for ${r.version}`, "edit")} className="rounded p-1 text-on-surface-variant hover:bg-surface-container hover:text-primary">
                        <Icon name="edit" className="text-[18px]" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section ref={uploadRef} className="scroll-mt-20 rounded-2xl border border-outline-variant/30 bg-surface-container-lowest p-space-lg shadow-sm xl:col-span-4">
        <div className="mb-space-md flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Icon name="upload_file" className="text-[22px] text-primary" />
            <h3 className="font-headline-sm text-headline-sm text-on-surface">Upload New Firmware</h3>
          </div>
          <span className="rounded-full bg-secondary-container/40 px-2.5 py-0.5 font-label-sm text-label-sm text-on-secondary-container">OTA Ready</span>
        </div>
        <form ref={formRef} onSubmit={submit} onReset={() => setFile(null)} className="flex flex-col gap-space-md">
          <label className="flex flex-col gap-1">
            <span className="font-label-md text-label-md text-on-surface">Firmware Version Identifier</span>
            <input name="version" required placeholder="e.g. v4.3.0-rc1" className={`${fieldCls} font-metric-mono`} />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label-md text-label-md text-on-surface">Target Hardware Revision</span>
            <select name="hardware" className={fieldCls}>
              {hardwareRevisions.map((h) => (
                <option key={h.value} value={h.value}>
                  {h.label}
                </option>
              ))}
            </select>
          </label>
          <div className="flex flex-col gap-1">
            <span className="font-label-md text-label-md text-on-surface">Binary File (.bin / .hex)</span>
            <div
              role="button"
              tabIndex={0}
              onClick={() => fileInput.current?.click()}
              onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && fileInput.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
              className={`flex cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed px-4 py-6 text-center transition-colors ${
                dragging ? "border-primary bg-primary-fixed/30" : "border-outline-variant/60 bg-surface-container-low/40 hover:border-primary"
              }`}
            >
              <Icon name="cloud_upload" className="text-[30px] text-primary" />
              <span className="font-label-md text-label-md text-on-surface">
                {file ? `${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)` : "Click or drag binary file here"}
              </span>
              <span className="text-body-sm text-on-surface-variant">Accepts .bin, .hex (Max payload size 32 MB)</span>
              <input
                ref={fileInput}
                type="file"
                accept=".bin,.hex"
                className="hidden"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              />
            </div>
          </div>
          <label className="flex flex-col gap-1">
            <span className="font-label-md text-label-md text-on-surface">Release Engineering Notes</span>
            <textarea
              name="notes"
              rows={3}
              placeholder="Describe CAN DBC schema updates, safety interlock overrides, or bootloader patches..."
              className="w-full rounded-lg border border-outline-variant/40 bg-surface-container-low/60 px-3 py-2 text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:outline-none"
            />
          </label>
          <div className="flex items-center gap-space-sm">
            <button type="submit" disabled={uploading} className="disabled:opacity-60 flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary px-4 py-2 font-label-md text-label-md text-on-primary shadow-sm hover:bg-primary-container">
              <Icon name="publish" className="text-[17px]" /> {uploading ? "Uploading…" : "Upload & Deploy"}
            </button>
            <button type="reset" className="rounded-lg bg-surface-container px-4 py-2 font-label-md text-label-md text-on-surface hover:bg-surface-container-high">
              Reset
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

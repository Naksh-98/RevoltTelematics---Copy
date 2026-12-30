"use client";

import { useMemo, useRef, useState, type DragEvent, type FormEvent } from "react";
import { Icon } from "@/components/ui/icon";
import { Modal } from "@/components/ui/modal";
import { parseDbc } from "@/lib/dbc";
import { uploadDefaults } from "@/lib/constants/dbc";

export type UploadDbcInput = { name: string; platform: string; protocol: string; baud: string; source: string };

const fieldCls = "h-10 w-full rounded-lg border border-outline-variant/40 bg-surface-container-low/60 px-3 text-body-md text-on-surface focus:border-primary focus:outline-none";

type Props = { open: boolean; onClose: () => void; onSubmit: (v: UploadDbcInput) => void; existing: string[] };

/** Mount with a `key` so the form resets each time it opens. */
export function UploadDbcModal({ open, onClose, onSubmit, existing }: Props) {
  const [name, setName] = useState("");
  const [file, setFile] = useState<{ name: string; kb: number; source: string } | null>(null);
  const [dragging, setDragging] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const pick = async (picked: File | undefined) => {
    if (!picked) return;
    const source = await picked.text();
    setFile({ name: picked.name, kb: picked.size / 1024, source });
    setName(picked.name.replace(/\.txt$/i, ".dbc"));
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    void pick(e.dataTransfer.files?.[0]);
  };

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!file || problem) return;
    const f = new FormData(e.currentTarget);
    onSubmit({ name, platform: String(f.get("platform")), protocol: String(f.get("protocol")), baud: String(f.get("baud")), source: file.source });
  };

  const parsed = useMemo(() => (file ? parseDbc(file.source) : null), [file]);
  const problem = !parsed
    ? "Choose a .dbc file to upload"
    : parsed.messages.length === 0
      ? "No CAN messages (BO_) found in this file"
      : !/\.dbc$/i.test(name.trim())
        ? "File name must end with .dbc"
        : existing.includes(name.trim())
          ? "A DBC with this name already exists. Rename it, or use Options → Update DBC File."
          : null;

  return (
    <Modal open={open} onClose={onClose} size="max-w-2xl" labelledBy="upload-dbc-title">
      <form onSubmit={submit}>
        <div className="flex items-start justify-between gap-space-md border-b border-surface-container-high p-space-xl">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-fixed text-primary">
              <Icon name="upload_file" className="text-[22px]" />
            </div>
            <div>
              <h3 id="upload-dbc-title" className="font-headline-sm text-headline-sm text-on-surface">
                Upload &amp; Deploy CAN DBC Profile
              </h3>
              <p className="text-body-sm text-on-surface-variant">Import standard Vector DBC definitions and configure architecture mapping for fleet units.</p>
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-1 text-outline hover:bg-surface-container">
            <Icon name="close" className="text-[20px]" />
          </button>
        </div>

        <div className="flex flex-col gap-space-md p-space-xl">
          <div className="grid grid-cols-1 gap-space-md sm:grid-cols-2">
            <label className="flex flex-col gap-1">
              <span className="font-label-md text-label-md">DBC Profile Name</span>
              <input value={name} onChange={(e) => setName(e.target.value)} required placeholder="e.g. Ather_450X_Gen3_CAN20B.dbc" className={`${fieldCls} font-metric-mono`} />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label-md text-label-md">Vehicle Architecture / OEM Platform</span>
              <input name="platform" required placeholder="e.g. Ather Energy 450X" className={fieldCls} />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label-md text-label-md">CAN Protocol Specification</span>
              <select name="protocol" className={fieldCls}>
                {uploadDefaults.protocols.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label-md text-label-md">Physical Bus Baud Rate</span>
              <select name="baud" className={fieldCls}>
                {uploadDefaults.bauds.map((b) => (
                  <option key={b.value} value={b.value}>
                    {b.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="flex flex-col gap-1">
            <span className="font-label-md text-label-md">Vector DBC File (*.dbc)</span>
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
              className={`flex cursor-pointer flex-col items-center gap-1 rounded-xl border-2 border-dashed px-4 py-6 text-center transition-colors ${
                dragging ? "border-primary bg-surface-container-high" : "border-outline-variant/60 bg-surface-container-low/40 hover:border-primary"
              }`}
            >
              <Icon name="cloud_upload" className="text-[30px] text-primary" />
              <span className="font-label-md text-label-md text-on-surface">{file ? `${file.name} (${file.kb.toFixed(1)} KB)` : "Drag & Drop Vector DBC file here"}</span>
              <span className="text-body-sm text-on-surface-variant">Supports Vector CANdb++, Kvaser, and standard ASCII CAN DBC v1.0 - v2.2 (Max 12MB)</span>
              <span className="font-label-md text-label-md text-primary">{file ? "Choose a different file" : "Browse files"}</span>
              <input ref={fileInput} type="file" accept=".dbc,.txt" className="hidden" onChange={(e) => void pick(e.target.files?.[0])} />
            </div>
          </div>

          <div className={`flex items-start gap-2 rounded-lg p-3 ${!problem ? "bg-secondary-container/30" : file ? "bg-error-container/40" : "bg-surface-container-low"}`}>
            <Icon name={!problem ? "check_circle" : file ? "error" : "info"} className={`text-[18px] ${!problem ? "text-secondary" : file ? "text-error" : "text-outline"}`} />
            <div className="flex-1 text-body-sm">
              <p className="font-label-md text-label-md text-on-surface">{problem ?? `Parsed ${parsed?.messages.length} messages, ${parsed?.signalCount} signals`}</p>
              <p className="text-on-surface-variant">
                {parsed && parsed.skipped > 0
                  ? `${parsed.skipped} malformed BO_ / SG_ line(s) were skipped.`
                  : "Reads VERSION, BO_ (messages) and SG_ (signals). Other DBC sections are kept in the file but not shown."}
              </p>
            </div>
            <span className={`font-metric-mono text-[11px] font-semibold ${!problem ? "text-secondary" : file ? "text-error" : "text-outline"}`}>Parser: {!problem ? "PASS" : file ? "FAIL" : "WAITING"}</span>
          </div>
        </div>

        <div className="flex items-center justify-end gap-space-sm border-t border-surface-container-high px-space-xl py-space-lg">
          <button type="button" onClick={onClose} className="rounded-lg bg-surface-container px-4 py-2 font-label-md text-label-md hover:bg-surface-container-high">
            Cancel
          </button>
          <button
            type="submit"
            disabled={problem !== null}
            className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 font-label-md text-label-md text-on-primary shadow-sm hover:bg-primary-container disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Icon name="rocket_launch" className="text-[17px]" /> Save &amp; Deploy to Fleet
          </button>
        </div>
      </form>
    </Modal>
  );
}

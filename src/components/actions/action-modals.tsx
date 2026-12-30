"use client";

import type { FormEvent } from "react";
import { Icon } from "@/components/ui/icon";
import { Modal } from "@/components/ui/modal";
import { scheduleOptions } from "@/lib/constants/actions";
import type { ActionScope, Firmware, ScheduleInput } from "@/types/actions";

function ModalHeader({ icon, title, onClose, id, dark }: { icon: string; title: string; onClose: () => void; id: string; dark?: boolean }) {
  return (
    <div className={`flex items-center justify-between border-b px-space-xl py-space-lg ${dark ? "border-slate-800" : "border-surface-container-high"}`}>
      <div className="flex items-center gap-2">
        <Icon name={icon} className={`text-[22px] ${dark ? "text-secondary-fixed" : "text-primary"}`} />
        <h3 id={id} className={`font-headline-sm text-headline-sm ${dark ? "text-slate-100" : "text-on-surface"}`}>
          {title}
        </h3>
      </div>
      <button type="button" onClick={onClose} aria-label="Close" className={`rounded-lg p-1 ${dark ? "text-slate-400 hover:bg-slate-800" : "text-outline hover:bg-surface-container"}`}>
        <Icon name="close" className="text-[20px]" />
      </button>
    </div>
  );
}

const fieldCls = "h-9 w-full rounded-lg border border-outline-variant/40 bg-surface-container-low/60 px-3 text-body-md text-on-surface focus:border-primary focus:outline-none";

export function ScheduleActionModal({ open, scopes, firmware, onClose, onSubmit }: { open: boolean; scopes: ActionScope[]; firmware: Firmware[]; onClose: () => void; onSubmit: (v: ScheduleInput) => void }) {
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    onSubmit({
      type: String(f.get("type")),
      scopeId: String(f.get("scope")),
      firmware: String(f.get("firmware")),
      startAt: String(f.get("window")) || null,
      throttle: Number(f.get("throttle")),
      autoAbort: f.get("autoAbort") === "on",
    });
  };

  return (
    <Modal open={open} onClose={onClose} size="max-w-xl" labelledBy="schedule-title">
      <ModalHeader icon="schedule_send" title="Schedule New Fleet Execution" onClose={onClose} id="schedule-title" />
      <form onSubmit={submit} className="flex flex-col gap-space-md p-space-xl">
        <label className="flex flex-col gap-1">
          <span className="font-label-md text-label-md">Execution Action Type</span>
          <select name="type" className={fieldCls}>
            {scheduleOptions.types.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </label>
        <div className="grid grid-cols-1 gap-space-md sm:grid-cols-2">
          <label className="flex flex-col gap-1">
            <span className="font-label-md text-label-md">Target Scope Filter</span>
            <select name="scope" className={fieldCls}>
              {scopes.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label-md text-label-md">Firmware Version</span>
            <select name="firmware" className={fieldCls}>
              {firmware
                .filter((f) => f.status !== "Deprecated")
                .map((f) => (
                  <option key={f.version} value={f.version}>
                    {f.version} ({f.status})
                  </option>
                ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label-md text-label-md">Execution Window (UTC)</span>
            <input type="datetime-local" name="window" className={fieldCls} />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label-md text-label-md">Concurrency Throttle</span>
            <input type="number" name="throttle" min={10} max={500} required defaultValue={100} className={`${fieldCls} font-metric-mono`} />
          </label>
        </div>
        <label className="flex items-center justify-between gap-2 rounded-lg bg-surface-container-low p-3">
          <span className="flex items-center gap-2 font-label-md text-label-md text-on-surface">
            <Icon name="shield" className="text-[18px] text-secondary" /> Auto-Abort on &gt;5% Failure Threshold
          </span>
          <input type="checkbox" name="autoAbort" defaultChecked className="h-4 w-4 accent-primary" />
        </label>
        <div className="flex items-center justify-end gap-space-sm border-t border-surface-container-high pt-space-md">
          <button type="button" onClick={onClose} className="rounded-lg bg-surface-container px-4 py-2 font-label-md text-label-md hover:bg-surface-container-high">
            Cancel
          </button>
          <button type="submit" className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 font-label-md text-label-md text-on-primary shadow-sm hover:bg-primary-container">
            <Icon name="bolt" className="text-[17px]" /> Confirm &amp; Dispatch Action
          </button>
        </div>
      </form>
    </Modal>
  );
}

export function PayloadModal({ open, payload, onClose, onCopy }: { open: boolean; payload: Record<string, unknown>; onClose: () => void; onCopy: (json: string) => void }) {
  const json = JSON.stringify(payload, null, 2);
  return (
    <Modal open={open} onClose={onClose} size="max-w-2xl" labelledBy="payload-title">
      <ModalHeader icon="data_object" title={`Execution Raw JSON Payload (${payload.action_id})`} onClose={onClose} id="payload-title" />
      <div className="p-space-xl">
        <pre className="max-h-[50vh] overflow-auto rounded-xl bg-inverse-surface p-space-lg font-metric-mono text-[12px] leading-relaxed text-secondary-fixed">
          <code>{json}</code>
        </pre>
        <div className="mt-space-md flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-body-sm text-secondary">
            <Icon name="verified" className="text-[16px]" /> CAN Transport Envelope Verified
          </span>
          <button
            type="button"
            onClick={() => onCopy(json)}
            className="flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 font-label-md text-label-md text-on-primary hover:bg-primary-container"
          >
            <Icon name="content_copy" className="text-[16px]" /> Copy to Clipboard
          </button>
        </div>
      </div>
    </Modal>
  );
}

export function LogsModal({ target, log, onClose }: { target: string | null; log: string[]; onClose: () => void }) {
  return (
    <Modal open={target !== null} onClose={onClose} size="max-w-3xl" labelledBy="logs-title">
      <div className="bg-slate-950 text-slate-200">
        <ModalHeader icon="terminal" title={`Execution Log Stream: ${target ?? ""}`} onClose={onClose} id="logs-title" dark />
        <div className="max-h-[55vh] overflow-auto p-space-xl font-metric-mono text-[12px] leading-relaxed">
          {log.map((line) => (
            <div key={line} className={line.includes("[WARN]") ? "text-amber-300" : line.includes("[ALERT]") ? "text-rose-300" : "text-slate-300"}>
              {line}
            </div>
          ))}
          <div className="mt-2 animate-pulse text-secondary-fixed">▍</div>
        </div>
        <div className="flex justify-end border-t border-slate-800 p-space-lg">
          <button type="button" onClick={onClose} className="rounded-lg bg-slate-800 px-4 py-2 font-label-md text-label-md text-slate-100 hover:bg-slate-700">
            Close Stream
          </button>
        </div>
      </div>
    </Modal>
  );
}

export function RawFrameModal({ imei, onClose }: { imei: string | null; onClose: () => void }) {
  return (
    <Modal open={imei !== null} onClose={onClose} size="max-w-md" labelledBy="raw-title">
      <ModalHeader icon="data_object" title="Raw CAN Payload Frame" onClose={onClose} id="raw-title" />
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 p-space-xl font-metric-mono text-metric-mono">
        <dt className="text-on-surface-variant">IMEI</dt>
        <dd className="text-on-surface">{imei}</dd>
        <dt className="text-on-surface-variant">CAN ID</dt>
        <dd className="text-primary">0x7E0 (UDS Functional Req)</dd>
        <dt className="text-on-surface-variant">Data</dt>
        <dd className="text-secondary">[02 10 03 00 00 00 00 00]</dd>
      </dl>
    </Modal>
  );
}

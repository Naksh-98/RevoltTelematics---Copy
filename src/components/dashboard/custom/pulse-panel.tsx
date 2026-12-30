"use client";

import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { secondaryButton } from "@/components/ui/form-styles";
import { Modal } from "@/components/ui/modal";
import { useTransientState } from "@/hooks/use-transient-state";
import { pulseGroups } from "@/lib/constants/panels";
import { downloadCsv } from "@/lib/csv";
import { deviceMetadata } from "@/lib/device-metadata";
import type { DashboardData, DashboardDevice } from "@/types/dashboard";
import { PanelFooter } from "./panel-parts";

const age = (d: DashboardDevice, now: number) => (d.lastSeenAt ? (now - Date.parse(d.lastSeenAt)) / 1000 : Infinity);

/** How long ago devices were last heard from. */
export function PulsePanel({ data }: { data: DashboardData }) {
  const [open, setOpen] = useTransientState<number | null>(null);
  const groups = pulseGroups.map((g, i) => {
    const above = i === 0 ? -Infinity : pulseGroups[i - 1].seconds;
    return { ...g, devices: data.devices.filter((d) => age(d, data.now) >= above && (age(d, data.now) < g.seconds || g.seconds === Infinity)) };
  });
  const shown = open === null ? null : groups[open];

  return (
    <div className="flex flex-1 flex-col justify-between">
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {groups.map((g, i) => (
          <button
            key={g.label}
            type="button"
            disabled={g.devices.length === 0}
            onClick={() => setOpen(i)}
            className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-left transition-colors enabled:hover:border-sky-200 enabled:hover:bg-sky-50 disabled:opacity-60"
          >
            <span className="block text-2xl font-bold tracking-tight text-slate-900">{g.devices.length}</span>
            <span className="text-[11px] font-medium text-slate-500">{g.label}</span>
          </button>
        ))}
      </div>
      <PanelFooter>
        <span>
          <strong className="text-slate-800">{data.devices.length}</strong> devices
        </span>
        <span>Click a number to see them</span>
      </PanelFooter>
      {shown && (
        <Modal open onClose={() => setOpen(null)} size="max-w-lg" labelledBy="pulse-title">
          <div className="p-6">
            <h2 id="pulse-title" className="text-sm font-bold text-slate-900">
              Last heard: {shown.label.toLowerCase()}
            </h2>
            <ul className="mt-4 max-h-80 divide-y divide-slate-100 overflow-y-auto">
              {shown.devices.map((d) => (
                <li key={d.id} className="flex items-center justify-between gap-3 py-2.5 text-xs">
                  <div className="min-w-0">
                    <Link href={`/dashboard?device=${encodeURIComponent(d.id)}`} className="font-mono font-semibold text-sky-600 hover:text-sky-700">
                      {d.id}
                    </Link>
                    <p className="truncate text-slate-500">{d.meta.model}</p>
                  </div>
                  <span className="shrink-0 text-slate-500">{d.meta.city}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex justify-end gap-2.5 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => downloadCsv("devices", [["Device", ...deviceMetadata.map((m) => m.label)], ...shown.devices.map((d) => [d.id, ...deviceMetadata.map((m) => d.meta[m.key])])])}
                className={`${secondaryButton} inline-flex items-center gap-1.5`}
              >
                <Icon name="download" className="text-[16px]" /> Download Details
              </button>
              <button type="button" onClick={() => setOpen(null)} className={secondaryButton}>
                Close
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

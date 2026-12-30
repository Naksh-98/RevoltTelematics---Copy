"use client";

import { useQueryParams } from "@/hooks/use-query-params";
import type { DashboardDevice } from "@/types/dashboard";

const pill = "flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-500";
const select = "max-w-56 cursor-pointer truncate bg-transparent font-medium text-slate-800 focus:outline-none";

export function DeviceSelect({ devices, deviceId, param = "device" }: { devices: DashboardDevice[]; deviceId: string | null; param?: string }) {
  const { setParams } = useQueryParams();
  return (
    <label className={pill}>
      Device:
      <select value={deviceId ?? ""} onChange={(e) => setParams({ [param]: e.target.value })} className={select}>
        {!devices.some((d) => d.id === deviceId) && <option value={deviceId ?? ""}>{deviceId ?? "None"}</option>}
        {devices.map((d) => (
          <option key={d.id} value={d.id}>
            {d.id} · {d.meta.model}
          </option>
        ))}
      </select>
    </label>
  );
}

export type MetadataFilter = { key: string; label: string; value: string; options: string[] };

export function MetadataFilters({ filters }: { filters: MetadataFilter[] }) {
  const { setParams } = useQueryParams();
  return filters.map((f) => (
    <label key={f.key} className={pill}>
      {f.label}:
      <select value={f.value} onChange={(e) => setParams({ [`meta.${f.key}`]: e.target.value || null })} className={select}>
        <option value="">All</option>
        {f.options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  ));
}

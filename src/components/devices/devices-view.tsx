"use client";

import { useMemo, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { useToast } from "@/components/ui/toast";
import { useApiAction } from "@/hooks/use-api-action";
import { useServerState } from "@/hooks/use-server-state";
import { useTransientState } from "@/hooks/use-transient-state";
import { createDevice as createDeviceAction, sendCommand } from "@/server-actions/devices";
import { defaultDeviceFilters, filterDevices } from "@/lib/filter-devices";
import type { DeviceCommand, DeviceList, DeviceSummary, NewDeviceInput } from "@/types/devices";
import { BulkMenu } from "./bulk-menu";
import { CreateDeviceDrawer } from "./create-device-drawer";
import { DeviceFilters } from "./device-filters";
import { DeviceRow } from "./device-row";
import { DeviceStats } from "./device-stats";
import { pillButton } from "./styles";
import { TablePagination } from "./table-pagination";

type Props = { list: DeviceList; summary: DeviceSummary };

export function DevicesView({ list, summary }: Props) {
  const toast = useToast();
  const run = useApiAction();
  const [{ items: devices, total }, setList] = useServerState(list);
  const firstId = devices[0]?.id;
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(firstId ? [firstId] : []));
  const [selected, setSelected] = useState<Set<string>>(() => new Set(firstId ? [firstId] : []));
  const [filters, setFilters] = useState(defaultDeviceFilters);
  const [drawerOpen, setDrawerOpen] = useTransientState(false);

  const rows = useMemo(() => filterDevices(devices, filters), [devices, filters]);

  const toggle = (set: Set<string>, id: string) => {
    const next = new Set(set);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    return next;
  };

  const allSelected = rows.length > 0 && rows.every((r) => selected.has(r.id));

  const createDevice = async (input: NewDeviceInput) => {
    const result = await run("create-device", () => createDeviceAction(input));
    if (!result.ok) return;
    const device = result.data;
    setList((prev) => ({ items: [device, ...prev.items], total: prev.total + 1 }));
    setExpanded((prev) => new Set(prev).add(device.id));
    setDrawerOpen(false);
    toast(`${device.id} provisioned. OTA handshake queued.`, "cloud_done");
  };

  const command = async (type: DeviceCommand, label: string, ids: string[]) => {
    if (ids.length === 0) return toast("Select at least one device first", "info");
    if (!window.confirm(`${label} for ${ids.length === 1 ? ids[0] : `${ids.length} devices`}?`)) return;
    const result = await run(`${type}:${ids.join()}`, () => sendCommand(type, ids));
    if (result.ok) toast(`${label} queued for ${result.data.accepted} device(s)`, "check_circle");
  };

  return (
    <div className="mx-auto flex w-full max-w-[1720px] flex-col gap-6 p-4 sm:p-6 md:p-8">
      {/* Title + toolbar */}
      <div className="flex flex-col justify-between gap-4 2xl:flex-row 2xl:items-center">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2 font-label-sm text-label-sm tracking-wider text-outline uppercase">
            <span>Provisioning Registry</span>
            <span className="text-outline-variant">/</span>
            <span className="font-semibold text-on-surface">Node Cluster 04 (APAC-South)</span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-headline-lg text-headline-lg tracking-tight text-on-surface">Device Fleet Management</h1>
            <span className="rounded-full bg-surface-container px-2.5 py-0.5 font-metric-mono text-label-sm font-semibold text-primary">Cluster v3.12</span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <BulkMenu deviceCount={selected.size || rows.length} />
          <button type="button" onClick={() => command("UPDATE_FIRMWARE", "Firmware update", [...selected])} className={pillButton}>
            <Icon name="system_update_alt" className="text-[18px] text-outline" />
            <span>Update Firmware</span>
          </button>
          <button type="button" onClick={() => command("UPDATE_CONFIG", "Config sync", [...selected])} className={pillButton}>
            <Icon name="settings_suggest" className="text-[18px] text-outline" />
            <span>Update Config</span>
          </button>
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex h-9 items-center gap-2 rounded-full bg-primary px-4 font-label-md text-label-md text-on-primary shadow-md transition-all hover:bg-primary-container"
          >
            <Icon name="add" className="text-[18px]" />
            <span>Create Device</span>
          </button>
        </div>
      </div>

      <DeviceStats
        stats={summary.stats}
        onTriage={() => setFilters({ ...defaultDeviceFilters, status: "offline" })}
      />

      <DeviceFilters value={filters} summary={summary} onChange={(patch) => setFilters((f) => ({ ...f, ...patch }))} onReset={() => setFilters(defaultDeviceFilters)} />

      {/* Table */}
      <div className="flex flex-col overflow-hidden rounded-2xl bg-surface-container-lowest shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1080px] border-collapse text-left">
            <thead>
              <tr className="bg-surface-container-low font-label-sm text-label-sm tracking-wider text-outline uppercase select-none">
                <th className="w-10 px-3 py-3 text-center">
                  <input
                    type="checkbox"
                    className="accent-primary"
                    checked={allSelected}
                    onChange={() => setSelected(allSelected ? new Set() : new Set(rows.map((r) => r.id)))}
                    aria-label="Select all devices"
                  />
                </th>
                <th className="px-3 py-3">Device / Model</th>
                <th className="px-3 py-3">Telemetry State</th>
                <th className="px-3 py-3">VIN Identifier</th>
                <th className="px-3 py-3">Dealer Hub</th>
                <th className="px-3 py-3">Last Heartbeat</th>
                <th className="min-w-[180px] px-3 py-3">Active OTA / Action</th>
                <th className="px-3 py-3 text-right">Quick Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container text-body-sm text-on-surface">
              {rows.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-3 py-10 text-center text-body-md text-on-surface-variant">
                    No devices match the current filters.
                  </td>
                </tr>
              )}
              {rows.map((d) => (
                <DeviceRow
                  key={d.id}
                  device={d}
                  open={expanded.has(d.id)}
                  selected={selected.has(d.id)}
                  onToggle={() => setExpanded((s) => toggle(s, d.id))}
                  onSelect={() => setSelected((s) => toggle(s, d.id))}
                  onDeactivate={() => command("DEACTIVATE", "Deactivation", [d.id])}
                />
              ))}
            </tbody>
          </table>
        </div>

        <TablePagination shown={rows.length} total={total} />
      </div>

      <CreateDeviceDrawer dealers={summary.dealers} open={drawerOpen} onClose={() => setDrawerOpen(false)} onCreate={createDevice} />
    </div>
  );
}

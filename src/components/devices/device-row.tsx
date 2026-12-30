"use client";

import { useRouter } from "next/navigation";
import { Icon } from "@/components/ui/icon";
import { useToast } from "@/components/ui/toast";
import type { Device, DeviceStatus } from "@/types/devices";
import { DeviceDetail } from "./device-detail";

const statusChip: Record<DeviceStatus, string> = {
  online: "bg-secondary-fixed text-on-secondary-fixed",
  warning: "bg-surface-container text-on-surface",
  offline: "bg-error-container text-on-error-container",
};
const statusDot: Record<DeviceStatus, string> = { online: "bg-secondary", warning: "bg-tertiary", offline: "bg-error" };
const progressText = { success: "text-secondary font-semibold", active: "text-primary font-medium", error: "text-error font-semibold" };
const progressBar = { success: "bg-secondary", active: "bg-primary", error: "bg-error" };

type Props = {
  device: Device;
  open: boolean;
  selected: boolean;
  onToggle: () => void;
  onSelect: () => void;
  onDeactivate: () => void;
};

/** One device in the table, with its details row when open. */
export function DeviceRow({ device: d, open, selected, onToggle, onSelect, onDeactivate }: Props) {
  const toast = useToast();
  const router = useRouter();
  const offline = d.status === "offline";

  return (
    <>
      <tr className={`transition-colors hover:bg-surface-container-low ${open ? "bg-surface-container/50" : ""}`}>
        <td className="px-3 py-3.5 text-center">
          <input
            type="checkbox"
            className="accent-primary"
            checked={selected}
            onChange={onSelect}
            aria-label={`Select ${d.id}`}
          />
        </td>
        <td className="px-3 py-3.5">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onToggle}
              aria-expanded={open}
              aria-label={`${open ? "Collapse" : "Expand"} ${d.id}`}
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-surface-container transition-colors hover:bg-primary hover:text-on-primary ${open ? "text-primary" : "text-outline"}`}
            >
              <Icon name={open ? "expand_less" : "expand_more"} className="text-[16px]" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-metric-mono text-body-md font-bold whitespace-nowrap text-on-surface">{d.id}</span>
                <span className={`rounded px-1.5 py-0.5 font-metric-mono text-[10px] ${offline ? "bg-error-container text-on-error-container" : "bg-surface-container text-on-surface-variant"}`}>
                  {offline ? "Silent" : d.hardwareRev}
                </span>
              </div>
              <div className="text-body-sm text-on-surface-variant">{d.model}</div>
            </div>
          </div>
        </td>
        <td className="px-3 py-3.5">
          <span title={d.statusLabel} className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-label-sm text-label-sm whitespace-nowrap ${statusChip[d.status]}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${statusDot[d.status]}`} />
            <span>
              {d.status.toUpperCase()}
              {!offline && d.shadow.batteryVoltage !== "—" && ` • ${d.shadow.batteryVoltage}`}
            </span>
          </span>
        </td>
        <td className="px-3 py-3.5 font-metric-mono text-label-md font-normal text-on-surface">{d.vin}</td>
        <td className="px-3 py-3.5">
          <div className="font-medium text-on-surface">{d.dealer}</div>
          <div className="text-body-sm text-outline">{d.hub}</div>
        </td>
        <td className="px-3 py-3.5 whitespace-nowrap" title={d.heartbeatAt}>
          <div className={`inline-flex items-center gap-1 font-metric-mono font-medium ${offline ? "text-error" : d.status === "warning" ? "text-on-surface" : "text-secondary"}`}>
            <Icon name={offline ? "portable_wifi_off" : d.status === "warning" ? "schedule" : "bolt"} className="text-[14px]" /> {d.heartbeatAgo}
          </div>
          <div className="font-metric-mono text-[11px] text-outline">{offline ? "No Heartbeat" : d.latencyMs === null ? "Latency —" : `Latency ${d.latencyMs}ms`}</div>
        </td>
        <td className="px-3 py-3.5">
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2 font-label-sm text-label-sm">
              <span className={d.action.failed ? "text-outline" : "text-primary"}>{d.action.type}</span>
              <span className={`font-metric-mono ${progressText[d.progress.tone]}`}>{d.progress.pct}%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-container">
              <div className={`h-full rounded-full ${progressBar[d.progress.tone]}`} style={{ width: `${d.progress.pct}%` }} />
            </div>
            <div className={`font-metric-mono text-[10px] ${d.action.failed ? "text-error" : "text-outline"}`}>{d.action.failed ?? `${d.progress.label} • ${d.action.id}`}</div>
          </div>
        </td>
        <td className="px-3 py-3.5 text-right">
          <div className="flex items-center justify-end gap-1">
            {offline ? (
              <>
                <RowAction icon="sms" title="Send SMS Wake" onClick={() => toast(`SMS wake sent to ${d.shadow.msisdn}`, "sms")} />
                <RowAction icon="sim_card" title="Carrier Query" onClick={() => toast(`Carrier session query for ICCID ${d.shadow.iccid}`, "sim_card")} />
              </>
            ) : (
              <>
                <RowAction icon="terminal" title="Remote Shell" onClick={() => toast(`Opening secure shell to ${d.id}…`, "terminal")} />
                <RowAction icon="podcasts" title="Quick Ping" onClick={() => toast(`${d.id} replied in 42 ms`, "podcasts")} />
              </>
            )}
            <RowAction icon="more_vert" title="Device Details" onClick={onToggle} />
          </div>
        </td>
      </tr>
      {open && (
        <tr className="bg-surface-container-low/60">
          <td className="p-0" colSpan={8}>
            <DeviceDetail
              device={d}
              onDashboard={() => router.push(`/dashboard?device=${encodeURIComponent(d.id)}`)}
              onDeactivate={onDeactivate}
            />
          </td>
        </tr>
      )}
    </>
  );
}

function RowAction({ icon, title, onClick }: { icon: string; title: string; onClick: () => void }) {
  return (
    <button type="button" title={title} aria-label={title} onClick={onClick} className="rounded p-1 text-on-surface-variant hover:bg-surface-container hover:text-primary">
      <Icon name={icon} className="text-[18px]" />
    </button>
  );
}

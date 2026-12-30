"use client";

import { useState, type ReactNode } from "react";
import { Icon } from "@/components/ui/icon";
import { useToast } from "@/components/ui/toast";
import type { Device } from "@/types/devices";

function Row({ label, children, mono = false, valueClass = "text-on-surface" }: { label: string; children: string; mono?: boolean; valueClass?: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="shrink-0 font-label-sm text-label-sm text-outline">{label}</span>
      <span title={children} className={`truncate text-right text-body-sm ${mono ? "font-metric-mono" : "font-medium"} ${valueClass}`}>
        {children}
      </span>
    </div>
  );
}

/** Alternating row colours for the label / value lists. */
const stripedRows = "*:rounded-md *:px-2 *:py-1.5 *:odd:bg-surface-container-low";

function Panel({ icon, iconClass = "text-primary", title, aside, footer, children }: {
  icon: string;
  iconClass?: string;
  title: string;
  aside: ReactNode;
  footer: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="flex min-w-0 flex-col rounded-xl bg-surface-container-lowest p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between gap-2 rounded-lg bg-primary-fixed px-3 py-2.5">
        <div className="flex items-center gap-1.5">
          <Icon name={icon} className={`text-[20px] ${iconClass}`} />
          <h3 className="text-[15px] font-bold tracking-wide text-on-surface uppercase">{title}</h3>
        </div>
        {aside}
      </div>
      <div className="flex-1">{children}</div>
      <div className="mt-3 flex items-center justify-between gap-2 border-t border-surface-container pt-2 text-[11px] text-outline">{footer}</div>
    </section>
  );
}

const commands = [
  { label: "Download Config", icon: "download", iconClass: "text-primary" },
  { label: "Remote Shell", icon: "terminal", iconClass: "text-tertiary" },
  { label: "Live Streams", icon: "sensors", iconClass: "text-secondary" },
  { label: "Dashboards", icon: "dashboard", iconClass: "text-outline" },
  { label: "Action History", icon: "history", iconClass: "text-outline" },
];

type Props = { device: Device; onDashboard: () => void; onDeactivate: () => void };

/** Expanded device row: three panels side by side, node commands full width below. */
export function DeviceDetail({ device: d, onDashboard, onDeactivate }: Props) {
  const toast = useToast();
  const [refreshed, setRefreshed] = useState(false);
  const offline = d.status === "offline";
  const tone = d.progress.tone;
  const toneText = tone === "success" ? "text-secondary" : tone === "error" ? "text-error" : "text-primary";
  const toneBar = tone === "success" ? "bg-secondary" : tone === "error" ? "bg-error" : "bg-primary";

  return (
    <div className="space-y-4 p-4 md:p-6">
      <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
        <div className="flex items-center gap-3">
          <Icon name="developer_board" className="text-[22px] text-primary" />
          <div>
            <h2 className="font-title-md text-title-md text-on-surface">Telemetry Inspector &amp; Shadow State: {d.id}</h2>
            <p className="text-body-sm text-outline">
              IMEI {d.imei} • {d.meta.fleet} • Node ID {d.meta.nodeId}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-container px-2.5 py-1 font-metric-mono text-label-sm text-on-surface-variant">
            <span className={`h-2 w-2 rounded-full ${offline ? "bg-error" : "bg-secondary"}`} />
            MQTT Sync: {offline ? `Lost ${d.heartbeatAgo}` : refreshed ? "Synced just now" : `Synced ${d.heartbeatAgo}`}
          </span>
          <button
            type="button"
            onClick={() => {
              if (offline) return toast(`${d.id} is offline. Showing last known shadow.`, "wifi_off");
              setRefreshed(true);
              toast(`Shadow refreshed for ${d.id}`, "sync");
            }}
            className="rounded-full bg-surface-container-lowest px-3 py-1 font-label-sm text-label-sm text-on-surface shadow-sm transition-colors hover:bg-surface-container"
          >
            Refresh Shadow
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Panel
          icon="memory"
          title="Device Shadow"
          aside={<span className={`font-metric-mono text-[10px] font-semibold ${offline ? "text-error" : "text-secondary"}`}>{offline ? "STALE" : "STATE_SYNCED"}</span>}
          footer={
            <>
              <span>Telemetry Timestamp</span>
              <span className="font-metric-mono text-on-surface">{d.shadow.timestamp}</span>
            </>
          }
        >
          <div className={stripedRows}>
            <Row label="Battery Pack" mono valueClass="font-semibold text-on-surface">{d.soc === null ? d.shadow.batteryVoltage : `${d.shadow.batteryVoltage} (${d.soc}%)`}</Row>
            <Row label="Aux 12V Rail" mono valueClass="font-semibold text-on-surface">{d.shadow.auxVoltage}</Row>
            <Row label="BLE MAC Address" mono>{d.shadow.bleMac}</Row>
            <Row label="Git Firmware Commit" mono valueClass="font-semibold text-primary">{d.shadow.gitHash}</Row>
            <Row label="Controller Ver" mono>{d.shadow.controllerVersion}</Row>
            <Row label="GPS Constellation" mono valueClass={offline ? "text-outline" : "font-semibold text-secondary"}>{d.shadow.gpsFix}</Row>
            <Row label="Modem App Version" mono>{d.shadow.modemAppVersion}</Row>
            <Row label="Modem Baseband" mono>{d.shadow.modemBaseband}</Row>
            <Row label="SIM ICCID" mono>{d.shadow.iccid}</Row>
            <Row label="MSISDN" mono>{d.shadow.msisdn}</Row>
          </div>
        </Panel>

        <Panel
          icon="badge"
          iconClass="text-outline"
          title="Metadata Profile"
          aside={<span className="font-metric-mono text-[10px] font-semibold text-on-surface-variant">OEM VERIFIED</span>}
          footer={
            <>
              <span>Operational Mode</span>
              <span className={`font-medium ${offline ? "text-error" : "text-secondary"}`}>{offline ? "Unreachable" : "Operational"}</span>
            </>
          }
        >
          <div className={stripedRows}>
            <Row label="Serial Number" mono valueClass="font-semibold text-on-surface">{d.meta.serial}</Row>
            <Row label="Vehicle VIN" mono>{d.vin}</Row>
            <Row label="Friendly Name">{d.meta.friendlyName}</Row>
            <Row label="Dealer Hub">{d.dealer}</Row>
            <Row label="Geo Location">{`${d.city}, ${d.state}`}</Row>
            <Row label="Jurisdiction">{d.country}</Row>
            <Row label="HW Revision" mono>{d.hardwareRev}</Row>
          </div>
        </Panel>

        <Panel
          icon="verified"
          iconClass="text-tertiary"
          title="Execution Trail"
          aside={<span className={`font-metric-mono text-[10px] font-semibold uppercase ${toneText}`}>{`${d.progress.pct}% ${d.progress.label}`}</span>}
          footer={
            <>
              <span className="font-metric-mono">{d.trail.triggeredAt}</span>
              <button type="button" onClick={() => toast(`Audit trail opened for ${d.action.id}`, "history")} className="font-semibold text-primary hover:underline">
                Full Audit Trail →
              </button>
            </>
          }
        >
          <div className="space-y-2">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-container-high">
              <div className={`h-full rounded-full ${toneBar}`} style={{ width: `${d.progress.pct}%` }} />
            </div>
            <Row label="Action ID" mono valueClass="font-semibold text-primary">{d.action.id}</Row>
            <Row label="Command Type" mono>{d.action.type}</Row>
            <Row label="Triggered By">{d.trail.triggeredBy}</Row>
            <div className="space-y-0.5 rounded-lg bg-inverse-surface p-2.5 font-metric-mono text-[11px] leading-relaxed text-inverse-on-surface">
              {d.trail.log.map((line) => (
                <div key={line} className="break-words">{line}</div>
              ))}
            </div>
          </div>
        </Panel>
      </div>

      <section className="flex flex-col gap-3 rounded-xl bg-surface-container-lowest p-4 shadow-sm xl:flex-row xl:items-center">
        <h3 className="shrink-0 font-label-md text-label-md tracking-wider text-on-surface uppercase">Node Commands</h3>
        <div className="grid flex-1 grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {commands.map((c) => (
            <button
              key={c.label}
              type="button"
              onClick={() => (c.label === "Dashboards" ? onDashboard() : toast(`${c.label}: ${d.id}`, c.icon))}
              className="flex h-8 items-center justify-center gap-2 rounded-lg bg-surface-container px-2.5 font-label-sm text-label-sm whitespace-nowrap text-on-surface transition-colors hover:bg-surface-container-high"
            >
              <Icon name={c.icon} className={`text-[16px] ${c.iconClass}`} />
              {c.label}
            </button>
          ))}
          <button
            type="button"
            onClick={onDeactivate}
            className="flex h-8 items-center justify-center gap-2 rounded-lg bg-error-container px-2.5 font-label-sm text-label-sm text-on-error-container transition-opacity hover:opacity-90"
          >
            <Icon name="power_settings_new" className="text-[16px]" />
            Deactivate
          </button>
        </div>
      </section>
    </div>
  );
}

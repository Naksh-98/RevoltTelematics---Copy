"use client";

import { streamProtocols, streamRetentionDays } from "@/lib/constants/settings";
import type { Stream } from "@/types/settings";
import { Chip } from "./chip";
import { EditableList } from "./editable-list";
import { toOptions } from "@/components/ui/item-form";

const rate = (n: number) => `${n >= 1000 ? `${+(n / 1000).toFixed(1)}k` : n} msg/s`;

export function StreamsTab({ streams }: { streams: Stream[] }) {
  return (
    <EditableList
      kind="streams"
      label="Stream"
      subtitle="Ingestion stream for vehicle CAN, BMS, or GPS telemetry."
      items={streams}
      noun={["telemetry stream", "telemetry streams"]}
      nameOf={(s) => s.name}
      searchText={(s) => `${s.name} ${s.protocol}`}
      columns={[
        { header: "Stream Name", cell: (s) => <span className="font-mono font-semibold text-slate-900">{s.name}</span> },
        { header: "Topic / Protocol", cell: (s) => <span className="whitespace-nowrap">{s.protocol}</span> },
        { header: "Retention", cell: (s) => <span className="whitespace-nowrap">{s.retentionDays} days</span> },
        {
          header: "Status",
          cell: (s) => (
            <Chip tone={s.status === "Active" ? "emerald" : "slate"}>
              <span className={`h-1.5 w-1.5 rounded-full ${s.status === "Active" ? "bg-emerald-500" : "bg-slate-400"}`} />
              {s.status}
            </Chip>
          ),
        },
        { header: "Ingestion Rate", align: "right", cell: (s) => <span className="font-mono whitespace-nowrap text-slate-900">{rate(s.messagesPerSecond)}</span> },
      ]}
      fields={[
        { name: "name", label: "Stream Name", placeholder: "e.g. motor_inverter_temp", pattern: "[a-z][a-z0-9_]*", hint: "Lowercase letters, numbers and underscores, starting with a letter." },
        { name: "protocol", label: "Topic / Protocol", type: "select", options: toOptions(streamProtocols), half: true },
        { name: "retentionDays", label: "Retention Period", type: "select", options: toOptions(streamRetentionDays, " days"), half: true },
        { name: "status", label: "Status", type: "choice", options: toOptions(["Active", "Paused"]) },
        { name: "description", label: "Description", type: "textarea", optional: true, placeholder: "Notes about signal mapping, DBC source, or retention policy" },
      ]}
      toValues={(s) => ({ name: s.name, protocol: s.protocol, retentionDays: String(s.retentionDays), status: s.status, description: s.description })}
      toInput={(v) => ({ name: v.name, protocol: v.protocol, retentionDays: Number(v.retentionDays), status: v.status === "Paused" ? "Paused" : "Active", description: v.description })}
      deleteText={() => "The stream will stop taking in data. This cannot be undone."}
    />
  );
}

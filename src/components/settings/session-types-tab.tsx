"use client";

import { loggingLevels } from "@/lib/constants/settings";
import type { SessionType } from "@/types/settings";
import { Chip, type Tone } from "./chip";
import { EditableList } from "./editable-list";
import { toOptions } from "@/components/ui/item-form";

const loggingTones: Record<string, Tone> = { "Full CAN + GPS": "sky", "BMS & Thermal": "emerald", "Verbose Debug": "indigo", "Snapshot Buffer": "rose" };

export function SessionTypesTab({ sessionTypes }: { sessionTypes: SessionType[] }) {
  return (
    <EditableList
      kind="sessionTypes"
      label="Session Type"
      subtitle="When a recording session starts, ends, and what it logs."
      items={sessionTypes}
      noun={["session type", "session types"]}
      nameOf={(s) => s.name}
      searchText={(s) => `${s.name} ${s.trigger} ${s.logging}`}
      columns={[
        { header: "Session Type", cell: (s) => <span className="font-semibold whitespace-nowrap text-slate-900">{s.name}</span> },
        { header: "Trigger Event", cell: (s) => <span className="whitespace-nowrap">{s.trigger}</span> },
        { header: "Timeout", cell: (s) => <span className="font-mono whitespace-nowrap text-slate-900">{`${s.timeoutMinutes} min ${s.timeoutMode}`}</span> },
        { header: "Logging Level", cell: (s) => <Chip tone={loggingTones[s.logging] ?? "slate"}>{s.logging}</Chip> },
      ]}
      fields={[
        { name: "name", label: "Session Type", placeholder: "e.g. Track Test" },
        { name: "trigger", label: "Trigger Event", placeholder: "e.g. Ignition On -> Off" },
        { name: "timeoutMinutes", label: "Timeout (minutes)", type: "number", half: true },
        { name: "timeoutMode", label: "Counted From", type: "select", options: [{ value: "idle", label: "Last activity (idle)" }, { value: "post-trigger", label: "Trigger event" }], half: true },
        { name: "logging", label: "Logging Level", type: "select", options: toOptions(loggingLevels) },
      ]}
      toValues={(s) => ({ name: s.name, trigger: s.trigger, timeoutMinutes: String(s.timeoutMinutes), timeoutMode: s.timeoutMode, logging: s.logging })}
      toInput={(v) => ({
        name: v.name,
        trigger: v.trigger,
        timeoutMinutes: Number(v.timeoutMinutes),
        timeoutMode: v.timeoutMode === "post-trigger" ? "post-trigger" : "idle",
        logging: v.logging,
      })}
      deleteText={() => "New sessions of this type will no longer be recorded. This cannot be undone."}
    />
  );
}

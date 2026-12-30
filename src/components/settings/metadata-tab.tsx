"use client";

import { metadataTypes } from "@/lib/constants/settings";
import type { MetadataField } from "@/types/settings";
import { Chip, type Tone } from "./chip";
import { EditableList } from "./editable-list";
import { toOptions } from "@/components/ui/item-form";

const typeTones: Record<string, Tone> = { String: "sky", SemVer: "indigo", Number: "amber", Boolean: "purple" };

export function MetadataTab({ fields }: { fields: MetadataField[] }) {
  return (
    <EditableList
      kind="metadata"
      label="Metadata Key"
      subtitle="Custom field stored with every device."
      items={fields}
      noun={["custom metadata field", "custom metadata fields"]}
      nameOf={(m) => m.key}
      searchText={(m) => `${m.key} ${m.type} ${m.description}`}
      columns={[
        { header: "Key Name", cell: (m) => <span className="font-mono text-slate-900">{m.key}</span> },
        { header: "Data Type", cell: (m) => <Chip tone={typeTones[m.type] ?? "slate"}>{m.type}</Chip> },
        { header: "Description", cell: (m) => <span className="block min-w-48">{m.description}</span> },
        { header: "Required", cell: (m) => <Chip tone={m.required ? "emerald" : "slate"}>{m.required ? "Yes" : "No"}</Chip> },
      ]}
      fields={[
        { name: "key", label: "Key Name", placeholder: "e.g. motor_serial", pattern: "[a-z][a-z0-9_]*", hint: "Lowercase letters, numbers and underscores, starting with a letter." },
        { name: "type", label: "Data Type", type: "select", options: toOptions(metadataTypes), half: true },
        { name: "required", label: "Required", type: "choice", options: toOptions(["No", "Yes"]), half: true },
        { name: "description", label: "Description", type: "textarea", optional: true },
      ]}
      toValues={(m) => ({ key: m.key, type: m.type, required: m.required ? "Yes" : "No", description: m.description })}
      toInput={(v) => ({ key: v.key, type: v.type, required: v.required === "Yes", description: v.description })}
      deleteText={() => "Devices will no longer have this field. This cannot be undone."}
    />
  );
}

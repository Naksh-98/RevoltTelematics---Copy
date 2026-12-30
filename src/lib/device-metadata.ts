import type { Device } from "@/types/devices";

/** Device details that dashboards can show, filter by and group by. */
export const deviceMetadata: { key: string; label: string; get: (d: Device) => string }[] = [
  { key: "model", label: "Model", get: (d) => d.model },
  { key: "status", label: "Status", get: (d) => d.status },
  { key: "fleet", label: "Fleet", get: (d) => d.meta.fleet },
  { key: "city", label: "City", get: (d) => d.city },
  { key: "state", label: "State", get: (d) => d.state },
  { key: "hub", label: "Hub", get: (d) => d.hub },
  { key: "dealer", label: "Dealer", get: (d) => d.dealer },
  { key: "firmware", label: "Firmware", get: (d) => d.firmware },
  { key: "hardware", label: "Hardware", get: (d) => d.hardwareRev },
  { key: "serial", label: "Serial", get: (d) => d.meta.serial },
  { key: "vin", label: "VIN", get: (d) => d.vin },
];

export const readMetadata = (device: Device): Record<string, string> => Object.fromEntries(deviceMetadata.map((m) => [m.key, m.get(device)]));
export const metadataLabel = (key: string) => deviceMetadata.find((m) => m.key === key)?.label ?? key;

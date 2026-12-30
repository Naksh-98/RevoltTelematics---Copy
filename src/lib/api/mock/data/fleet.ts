import type { FleetSummary } from "@/types/fleet";

export const fleetSummary = {
  online: 1388,
  total: 1420,
  onlinePct: 97.7,
};

export const infrastructure: FleetSummary["infrastructure"] = [
  { label: "Broker Pipe", value: "Active", tone: "ok" },
  { label: "Latency", value: "18 ms" },
  { label: "MQTT TLS", value: "v1.3" },
];

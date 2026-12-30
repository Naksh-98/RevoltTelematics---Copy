import type { CustomDashboard, Panel } from "@/types/dashboard";
import { demoLogin } from "./settings";

export type StoredDashboard = Omit<CustomDashboard, "canEdit"> & { createdBy: string };

const panel = (id: string, p: Pick<Panel, "type" | "title" | "size"> & Partial<Panel>): Panel => ({ id, fields: [], filters: [], options: {}, ...p });

const common = {
  defaultRange: "6h",
  lockRange: false,
  refreshSeconds: 15,
  savedRanges: [],
  filterBy: [],
  showMetadata: [],
  links: [],
  owners: [],
  viewers: [],
  hideFromAdmins: false,
  createdBy: demoLogin.userId,
};

export const dashboards: StoredDashboard[] = [
  {
    ...common,
    id: "battery-and-thermal",
    name: "Battery & Thermal",
    description: "Sample device dashboard",
    kind: "device",
    savedRanges: [{ label: "Yesterday's window", range: "48h-24h" }],
    filterBy: ["city"],
    showMetadata: ["city", "firmware", "fleet"],
    links: ["fleet-overview"],
    panels: [
      panel("p1", { type: "gauge", title: "State of charge", size: "small", fields: ["bms_telemetry.soc"], options: { min: 0, max: 100 } }),
      panel("p2", { type: "value", title: "Highest motor temperature", size: "small", fields: ["can_raw_frames.motor_temp"], options: { aggregate: "max" } }),
      panel("p3", { type: "line", title: "Pack voltage", size: "medium", fields: ["bms_telemetry.pack_voltage"], options: { area: true } }),
      panel("p4", { type: "line", title: "Temperatures", size: "full", fields: ["can_raw_frames.motor_temp", "can_raw_frames.controller_temp", "bms_telemetry.pack_temp"], options: { thresholdHigh: 65 } }),
      panel("p5", { type: "timeline", title: "Ride mode", size: "medium", fields: ["can_raw_frames.ride_mode"], options: { zoomOnClick: true } }),
      panel("p6", { type: "led", title: "Switches", size: "medium", fields: ["can_raw_frames.ignition", "bms_telemetry.charging", "bms_telemetry.contactor"] }),
      panel("p7", { type: "track", title: "Route", size: "medium" }),
      panel("p8", { type: "sessions", title: "Sessions", size: "medium", fields: ["can_raw_frames.speed"], options: { aggregate: "max" } }),
    ],
  },
  {
    ...common,
    id: "fleet-overview",
    name: "Fleet Overview",
    description: "Sample fleet dashboard",
    kind: "fleet",
    filterBy: ["city", "firmware"],
    links: ["battery-and-thermal"],
    panels: [
      panel("f1", { type: "pulse", title: "Device pulse", size: "medium" }),
      panel("f2", { type: "map", title: "Where devices are", size: "medium" }),
      panel("f3", { type: "bar", title: "Average speed by city", size: "medium", fields: ["can_raw_frames.speed"], options: { aggregate: "avg", groupBy: "meta:city", decimals: 0 } }),
      panel("f4", { type: "histogram", title: "Motor temperature spread", size: "medium", fields: ["can_raw_frames.motor_temp"], options: { bins: 10 } }),
      panel("f5", { type: "alerts", title: "Alerts", size: "medium" }),
      panel("f6", { type: "logs", title: "Logs", size: "medium" }),
      panel("f7", { type: "streams", title: "Streams", size: "full" }),
    ],
  },
  {
    // Shows what a dashboard looks like to someone who may only view it.
    ...common,
    id: "quality-review",
    name: "Quality Review",
    description: "Sample view-only dashboard, owned by the Quality team",
    kind: "device",
    owners: ["quality"],
    viewers: ["admin"],
    hideFromAdmins: true,
    createdBy: "890eb698-d34b-4c4b-ae42-9f2716ae18d1",
    panels: [panel("q1", { type: "line", title: "Cell voltage delta", size: "full", fields: ["bms_telemetry.cell_delta"], options: { thresholdHigh: 150 } })],
  },
];

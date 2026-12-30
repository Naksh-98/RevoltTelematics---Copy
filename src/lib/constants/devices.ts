import type { DeviceStatus } from "@/types/devices";

export const statusFilters: { key: DeviceStatus | "all"; label: string; dot?: string }[] = [
  { key: "all", label: "All" },
  { key: "online", label: "Online", dot: "bg-secondary" },
  { key: "warning", label: "Warnings", dot: "bg-tertiary" },
  { key: "offline", label: "Offline", dot: "bg-error" },
];

export const heartbeatFilters = ["All Range", "< 1 min", "< 15 mins", "> 1 hour"];

export const sortOptions = ["Last Heartbeat", "Battery SoC (Low First)", "VIN Ascending", "Active Alarms", "Device Name", "Action Progress"];

export const countries = ["India", "United States", "Germany", "Japan"];

export const bulkMenu = {
  exports: [
    { label: "Bulk Metadata Download (CSV)", icon: "download" },
    { label: "Export Active Device Shadows", icon: "cloud_download" },
    { label: "Export Execution Audit Trails", icon: "history" },
    { label: "Complete Cluster Snapshot (JSON)", icon: "inventory_2" },
  ],
};

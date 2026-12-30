import { heartbeatFilters, sortOptions } from "@/lib/constants/devices";
import type { Device, DeviceStatus } from "@/types/devices";

export const ALL_RELEASES = "All Releases";
export const ALL_HUBS = "All Hubs";

export type DeviceFilterValues = {
  query: string;
  status: DeviceStatus | "all";
  heartbeat: string;
  firmware: string;
  dealer: string;
  sort: string;
};

export const defaultDeviceFilters: DeviceFilterValues = {
  query: "",
  status: "all",
  heartbeat: heartbeatFilters[0],
  firmware: ALL_RELEASES,
  dealer: ALL_HUBS,
  sort: sortOptions[0],
};

/** "12s ago" / "2h 14m ago" / "just now" → seconds. */
function agoToSeconds(ago: string) {
  if (ago === "just now") return 0;
  let s = 0;
  for (const [, n, unit] of ago.matchAll(/(\d+)([hms])/g)) s += Number(n) * (unit === "h" ? 3600 : unit === "m" ? 60 : 1);
  return s;
}

/** Devices matching the filters, in the chosen order. */
export function filterDevices(devices: Device[], { query, status, heartbeat, firmware, dealer, sort }: DeviceFilterValues): Device[] {
  const q = query.trim().toLowerCase();
  return devices
    .filter((d) => {
      if (status !== "all" && d.status !== status) return false;
      if (q && ![d.id, d.imei, d.vin, d.meta.serial, d.city, d.dealer, d.model].some((v) => v.toLowerCase().includes(q))) return false;
      if (firmware !== ALL_RELEASES && d.firmware !== firmware) return false;
      if (dealer !== ALL_HUBS && d.dealer !== dealer) return false;
      const secs = agoToSeconds(d.heartbeatAgo);
      if (heartbeat === "< 1 min" && secs >= 60) return false;
      if (heartbeat === "< 15 mins" && secs >= 900) return false;
      if (heartbeat === "> 1 hour" && secs <= 3600) return false;
      return true;
    })
    .sort((a, b) => {
      if (sort === "Device Name") return a.id.localeCompare(b.id);
      if (sort === "Battery SoC (Low First)") return (a.soc ?? Infinity) === (b.soc ?? Infinity) ? 0 : (a.soc ?? Infinity) - (b.soc ?? Infinity);
      if (sort === "VIN Ascending") return a.vin.localeCompare(b.vin);
      if (sort === "Active Alarms") return b.activeAlarms - a.activeAlarms;
      if (sort === "Action Progress") return b.progress.pct - a.progress.pct;
      return agoToSeconds(a.heartbeatAgo) - agoToSeconds(b.heartbeatAgo);
    });
}

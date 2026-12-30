import type { TimeRange } from "@/types/dashboard";

export const timeRanges: readonly TimeRange[] = ["1h", "6h", "24h", "7d"];
export const defaultTimeRange: TimeRange = "6h";

export const pollIntervals = [
  { label: "5s Live", ms: 5_000 },
  { label: "15s", ms: 15_000 },
  { label: "60s", ms: 60_000 },
  { label: "Off", ms: 0 },
] as const;

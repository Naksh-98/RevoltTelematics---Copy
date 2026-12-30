import type { Alert } from "./alerts";
import type { SessionType, Stream } from "./settings";

export type Tone = "emerald" | "sky" | "amber" | "slate" | "indigo" | "rose";

export type KpiCard = {
  label: string;
  icon: string;
  iconTone: Tone;
  value: string;
  unit?: string;
  unitStyle?: "mono" | "plain";
  badge: string;
  badgeTone: Tone;
  badgeMono?: boolean;
  badgePulse?: boolean;
  progress: number;
  barTone: Tone;
  /** Rows of left/right detail text under the progress bar. */
  footer: [string, string][];
};

export type CanFrame = {
  id: string;
  time: number;
  payload: string;
  crc: string;
  tone: "emerald" | "amber" | "plain";
};

export type Vehicle = { deviceId: string; model: string; status: string; vin: string; bus: string; node: string };
export type StatItem = { label: string; value: string; tone: Tone };

export type RouteInfo = {
  heading: string;
  hdop: string;
  lat: string;
  lon: string;
  satellites: number;
  corridor: string;
  altitude: string;
  stats: StatItem[];
};

export type ThermalSeries = { key: string; label: string; color: string; dot: string; width: number; data: number[] };
export type Peripheral = { name: string; icon: string; state: string; tone: Tone };
export type ControllerInfo = { vcuVersion: string; aux12v: string; vcuLoop: string; bmsId: string };
export type ModeSecurity = { immobiliser: string; modes: { name: string; note: string; active: boolean }[]; lines: StatItem[] };
export type FirmwareEntry = { label: string; value: string; serial?: boolean };
export type Diagnostics = {
  activeDtcs: number;
  milLamp: string;
  items: { code: string; description: string; status: "Passed" | "Cleared" }[];
};

export type TimeRange = "1h" | "6h" | "24h" | "7d";

/** "device" dashboards show one device at a time, "fleet" dashboards show all of them. */
export type DashboardKind = "device" | "fleet";
export type PanelType =
  | "line"
  | "bar"
  | "histogram"
  | "value"
  | "gauge"
  | "table"
  | "timeline"
  | "led"
  | "map"
  | "track"
  | "sessions"
  | "alerts"
  | "logs"
  | "streams"
  | "pulse"
  | "text"
  | "iframe";
export type Aggregate = "last" | "avg" | "min" | "max" | "sum" | "count" | "distinct";
export type PanelSize = "small" | "medium" | "full";

export type FilterOperator = "eq" | "ne" | "gt" | "lt";
/** Keeps only the readings taken while `field` matched. */
export type PanelFilter = { field: string; operator: FilterOperator; value: number };

/** Each panel type uses some of these; see `panelOptions` in lib/constants/panels.ts. */
export type PanelOptions = {
  aggregate?: Aggregate;
  /** "time", "device", "meta:<key>" or the id of a field with states. */
  groupBy?: string;
  bins?: number;
  min?: number;
  max?: number;
  thresholdLow?: number;
  thresholdHigh?: number;
  decimals?: number;
  area?: boolean;
  points?: boolean;
  percent?: boolean;
  prefix?: string;
  suffix?: string;
  ascending?: boolean;
  hex?: boolean;
  zoomOnClick?: boolean;
  inverted?: boolean;
  severity?: string;
  grouped?: boolean;
  level?: string;
  search?: string;
  sessionType?: string;
  streams?: string[];
  text?: string;
  textSize?: string;
  textStyle?: string;
  textColor?: string;
  url?: string;
};

export type Panel = {
  id: string;
  type: PanelType;
  title: string;
  size: PanelSize;
  /** Ids of `TelemetryField`. Fields of a line panel share one unit. */
  fields: string[];
  filters: PanelFilter[];
  options: PanelOptions;
};

/** `range` is written as described in lib/time-range.ts. */
export type SavedRange = { label: string; range: string };

export type CustomDashboard = {
  id: string;
  name: string;
  description: string;
  kind: DashboardKind;
  defaultRange: string;
  /** Viewers cannot change the time range. */
  lockRange: boolean;
  refreshSeconds: number;
  savedRanges: SavedRange[];
  /** Device metadata keys, see lib/device-metadata.ts. */
  filterBy: string[];
  showMetadata: string[];
  /** Ids of other dashboards. */
  links: string[];
  /** Role ids that can edit, besides the creator and admins. */
  owners: string[];
  /** Role ids that can view. Empty means everyone. */
  viewers: string[];
  /** Admins get no special access. */
  hideFromAdmins: boolean;
  panels: Panel[];
  /** Whether the signed-in user can change it. Decided by the backend. */
  canEdit: boolean;
};
export type DashboardInput = Omit<CustomDashboard, "id" | "canEdit">;

export type DashboardVersion = { id: string; label: string; savedAt: string; savedBy: string; dashboard: DashboardInput };

/**
 * A value devices report. `id` is "<stream>.<name>". For a field with `states`
 * a reading is the index of the state.
 */
export type TelemetryField = { id: string; stream: string; label: string; unit: string; min: number; max: number; states?: string[] };
export type Point = [time: number, value: number];
/** Readings of one field of one device, oldest first; time is in ms since 1970. */
export type FieldSeries = { device: string; field: string; points: Point[] };

export type LogLevel = "Error" | "Warning" | "Info" | "Debug";
export type LogEntry = { id: string; time: number; device: string; level: LogLevel; tag: string; message: string };
/** `end` is null while the session is running. `type` is the id of a SessionType. */
export type DeviceSession = { id: string; device: string; type: string; start: number; end: number | null };
export type LastSeen = { device: string; at: string | null };

export type DashboardDevice = { id: string; meta: Record<string, string>; lastSeenAt: string | null };

/** Everything the panels of one dashboard need for one time range. */
export type DashboardData = {
  kind: DashboardKind;
  /** The device shown by a device dashboard. */
  deviceId: string | null;
  devices: DashboardDevice[];
  fields: TelemetryField[];
  series: FieldSeries[];
  alerts: Alert[];
  logs: LogEntry[];
  sessions: DeviceSession[];
  sessionTypes: SessionType[];
  streams: Stream[];
  range: string;
  from: number;
  to: number;
  now: number;
  timezone: string;
};

/** Everything the single-vehicle dashboard shows. */
export type VehicleTelemetry = {
  vehicle: Vehicle;
  kpis: KpiCard[];
  route: RouteInfo;
  thermal: { series: ThermalSeries[]; limitC: number };
  cells: { voltages: number[]; deltaThreshold: number };
  socSpeed: { speed: number[]; soc: number[]; charging: StatItem[] };
  peripherals: Peripheral[];
  controller: ControllerInfo;
  modeSecurity: ModeSecurity;
  diagnostics: Diagnostics;
  firmware: FirmwareEntry[];
  can: { frames: CanFrame[]; framesPerSecond: number; busLoadPct: number };
};

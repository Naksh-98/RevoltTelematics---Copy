import type { Aggregate, DashboardKind, FilterOperator, PanelOptions, PanelSize, PanelType } from "@/types/dashboard";

type Choice<T extends string = string> = { value: T; label: string };

type PanelTypeInfo = {
  value: PanelType;
  label: string;
  icon: string;
  /** Dashboards it makes sense on. */
  kinds: DashboardKind[];
  maxFields: number;
  /** "state" fields have named states, e.g. ride mode. */
  accepts?: "number" | "state";
  fieldsOptional?: boolean;
  canFilter?: boolean;
};

const both: DashboardKind[] = ["device", "fleet"];

export const panelTypes: PanelTypeInfo[] = [
  { value: "line", label: "Line chart", icon: "show_chart", kinds: ["device"], maxFields: 4, accepts: "number" },
  { value: "bar", label: "Bar chart", icon: "bar_chart", kinds: both, maxFields: 1, accepts: "number", canFilter: true },
  { value: "histogram", label: "Histogram", icon: "equalizer", kinds: both, maxFields: 1, accepts: "number", canFilter: true },
  { value: "value", label: "Single value", icon: "pin", kinds: both, maxFields: 1, canFilter: true },
  { value: "gauge", label: "Gauge", icon: "speed", kinds: ["device"], maxFields: 1, accepts: "number" },
  { value: "table", label: "Table", icon: "table_rows", kinds: both, maxFields: 6, canFilter: true },
  { value: "timeline", label: "State timeline", icon: "view_timeline", kinds: ["device"], maxFields: 1, accepts: "state" },
  { value: "led", label: "LED", icon: "lightbulb", kinds: ["device"], maxFields: 6, accepts: "state" },
  { value: "map", label: "Locate devices", icon: "location_on", kinds: both, maxFields: 0 },
  { value: "track", label: "Track device", icon: "route", kinds: ["device"], maxFields: 0 },
  { value: "sessions", label: "Sessions", icon: "timer", kinds: both, maxFields: 3, accepts: "number", fieldsOptional: true },
  { value: "alerts", label: "Alerts", icon: "notifications_active", kinds: both, maxFields: 0 },
  { value: "logs", label: "Logs", icon: "terminal", kinds: both, maxFields: 0 },
  { value: "streams", label: "Stream status", icon: "sensors", kinds: both, maxFields: 0 },
  { value: "pulse", label: "Device pulse", icon: "ecg_heart", kinds: ["fleet"], maxFields: 0 },
  { value: "text", label: "Text", icon: "notes", kinds: both, maxFields: 0 },
  { value: "iframe", label: "Web page", icon: "web", kinds: both, maxFields: 0 },
];
export const panelType = (type: PanelType) => panelTypes.find((t) => t.value === type) ?? panelTypes[0];

export const aggregates: (Choice<Aggregate>)[] = [
  { value: "last", label: "Latest" },
  { value: "avg", label: "Average" },
  { value: "min", label: "Lowest" },
  { value: "max", label: "Highest" },
  { value: "sum", label: "Sum" },
  { value: "count", label: "Count" },
  { value: "distinct", label: "Different values" },
];

export const panelSizes: Choice<PanelSize>[] = [
  { value: "small", label: "Small" },
  { value: "medium", label: "Half" },
  { value: "full", label: "Full" },
];

export const filterOperators: Choice<FilterOperator>[] = [
  { value: "eq", label: "is" },
  { value: "ne", label: "is not" },
  { value: "gt", label: "is above" },
  { value: "lt", label: "is below" },
];

export const textSizes: (Choice & { className: string })[] = [
  { value: "small", label: "Small", className: "text-xs" },
  { value: "medium", label: "Medium", className: "text-base" },
  { value: "large", label: "Large", className: "text-2xl" },
];
export const textStyles: (Choice & { className: string })[] = [
  { value: "normal", label: "Normal", className: "" },
  { value: "bold", label: "Bold", className: "font-bold" },
  { value: "italic", label: "Italic", className: "italic" },
];
export const textColors: (Choice & { className: string })[] = [
  { value: "slate", label: "Dark", className: "text-slate-800" },
  { value: "sky", label: "Blue", className: "text-sky-700" },
  { value: "emerald", label: "Green", className: "text-emerald-700" },
  { value: "amber", label: "Amber", className: "text-amber-700" },
  { value: "rose", label: "Red", className: "text-rose-700" },
];

export type OptionField = {
  name: keyof PanelOptions;
  label: string;
  type: "number" | "check" | "select" | "text" | "textarea" | "url";
  choices?: Choice[];
  placeholder?: string;
};

const decimals: OptionField = { name: "decimals", label: "Decimals", type: "number", placeholder: "Auto" };
const aggregate: OptionField = { name: "aggregate", label: "Calculation", type: "select", choices: aggregates };
const withAll = (label: string, values: string[]): Choice[] => [{ value: "", label }, ...values.map((v) => ({ value: v, label: v }))];

/** Settings of each panel type, besides title, width, fields and filters. */
export const panelOptions: Partial<Record<PanelType, OptionField[]>> = {
  line: [
    { name: "thresholdHigh", label: "Upper Limit Line", type: "number", placeholder: "None" },
    { name: "thresholdLow", label: "Lower Limit Line", type: "number", placeholder: "None" },
    { name: "min", label: "Axis From", type: "number", placeholder: "Auto" },
    { name: "max", label: "Axis To", type: "number", placeholder: "Auto" },
    { name: "area", label: "Shade below the line", type: "check" },
    { name: "points", label: "Mark each reading", type: "check" },
  ],
  bar: [aggregate, decimals],
  histogram: [{ name: "bins", label: "Number of Bars", type: "number", placeholder: "10" }],
  value: [aggregate, decimals, { name: "prefix", label: "Text Before", type: "text" }, { name: "suffix", label: "Text After", type: "text" }],
  gauge: [{ name: "min", label: "Gauge Start", type: "number", placeholder: "0" }, { name: "max", label: "Gauge End", type: "number", placeholder: "100" }, decimals, { name: "percent", label: "Show as percent of the range", type: "check" }],
  table: [decimals, { name: "ascending", label: "Oldest first", type: "check" }, { name: "hex", label: "Whole numbers as hexadecimal", type: "check" }],
  timeline: [{ name: "zoomOnClick", label: "Click a state to open its time range", type: "check" }],
  led: [{ name: "inverted", label: "First state counts as on", type: "check" }],
  sessions: [aggregate, decimals],
  alerts: [
    { name: "severity", label: "Severity", type: "select", choices: withAll("All", ["Critical", "Warning", "Info"]) },
    { name: "grouped", label: "Group by alert name", type: "check" },
  ],
  logs: [
    { name: "level", label: "Level", type: "select", choices: withAll("All", ["Error", "Warning", "Info", "Debug"]) },
    { name: "search", label: "Contains", type: "text", placeholder: "Any text" },
  ],
  text: [
    { name: "text", label: "Text", type: "textarea" },
    { name: "textSize", label: "Text Size", type: "select", choices: textSizes },
    { name: "textStyle", label: "Text Style", type: "select", choices: textStyles },
    { name: "textColor", label: "Text Colour", type: "select", choices: textColors },
  ],
  iframe: [{ name: "url", label: "Page Address", type: "url", placeholder: "https://" }],
};

/** Used by the map panels. */
export const locationFields = { latitude: "gps_location.latitude", longitude: "gps_location.longitude" };

/** Map pictures come from this server. OpenStreetMap's own is for light use; use a paid one for production. */
export const mapTiles = {
  url: (z: number, x: number, y: number) => `https://tile.openstreetmap.org/${z}/${x}/${y}.png`,
  credit: "© OpenStreetMap contributors",
  creditUrl: "https://www.openstreetmap.org/copyright",
};

export const pulseGroups = [
  { label: "Under 10 seconds", seconds: 10 },
  { label: "Under a minute", seconds: 60 },
  { label: "Under 10 minutes", seconds: 600 },
  { label: "Under an hour", seconds: 3600 },
  { label: "Under a day", seconds: 86_400 },
  { label: "Over a day or never", seconds: Infinity },
];

/** Line colours in fixed order. Checked for colour blindness and contrast on white. */
export const seriesColors = ["#0284c7", "#ea580c", "#059669", "#7c3aed"];

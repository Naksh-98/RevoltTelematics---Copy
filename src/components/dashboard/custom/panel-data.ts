import { aggregates } from "@/lib/constants/panels";
import { metadataLabel } from "@/lib/device-metadata";
import { timeFormatter } from "@/lib/time-range";
import type { Aggregate, DashboardData, Panel, PanelFilter, Point, TelemetryField } from "@/types/dashboard";

/** One field of one device, with its readings. */
export type PanelSeries = { field: TelemetryField; device: string; points: Point[] };

/** Map.groupBy, which older Safari versions do not have. */
export function groupBy<T>(items: T[], keyOf: (item: T) => string): Map<string, T[]> {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const key = keyOf(item);
    const group = groups.get(key);
    if (group) group.push(item);
    else groups.set(key, [item]);
  }
  return groups;
}

const matches = (value: number, f: PanelFilter) => (f.operator === "eq" ? value === f.value : f.operator === "ne" ? value !== f.value : f.operator === "gt" ? value > f.value : value < f.value);

/** The panel's fields in its own order, after its filters. Fields that no longer exist are left out. */
export function panelSeries(panel: Panel, data: DashboardData, fieldIds = panel.fields): PanelSeries[] {
  const found = fieldIds.flatMap((id) => {
    const field = data.fields.find((f) => f.id === id);
    if (!field) return [];
    const series = data.series.filter((s) => s.field === id);
    // A device dashboard keeps a field without readings, so its panel can say so.
    if (series.length === 0 && data.deviceId) return [{ field, device: data.deviceId, points: [] }];
    return series.map((s) => ({ field, device: s.device, points: s.points }));
  });
  if (panel.filters.length === 0) return found;

  const allowed = new Map<string, Set<number>>();
  for (const device of new Set(found.map((s) => s.device))) {
    const perFilter = panel.filters.map((f) => {
      const points = data.series.find((s) => s.device === device && s.field === f.field)?.points ?? [];
      return new Set(points.filter(([, v]) => matches(v, f)).map(([t]) => t));
    });
    allowed.set(device, new Set([...perFilter[0]].filter((t) => perFilter.every((times) => times.has(t)))));
  }
  return found.map((s) => ({ ...s, points: s.points.filter(([t]) => allowed.get(s.device)?.has(t)) }));
}

export function aggregate(values: number[], how: Aggregate): number | null {
  if (how === "count") return values.length;
  if (how === "distinct") return new Set(values).size;
  if (values.length === 0) return null;
  if (how === "last") return values[values.length - 1];
  if (how === "min") return values.reduce((a, b) => Math.min(a, b));
  if (how === "max") return values.reduce((a, b) => Math.max(a, b));
  const sum = values.reduce((a, b) => a + b, 0);
  return how === "sum" ? sum : sum / values.length;
}

/** For several devices "last" is the average of each device's latest reading. */
export function aggregateSeries(series: PanelSeries[], how: Aggregate): number | null {
  if (how !== "last") return aggregate(series.flatMap((s) => s.points.map(([, v]) => v)), how);
  return aggregate(series.flatMap((s) => (s.points.length ? [s.points[s.points.length - 1][1]] : [])), "avg");
}

export const aggregateLabel = (how: Aggregate = "last") => aggregates.find((a) => a.value === how)?.label ?? how;
const isCounting = (how: Aggregate) => how === "count" || how === "distinct";

const clampDecimals = (decimals: number) => Math.min(6, Math.max(0, Math.round(decimals)));
export const formatNumber = (v: number, decimals?: number) =>
  v.toLocaleString("en-US", decimals === undefined ? { maximumFractionDigits: 1 } : { minimumFractionDigits: clampDecimals(decimals), maximumFractionDigits: clampDecimals(decimals) });
export const withUnit = (text: string, unit: string) => `${text}${unit === "%" || unit === "°" || unit === "" ? unit : ` ${unit}`}`;

/** The state's name, or the number with its unit. */
export function formatReading(field: TelemetryField, v: number, decimals?: number): string {
  if (field.states) return field.states[v] ?? String(v);
  return withUnit(field.unit === "°" && decimals === undefined ? v.toFixed(5) : formatNumber(v, decimals), field.unit);
}

/** Number and unit apart; counts have no unit, and averaging states gives a plain number. */
export function formatAggregate(field: TelemetryField, v: number, how: Aggregate, decimals?: number): { number: string; unit: string } {
  if (isCounting(how)) return { number: formatNumber(v, 0), unit: "" };
  if (field.states && Number.isInteger(v) && how !== "sum" && how !== "avg") return { number: field.states[v] ?? String(v), unit: "" };
  return { number: formatNumber(v, decimals), unit: field.unit };
}
export const joinAggregate = (parts: { number: string; unit: string }) => withUnit(parts.number, parts.unit);

/** One row per time, one column per field. */
export function toRows(series: PanelSeries[]) {
  const rows = new Map<number, (number | undefined)[]>();
  series.forEach(({ points }, column) => {
    for (const [time, value] of points) {
      const row = rows.get(time) ?? Array<number | undefined>(series.length).fill(undefined);
      row[column] = value;
      rows.set(time, row);
    }
  });
  return [...rows].sort(([a], [b]) => a - b);
}

export const byDevice = (series: PanelSeries[]) => groupBy(series, (s) => s.device);

export function toCsvRows(series: PanelSeries[], isFleet: boolean): (string | number)[][] {
  const fields = [...new Map(series.map((s) => [s.field.id, s.field])).values()];
  const header = [...(isFleet ? ["device"] : []), "time", ...fields.map((f) => (f.unit ? `${f.label} (${f.unit})` : f.label))];
  const rows = [...byDevice(series)].flatMap(([device, own]) =>
    toRows(own).map(([time, values]) => [...(isFleet ? [device] : []), new Date(time).toISOString(), ...values.map((v, i) => (v === undefined ? "" : (own[i].field.states?.[v] ?? v)))]),
  );
  return [header, ...rows];
}

export type Bar = { label: string; value: number };
const TIME_BARS = 8;

export function groupedBars(panel: Panel, series: PanelSeries[], data: DashboardData): Bar[] {
  const how = panel.options.aggregate ?? "avg";
  const by = panel.options.groupBy ?? (data.kind === "fleet" ? "device" : "time");
  const bar = (label: string, group: PanelSeries[]): Bar[] => {
    const value = group.some((s) => s.points.length > 0) ? aggregateSeries(group, how) : null;
    return value === null ? [] : [{ label, value }];
  };

  if (by === "device") return series.flatMap((s) => bar(s.device, [s]));

  if (by.startsWith("meta:")) {
    const key = by.slice(5);
    const groups = groupBy(series, (s) => data.devices.find((d) => d.id === s.device)?.meta[key] || "Unknown");
    return [...groups].flatMap(([label, group]) => bar(label, group));
  }

  const states = data.fields.find((f) => f.id === by)?.states;
  if (states) {
    const stateAt = new Map(data.series.filter((s) => s.field === by).map((s) => [s.device, new Map(s.points)]));
    return states.flatMap((label, state) => bar(label, series.map((s) => ({ ...s, points: s.points.filter(([t]) => stateAt.get(s.device)?.get(t) === state) }))));
  }

  const width = (data.to - data.from) / TIME_BARS;
  const time = timeFormatter(data.timezone, width >= 86_400_000 / 2 ? { day: "2-digit", month: "short" } : { hour: "2-digit", minute: "2-digit" });
  return Array.from({ length: TIME_BARS }, (_, i) => data.from + i * width).flatMap((start, i) =>
    bar(time(start), series.map((s) => ({ ...s, points: s.points.filter(([t]) => t >= start && (t < start + width || i === TIME_BARS - 1)) }))),
  );
}

export function groupLabel(panel: Panel, data: DashboardData): string {
  const by = panel.options.groupBy ?? (data.kind === "fleet" ? "device" : "time");
  if (by.startsWith("meta:")) return metadataLabel(by.slice(5)).toLowerCase();
  return data.fields.find((f) => f.id === by)?.label.toLowerCase() ?? by;
}

/** How many readings fall into each of `bins` equal ranges. */
export function histogramBars(series: PanelSeries[], wantedBins = 10): Bar[] {
  const values = series.flatMap((s) => s.points.map(([, v]) => v));
  if (values.length === 0) return [];
  const bins = Math.min(40, Math.max(2, Math.round(wantedBins)));
  const low = values.reduce((a, b) => Math.min(a, b));
  const high = values.reduce((a, b) => Math.max(a, b));
  const width = (high - low) / bins || 1;
  const counts = Array<number>(bins).fill(0);
  for (const v of values) counts[Math.min(bins - 1, Math.floor((v - low) / width))]++;
  return counts.map((value, i) => ({ label: `${formatNumber(low + i * width)}–${formatNumber(low + (i + 1) * width)}`, value }));
}

export type Segment = { state: number; from: number; to: number };

export function stateSegments(points: Point[], to: number): Segment[] {
  const segments: Segment[] = [];
  for (const [time, state] of points) {
    const last = segments[segments.length - 1];
    if (last) last.to = time;
    if (last?.state !== state) segments.push({ state, from: time, to: time });
  }
  if (segments.length > 0) segments[segments.length - 1].to = Math.max(to, segments[segments.length - 1].from);
  return segments;
}

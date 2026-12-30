import "server-only";
import { defaultTimeRange } from "@/lib/constants/dashboard";
import { locationFields } from "@/lib/constants/panels";
import { readMetadata } from "@/lib/device-metadata";
import { parseRange } from "@/lib/time-range";
import type { CustomDashboard, DashboardData, DashboardDevice, Panel, PanelType, TelemetryField } from "@/types/dashboard";
import type { Device } from "@/types/devices";
import { getAlerts } from "./alerts";
import { getLastSeen, getLogs, getSeries, getSessions } from "./dashboards";
import { getSessionTypes, getStreams } from "./settings";

type Request = {
  dashboard: CustomDashboard;
  devices: Device[];
  fields: TelemetryField[];
  timezone: string;
  deviceId?: string;
  range?: string;
  /** Metadata key → value the device must have. */
  filters: Record<string, string>;
};

function fieldsOf(panel: Panel): string[] {
  const { groupBy = "" } = panel.options;
  return [
    ...panel.fields,
    ...panel.filters.map((f) => f.field),
    ...(groupBy.includes(".") ? [groupBy] : []),
    ...(panel.type === "map" || panel.type === "track" ? Object.values(locationFields) : []),
  ];
}

/** Loads only what the dashboard's panels use. */
export async function loadDashboardData({ dashboard, devices, fields, timezone, deviceId, range, filters }: Request): Promise<DashboardData> {
  const now = Date.now();
  const has = (...types: PanelType[]) => dashboard.panels.some((p) => types.includes(p.type));

  const wanted = (!dashboard.lockRange && range) || dashboard.defaultRange;
  const usedRange = parseRange(wanted, now) ? wanted : defaultTimeRange;
  const period = parseRange(usedRange, now) ?? { from: now - 6 * 3_600_000, to: now };

  const isFleet = dashboard.kind === "fleet";
  const isFiltered = Object.keys(filters).length > 0;
  const matching = devices.map((d): DashboardDevice => ({ id: d.id, meta: readMetadata(d), lastSeenAt: null })).filter((d) => Object.entries(filters).every(([key, value]) => d.meta[key] === value));
  // The backend decides whether a device that is not in the list exists.
  const shown = isFleet ? null : isFiltered && !matching.some((d) => d.id === deviceId) ? (matching[0]?.id ?? null) : (deviceId ?? matching[0]?.id ?? null);
  const ids = isFleet ? (isFiltered ? matching.map((d) => d.id) : undefined) : shown ? [shown] : [];
  const scope = { devices: ids, ...period };
  const nothing = ids?.length === 0;

  const usedFields = [...new Set(dashboard.panels.flatMap(fieldsOf))];
  const [series, alerts, logs, sessions, sessionTypes, streams, lastSeen] = await Promise.all([
    usedFields.length && !nothing ? getSeries(scope, usedFields) : [],
    has("alerts") ? getAlerts() : [],
    has("logs") && !nothing ? getLogs(scope) : [],
    has("sessions") && !nothing ? getSessions(scope) : [],
    has("sessions") ? getSessionTypes() : [],
    has("streams") ? getStreams() : [],
    has("pulse") ? getLastSeen() : [],
  ]);

  return {
    kind: dashboard.kind,
    deviceId: shown,
    devices: matching.map((d) => ({ ...d, lastSeenAt: lastSeen.find((l) => l.device === d.id)?.at ?? null })),
    fields,
    series,
    alerts: ids ? alerts.filter((a) => ids.includes(a.vehicle)) : alerts,
    logs,
    sessions,
    sessionTypes,
    streams,
    range: usedRange,
    ...period,
    now,
    timezone,
  };
}

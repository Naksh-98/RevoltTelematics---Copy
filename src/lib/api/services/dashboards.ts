import "server-only";
import { api } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { CustomDashboard, DashboardInput, DashboardVersion, DeviceSession, FieldSeries, LastSeen, LogEntry, TelemetryField } from "@/types/dashboard";

export const getDashboards = () => api.get<CustomDashboard[]>(endpoints.dashboards);
export const createDashboard = (input: DashboardInput) => api.post<CustomDashboard>(endpoints.dashboards, input);
export const updateDashboard = (id: string, patch: Partial<DashboardInput>) => api.patch<CustomDashboard>(endpoints.dashboard(id), patch);
export const deleteDashboard = (id: string) => api.delete(endpoints.dashboard(id));

export const getVersions = (id: string) => api.get<DashboardVersion[]>(endpoints.dashboardVersions(id));
export const renameVersion = (id: string, versionId: string, label: string) => api.patch<DashboardVersion>(endpoints.dashboardVersion(id, versionId), { label });
export const restoreVersion = (id: string, versionId: string) => api.post<CustomDashboard>(endpoints.dashboardRestore(id, versionId));

/** Which devices and times to read. Leave out `devices` for the whole fleet. */
export type Scope = { devices?: string[]; from: number; to: number };
const toQuery = ({ devices, from, to }: Scope) => ({ devices: devices?.join(","), from: String(from), to: String(to) });

export const getTelemetryFields = () => api.get<TelemetryField[]>(endpoints.telemetryFields);
export const getSeries = (scope: Scope, fields: string[]) => api.get<FieldSeries[]>(endpoints.series, { ...toQuery(scope), fields: fields.join(",") });
export const getLogs = (scope: Scope) => api.get<LogEntry[]>(endpoints.logs, toQuery(scope));
export const getSessions = (scope: Scope) => api.get<DeviceSession[]>(endpoints.sessions, toQuery(scope));
export const getLastSeen = () => api.get<LastSeen[]>(endpoints.deviceLastSeen);

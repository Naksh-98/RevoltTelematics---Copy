import "server-only";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import type { Method, Query } from "@/lib/api/client";
import { ApiError } from "@/lib/api/errors";
import type { ActionsOverview, Firmware, FleetAction, ScheduleInput } from "@/types/actions";
import type { AlertMetricsData, NotificationSettingsData, Rule, RuleInput, RuleList } from "@/types/alerts";
import type { VehicleTelemetry } from "@/types/dashboard";
import type { CanMessageList, DbcProfile } from "@/types/dbc";
import type { CommandReceipt, DeviceList, DeviceSummary, NewDeviceInput } from "@/types/devices";
import type { Credentials, LoginResponse } from "@/types/auth";
import type { CurrentUser, FleetSummary } from "@/types/fleet";
import type { CreatedApiKey, Role, SettingsInputs } from "@/types/settings";
import * as actionData from "./data/actions";
import * as alertData from "./data/alerts";
import * as dash from "./data/dashboard";
import * as dbcData from "./data/dbc";
import * as deviceData from "./data/devices";
import * as fleetData from "./data/fleet";
import { demoLogin } from "./data/settings";
import * as telemetry from "./data/telemetry";
import { dashboardRoutes } from "./dashboard-routes";
import { store } from "./store";

// In-memory stand-in for the backend: same paths, same response shapes.

export type Context = { params: string[]; body: unknown; query: Query };
export type Handler = (ctx: Context) => unknown;

function find<T>(list: T[], match: (item: T) => boolean): T {
  const item = list.find(match);
  if (!item) throw new ApiError(404, "Not found");
  return item;
}

function removeFrom<T>(list: T[], match: (item: T) => boolean) {
  list.splice(list.indexOf(find(list, match)), 1);
}

const conflict = (message: string) => new ApiError(409, message, true);
const invalid = (message: string) => new ApiError(400, message, true);

const TOTAL_DEVICES = 1420;
const addedDevices = () => store.devices.length - deviceData.devices.length;

/** The devices named in `devices`, or all of them. */
const devicesIn = (query: Query) => store.devices.filter((d) => !query.devices || query.devices.split(",").includes(d.id));

const me = () => find(store.users, (u) => u.id === demoLogin.userId);

/** The same create, edit and delete routes for each plain settings list. */
function listRoutes<T extends { id: string }>(path: string, list: T[], nameOf: (item: Omit<T, "id">) => string): Record<string, Handler> {
  const checkName = (item: Omit<T, "id">, id?: string) => {
    const name = nameOf(item).trim();
    if (!name) throw invalid("Enter a name");
    if (list.some((x) => x.id !== id && nameOf(x).toLowerCase() === name.toLowerCase())) throw conflict(`${name} already exists`);
  };
  return {
    [`GET ${path}`]: () => list,
    [`POST ${path}`]: ({ body }) => {
      checkName(body as Omit<T, "id">);
      const item = { ...(body as object), id: randomUUID() } as T;
      list.push(item);
      return item;
    },
    [`PATCH ${path}/:id`]: ({ params: [id], body }) => {
      const item = find(list, (x) => x.id === id);
      checkName({ ...item, ...(body as object) }, id);
      return Object.assign(item, body, { id });
    },
    [`DELETE ${path}/:id`]: ({ params: [id] }) => removeFrom(list, (x) => x.id === id),
  };
}

const KEY_PREFIX: Record<string, string> = { "Read/Write Telemetry": "live", "Read-Only Dashboards": "read", "Firmware & OTA": "ota", "Alerts Webhook": "ext" };

const routes: Record<string, Handler> = {
  "GET /health": () => ({ status: "ok" }),
  "POST /auth/login": ({ body }): LoginResponse => {
    const { email, password } = body as Credentials;
    if (email.toLowerCase() !== me().email.toLowerCase() || password !== demoLogin.password) throw new ApiError(401, "Invalid credentials");
    return { token: randomUUID(), expiresIn: 30 * 86_400 };
  },
  "POST /auth/logout": () => undefined,
  "POST /auth/forgot-password": () => undefined,

  "GET /me": (): CurrentUser => {
    const user = me();
    return {
      name: user.name,
      title: "Fleet Operations",
      email: user.email,
      role: find(store.roles, (r) => r.id === user.roleId).name,
      initials: user.name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase(),
    };
  },
  "GET /fleet/summary": (): FleetSummary => ({ ...fleetData.fleetSummary, infrastructure: fleetData.infrastructure }),

  "GET /devices": (): DeviceList => ({ items: store.devices, total: TOTAL_DEVICES + addedDevices() }),
  "GET /devices/summary": (): DeviceSummary => ({
    stats: deviceData.fleetStats,
    statusCounts: { all: TOTAL_DEVICES + addedDevices(), online: 1388 + addedDevices(), warning: 24, offline: 32 },
    dealers: deviceData.dealers,
    firmwareVersions: deviceData.firmwareVersions,
  }),
  "POST /devices": ({ body }) => {
    const input = body as NewDeviceInput;
    if (!/^\d{15}$/.test(input.imei)) throw invalid("IMEI must be exactly 15 digits");
    if (store.devices.some((d) => d.imei === input.imei)) throw conflict("A device with this IMEI already exists");
    const device = deviceData.blankDevice(input);
    if (store.devices.some((d) => d.id === device.id)) throw conflict(`${device.id} already exists`);
    store.devices.unshift(device);
    return device;
  },
  "POST /devices/commands": ({ body }): CommandReceipt => {
    const { deviceIds } = body as { deviceIds: string[] };
    if (deviceIds.length === 0) throw invalid("Select at least one device");
    return { accepted: deviceIds.length };
  },
  "GET /devices/:id/telemetry": ({ params: [id] }): VehicleTelemetry => {
    const d = find(store.devices, (x) => x.id === id);
    // Every device shows the same sample readings; only its identity changes.
    const vehicle = id === dash.vehicle.deviceId ? dash.vehicle : { ...dash.vehicle, deviceId: d.id, model: d.model, vin: d.vin, status: d.status[0].toUpperCase() + d.status.slice(1), node: `Node ${d.meta.nodeId}` };
    const tick = (Date.now() / 1000) % 86_400;
    return {
      vehicle,
      kpis: dash.kpis,
      route: dash.route,
      thermal: { series: dash.thermalSeries, limitC: dash.thermalLimitC },
      cells: { voltages: dash.cellVoltages, deltaThreshold: dash.cellDeltaThreshold },
      socSpeed: { ...dash.socSpeedSeries, charging: dash.chargingProfile },
      peripherals: dash.peripherals,
      controller: dash.controllerInfo,
      modeSecurity: dash.modeSecurity,
      diagnostics: dash.diagnostics,
      firmware: dash.firmwareManifest,
      can: {
        frames: dash.canFrames.map((f, i) => ({ ...f, time: +(183_492 + tick + i * 0.06).toFixed(2) })),
        framesPerSecond: dash.canFramesPerSecond,
        busLoadPct: dash.canBusLoadPct,
      },
    };
  },

  "GET /devices/last-seen": () => store.devices.map((d) => ({ device: d.id, at: telemetry.lastSeenAt(d) })),

  "GET /telemetry-fields": () => telemetry.telemetryFields,
  "GET /series": ({ query }) => devicesIn(query).flatMap((d) => telemetry.sampleSeries(d, (query.fields ?? "").split(","), Number(query.from), Number(query.to))),
  "GET /logs": ({ query }) =>
    devicesIn(query)
      .flatMap((d) => telemetry.sampleLogs(d, Number(query.from), Number(query.to)))
      .sort((a, b) => b.time - a.time)
      .slice(0, 500),
  "GET /sessions": ({ query }) => devicesIn(query).flatMap((d) => telemetry.sampleSessions(d, store.sessionTypes, Number(query.from), Number(query.to))),

  ...dashboardRoutes,

  "GET /alerts": () => store.alerts,
  "GET /alerts/metrics": (): AlertMetricsData => alertData.alertMetrics,
  "POST /alerts/:id/acknowledge": ({ params: [id] }) => Object.assign(find(store.alerts, (a) => a.id === id), { acknowledged: true }),
  "PUT /alerts/:id/mute": ({ params: [id], body }) => Object.assign(find(store.alerts, (a) => a.id === id), { muted: (body as { minutes: number }).minutes > 0 }),
  "POST /alerts/:id/ticket": ({ params: [id] }) => ({ ticketId: `SRV-${find(store.alerts, (a) => a.id === id).id.slice(-4)}` }),

  "GET /alert-rules": (): RuleList => ({ items: store.rules, compiledCount: alertData.compiledRuleCount + store.rules.length - alertData.rules.length }),
  "POST /alert-rules": ({ body }): Rule => {
    const rule: Rule = { ...(body as RuleInput), id: `SIG-USR-${Date.now().toString().slice(-6)}`, enabled: true };
    store.rules.push(rule);
    return rule;
  },
  "PATCH /alert-rules/:id": ({ params: [id], body }) => Object.assign(find(store.rules, (r) => r.id === id), body, { id }),
  "DELETE /alert-rules/:id": ({ params: [id] }) => removeFrom(store.rules, (r) => r.id === id),

  "GET /notification-settings": (): NotificationSettingsData => ({ integrations: alertData.integrations, throttlePolicies: alertData.throttlePolicies }),
  "POST /notification-settings/test": () => undefined,

  "GET /actions": (): ActionsOverview => ({
    items: store.actions,
    active: actionData.activeExecution,
    stateCounts: actionData.stateCounts,
    nodesByAction: actionData.nodesByAction,
    failureCategory: actionData.failureCategory,
    payload: actionData.actionPayload,
    log: actionData.executionLog,
    scopes: actionData.scopes,
  }),
  "POST /actions": ({ body }): FleetAction => {
    const input = body as ScheduleInput;
    const now = new Date().toISOString();
    const nextSeq = Math.max(...store.actions.map((a) => Number(a.id.slice(-4)))) + 1;
    const action: FleetAction = {
      id: `ACT-2025-${String(nextSeq).padStart(4, "0")}`,
      type: input.type,
      triggeredAt: `${now.slice(0, 10)} ${now.slice(11, 16)}`,
      triggeredBy: "alex.thorne@telematics.corp",
      scope: find(actionData.scopes, (s) => s.id === input.scopeId).count,
      scopeUnit: "devices",
      completed: 0,
      inProgress: 0,
      failed: 0,
      status: "Queued",
    };
    store.actions.unshift(action);
    return action;
  },
  "POST /actions/:id/cancel": ({ params: [id] }) => {
    const a = find(store.actions, (x) => x.id === id);
    return Object.assign(a, { status: "Failed", failed: a.failed + a.inProgress, inProgress: 0 });
  },
  "POST /actions/:id/retry": ({ params: [id] }) => find(store.actions, (x) => x.id === id),

  "GET /firmware": () => store.firmware,
  "POST /firmware": async ({ body }): Promise<Firmware> => {
    const form = body as FormData;
    const file = form.get("file");
    const version = String(form.get("version") ?? "").trim();
    if (!(file instanceof File) || file.size === 0) throw invalid("Choose a firmware file");
    if (!version) throw invalid("Enter a firmware version");
    if (store.firmware.some((f) => f.version === version)) throw conflict(`Firmware ${version} already exists`);
    const created: Firmware = {
      version,
      file: file.name,
      size: `${(file.size / 1024 / 1024).toFixed(1)} MB`,
      status: "Testing",
      createdAt: new Date().toISOString().slice(0, 10),
      createdBy: "alex.thorne",
      sha256: createHash("sha256").update(Buffer.from(await file.arrayBuffer())).digest("hex"),
      enabled: false,
    };
    store.firmware.unshift(created);
    return created;
  },
  "PATCH /firmware/:version": ({ params: [version], body }) => Object.assign(find(store.firmware, (f) => f.version === version), body, { version }),

  "GET /dbc-files": () => store.dbcFiles,
  "GET /dbc-files/stats": () => dbcData.dbcStats,
  "POST /dbc-files": ({ body }) => {
    const profile = body as DbcProfile;
    if (store.dbcFiles.some((p) => p.file === profile.file)) throw conflict(`${profile.file} already exists`);
    store.dbcFiles.unshift(profile);
    return profile;
  },
  "PUT /dbc-files/:file": ({ params: [file], body }) => {
    const profile = body as DbcProfile;
    if (profile.file !== file && store.dbcFiles.some((p) => p.file === profile.file)) throw conflict(`${profile.file} already exists`);
    store.dbcFiles[store.dbcFiles.indexOf(find(store.dbcFiles, (p) => p.file === file))] = profile;
    return profile;
  },
  "DELETE /dbc-files/:file": ({ params: [file] }) => removeFrom(store.dbcFiles, (p) => p.file === file),
  "GET /can-messages": (): CanMessageList => ({ items: dbcData.canMessages, hiddenCount: dbcData.hiddenMessageCount }),

  "GET /workspace": () => store.workspace,
  "PATCH /workspace": ({ body }) => Object.assign(store.workspace, body, { workspaceId: store.workspace.workspaceId }),

  ...listRoutes("/users", store.users, (u) => u.email),
  "DELETE /users/:id": ({ params: [id] }) => {
    if (id === demoLogin.userId) throw conflict("You cannot delete your own account");
    removeFrom(store.users, (u) => u.id === id);
  },

  ...listRoutes("/roles", store.roles, (r) => r.name),
  "GET /roles": (): Role[] => store.roles.map((r) => ({ ...r, userCount: store.users.filter((u) => u.roleId === r.id).length })),
  "DELETE /roles/:id": ({ params: [id] }) => {
    if (store.users.some((u) => u.roleId === id)) throw conflict("Move this role's users to another role first");
    removeFrom(store.roles, (r) => r.id === id);
  },

  ...listRoutes("/streams", store.streams, (s) => s.name),
  "POST /streams": ({ body }) => {
    const input = body as SettingsInputs["streams"];
    if (store.streams.some((s) => s.name === input.name)) throw conflict(`${input.name} already exists`);
    const stream = { ...input, id: randomUUID(), messagesPerSecond: 0 };
    store.streams.push(stream);
    return stream;
  },

  ...listRoutes("/metadata-fields", store.metadata, (m) => m.key),
  ...listRoutes("/session-types", store.sessionTypes, (s) => s.name),

  "GET /api-keys": () => store.apiKeys,
  "POST /api-keys": ({ body }): CreatedApiKey => {
    const { name, scope } = body as { name: string; scope: string };
    if (!name.trim()) throw invalid("Enter a key name");
    const secret = `rv_${KEY_PREFIX[scope] ?? "live"}_${randomBytes(24).toString("hex")}`;
    const key = { id: randomUUID(), name, scope, prefix: `${secret.slice(0, secret.lastIndexOf("_") + 5)}...${secret.slice(-4)}`, createdAt: new Date().toISOString().slice(0, 10), lastUsedAt: null };
    store.apiKeys.unshift(key);
    return { key, secret };
  },
  "DELETE /api-keys/:id": ({ params: [id] }) => removeFrom(store.apiKeys, (k) => k.id === id),
};

/** Fixed segments win over `:params`, e.g. /devices/summary over /devices/:id. */
const table = Object.entries(routes)
  .map(([key, handler]) => {
    const [method, pattern] = key.split(" ");
    return { method, handler, regex: new RegExp(`^${pattern.replace(/:\w+/g, "([^/]+)")}$`), wild: pattern.includes(":") };
  })
  .sort((a, b) => Number(a.wild) - Number(b.wild));

export async function handleMock(method: Method, path: string, body: unknown, query: Query = {}): Promise<unknown> {
  for (const r of table) {
    const match = r.method === method ? r.regex.exec(path) : null;
    // Clone so callers never share objects with the store.
    if (match) return structuredClone(await r.handler({ params: match.slice(1).map(decodeURIComponent), body, query }));
  }
  throw new ApiError(404, `No mock for ${method} ${path}`);
}
